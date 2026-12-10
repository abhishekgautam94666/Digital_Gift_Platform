
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import User from '../models/user.model.js'
import { sendEmail } from '../services/email.service.js'
import Gift from '../models/gift.model.js'
import Payment from '../models/payment.model.js'

// ============================================
// COMMON HELPERS
// ============================================

const normalizeEmail = (email) => email.trim().toLowerCase()

// Validate email after trimming unnecessary spaces
const isValidEmail = (email) => {
    if (typeof email !== 'string') {
        return false
    }

    const normalizedEmail = email.trim()

    return (
        normalizedEmail.length > 0 &&
        normalizedEmail.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    )
}

const getOtpSecret = () => {
    const secret = process.env.OTP_SECRET

    if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
        throw new Error('OTP_SECRET must be at least 32 bytes')
    }

    return secret
}

const hashOtp = (otp) => {
    return crypto
        .createHmac('sha256', getOtpSecret())
        .update(otp)
        .digest('hex')
}

const otpFields =
    '+emailOtp +emailOtpExpires +emailOtpAttempts +emailOtpLastSentAt +emailOtpBlockedUntil'

const getCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === 'production'

    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        path: '/',
    }
}

// Create JWT login session and set HttpOnly cookie
const createLoginSession = (user, res) => {
    const jwtSecret = process.env.JWT_SECRET

    if (!jwtSecret) {
        throw new Error('JWT_SECRET is missing')
    }

    const token = jwt.sign(
        {
            userId: user._id.toString(),
            tokenVersion: user.tokenVersion ?? 0,
        },
        jwtSecret,
        {
            algorithm: 'HS256',
            expiresIn: '7d',
        }
    )

    res.cookie('token', token, {
        ...getCookieOptions(),
        maxAge: 7 * 24 * 60 * 60 * 1000,
    })
}

// ============================================
// 1. SEND EMAIL OTP
// Atomic OTP generation with resend cooldown
// ============================================

export const sendEmailOtp = async (req, res) => {
    try {
        const { email } = req.body || {}

        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email.',
            })
        }

        const normalizedEmail = normalizeEmail(email)
        const otpSecret = getOtpSecret()

        const now = new Date()
        const cooldownCutoff = new Date(now.getTime() - 60 * 1000)

        // 1. Create account only if email does not already exist
        // Existing users and their roles remain unchanged.
        await User.findOneAndUpdate(
            { email: normalizedEmail },
            {
                $setOnInsert: {
                    email: normalizedEmail,
                    isEmailVerified: false,
                    role: 'user',
                    tokenVersion: 0,
                },
            },
            {
                upsert: true,
                returnDocument: 'after',
                setDefaultsOnInsert: true,
                runValidators: true,
            }
        )

        // 2. Generate secure 6-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString()

        const hashedOtp = crypto
            .createHmac('sha256', otpSecret)
            .update(otp)
            .digest('hex')

        // 3. Atomically reserve OTP only if cooldown and block allow it
        const updatedUser = await User.findOneAndUpdate(
            {
                email: normalizedEmail,

                $and: [
                    {
                        $or: [
                            { emailOtpBlockedUntil: { $exists: false } },
                            { emailOtpBlockedUntil: null },
                            { emailOtpBlockedUntil: { $lte: now } },
                        ],
                    },
                    {
                        $or: [
                            { emailOtpLastSentAt: { $exists: false } },
                            { emailOtpLastSentAt: null },
                            { emailOtpLastSentAt: { $lte: cooldownCutoff } },
                        ],
                    },
                ],
            },
            {
                $set: {
                    emailOtp: hashedOtp,
                    emailOtpExpires: new Date(
                        now.getTime() + 5 * 60 * 1000
                    ),
                    emailOtpAttempts: 0,
                    emailOtpLastSentAt: now,
                },
                $unset: {
                    emailOtpBlockedUntil: 1,
                },
            },
            {
                returnDocument: 'after',
                runValidators: true,
            }
        )

        // 4. If reservation failed, check why
        if (!updatedUser) {
            const currentUser = await User.findOne({
                email: normalizedEmail,
            }).select(otpFields)

            if (
                currentUser?.emailOtpBlockedUntil &&
                currentUser.emailOtpBlockedUntil > new Date()
            ) {
                return res.status(429).json({
                    success: false,
                    message: 'Too many attempts. Please try again later.',
                })
            }

            if (currentUser?.emailOtpLastSentAt) {
                const remainingSeconds = Math.ceil(
                    (
                        60000 -
                        (Date.now() - currentUser.emailOtpLastSentAt.getTime())
                    ) / 1000
                )

                if (remainingSeconds > 0) {
                    return res.status(429).json({
                        success: false,
                        message: `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
                        remainingSeconds,
                    })
                }
            }

            return res.status(429).json({
                success: false,
                message: 'Unable to send OTP right now. Please try again.',
            })
        }

        // 5. Prepare OTP email
        const html = `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Email Verification</h2>
                <p>Your Digital Gift Platform OTP is:</p>
                <h1 style="letter-spacing: 8px;">${otp}</h1>
                <p>This OTP is valid for 5 minutes.</p>
                <p>Please do not share this code with anyone.</p>
            </div>
        `

        // 6. Send email
        try {
            await sendEmail({
                to: normalizedEmail,
                subject: 'Your Login OTP - Digital Gift Platform',
                html,
            })
        } catch (emailError) {
            // Invalidate only this request's OTP.
            // Do not overwrite a newer OTP from another request.
            await User.updateOne(
                {
                    _id: updatedUser._id,
                    emailOtp: hashedOtp,
                },
                {
                    $unset: {
                        emailOtp: 1,
                        emailOtpExpires: 1,
                        emailOtpLastSentAt: 1,
                    },
                    $set: {
                        emailOtpAttempts: 0,
                    },
                }
            )

            throw emailError
        }

        return res.status(200).json({
            success: true,
            message: 'OTP sent successfully. Please check your email.',
        })

    } catch (error) {
        console.error('Send Email OTP Error:', error)

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Unable to process this email. Please try again.',
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to send OTP.',
        })
    }
}


// ============================================
// 2. VERIFY EMAIL OTP
// Atomic OTP verification for new and existing users
// ============================================

export const verifyEmailOtp = async (req, res) => {
    try {
        const { email, otp } = req.body || {}

        // 1. Validate email
        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email.',
            })
        }

        const normalizedEmail = normalizeEmail(email)

        // 2. Validate OTP
        if (typeof otp !== 'string' || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid 6-digit OTP.',
            })
        }

        // 3. Validate secrets before changing account data
        getOtpSecret()

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing')
        }

        const now = new Date()

        // 4. Find user with hidden OTP fields
        const user = await User.findOne({
            email: normalizedEmail,
        }).select(otpFields)

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email or OTP. Please request a new OTP.',
            })
        }

        // 5. Check temporary block
        if (
            user.emailOtpBlockedUntil &&
            user.emailOtpBlockedUntil > now
        ) {
            return res.status(429).json({
                success: false,
                message: 'Too many incorrect attempts. Please try again later.',
            })
        }

        // 6. Check OTP availability
        if (!user.emailOtp || !user.emailOtpExpires) {
            return res.status(400).json({
                success: false,
                message: 'OTP not found. Please request a new OTP.',
            })
        }

        const storedHash = user.emailOtp

        // 7. Check OTP expiry
        if (user.emailOtpExpires <= now) {
            await User.updateOne(
                {
                    _id: user._id,
                    emailOtp: storedHash,
                    emailOtpExpires: { $lte: now },
                },
                {
                    $unset: {
                        emailOtp: 1,
                        emailOtpExpires: 1,
                        emailOtpLastSentAt: 1,
                    },
                    $set: {
                        emailOtpAttempts: 0,
                    },
                }
            )

            return res.status(400).json({
                success: false,
                message: 'OTP has expired. Please request a new OTP.',
            })
        }

        // 8. Validate stored hash
        if (!/^[a-f0-9]{64}$/i.test(storedHash)) {
            throw new Error('Invalid stored OTP hash')
        }

        // 9. Compare OTP hashes safely
        const submittedHash = Buffer.from(hashOtp(otp), 'hex')
        const savedHash = Buffer.from(storedHash, 'hex')

        const isOtpCorrect =
            submittedHash.length === savedHash.length &&
            crypto.timingSafeEqual(submittedHash, savedHash)

        // Common conditions for atomic OTP operations
        const activeOtpConditions = {
            _id: user._id,
            emailOtp: storedHash,
            emailOtpExpires: { $gt: now },
            emailOtpAttempts: { $lt: 5 },
            $or: [
                { emailOtpBlockedUntil: null },
                { emailOtpBlockedUntil: { $exists: false } },
                { emailOtpBlockedUntil: { $lte: now } },
            ],
        }

        // 10. Handle incorrect OTP atomically
        if (!isOtpCorrect) {
            const nextAttempts = {
                $add: [
                    { $ifNull: ['$emailOtpAttempts', 0] },
                    1,
                ],
            }

            const reachedLimit = {
                $gte: [nextAttempts, 5],
            }

            const blockUntil = new Date(
                now.getTime() + 15 * 60 * 1000
            )

            const updatedUser = await User.findOneAndUpdate(
                activeOtpConditions,
                [
                    {
                        $set: {
                            emailOtpAttempts: nextAttempts,

                            emailOtpBlockedUntil: {
                                $cond: [
                                    reachedLimit,
                                    blockUntil,
                                    '$emailOtpBlockedUntil',
                                ],
                            },

                            emailOtp: {
                                $cond: [
                                    reachedLimit,
                                    '$$REMOVE',
                                    '$emailOtp',
                                ],
                            },

                            emailOtpExpires: {
                                $cond: [
                                    reachedLimit,
                                    '$$REMOVE',
                                    '$emailOtpExpires',
                                ],
                            },

                            emailOtpLastSentAt: {
                                $cond: [
                                    reachedLimit,
                                    '$$REMOVE',
                                    '$emailOtpLastSentAt',
                                ],
                            },
                        },
                    },
                ],
                {
                    returnDocument: 'after',
                }
            ).select('+emailOtpAttempts +emailOtpBlockedUntil')

            // Another request may have changed or consumed this OTP
            if (!updatedUser) {
                return res.status(409).json({
                    success: false,
                    message: 'OTP has changed. Please request a new OTP.',
                })
            }

            if (updatedUser.emailOtpBlockedUntil > now) {
                return res.status(429).json({
                    success: false,
                    message: 'Too many incorrect attempts. Try again after 15 minutes.',
                })
            }

            const remainingAttempts = Math.max(
                0,
                5 - updatedUser.emailOtpAttempts
            )

            return res.status(400).json({
                success: false,
                message: `Incorrect OTP. ${remainingAttempts} attempts remaining.`,
            })
        }

        // 11. Validate user role and token version
        const tokenVersion = user.tokenVersion ?? 0

        if (!Number.isSafeInteger(tokenVersion) || tokenVersion < 0) {
            throw new Error('Invalid user token version')
        }

        // 12. Consume OTP atomically and verify email
        const verifiedUser = await User.findOneAndUpdate(
            activeOtpConditions,
            {
                $set: {
                    isEmailVerified: true,
                    emailOtpAttempts: 0,
                },
                $unset: {
                    emailOtp: 1,
                    emailOtpExpires: 1,
                    emailOtpLastSentAt: 1,
                    emailOtpBlockedUntil: 1,
                },
            },
            {
                returnDocument: 'after',
                runValidators: true,
            }
        )

        if (!verifiedUser) {
            return res.status(409).json({
                success: false,
                message: 'OTP has already been used or changed. Please request a new OTP.',
            })
        }


        // Link guest gifts and their payment records to the verified account
        const linkSession = await Gift.db.startSession()

        try {
            await linkSession.withTransaction(async () => {
                // Find only unclaimed guest gifts belonging to this verified email
                const guestGifts = await Gift.find({
                    userId: null,
                    customerEmail: normalizedEmail,
                })
                    .select('_id')
                    .session(linkSession)
                    .lean()

                const guestGiftIds = guestGifts.map(gift => gift._id)

                if (guestGiftIds.length > 0) {
                    // Link guest gifts to the verified user
                    await Gift.updateMany(
                        {
                            _id: { $in: guestGiftIds },
                            userId: null,
                            customerEmail: normalizedEmail,
                        },
                        {
                            $set: {
                                userId: verifiedUser._id,
                            },
                        },
                        { session: linkSession }
                    )

                    // Link corresponding guest payment records
                    await Payment.updateMany(
                        {
                            giftId: { $in: guestGiftIds },
                            userId: null,
                        },
                        {
                            $set: {
                                userId: verifiedUser._id,
                            },
                        },
                        { session: linkSession }
                    )
                }
            })
        } finally {
            await linkSession.endSession()
        }

        // 13. Create login session
        createLoginSession(verifiedUser, res)

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            user: {
                id: verifiedUser._id,
                email: verifiedUser.email,
                role: verifiedUser.role,
                isEmailVerified: verifiedUser.isEmailVerified,
            },
        })

    } catch (error) {
        console.error('Verify Email OTP Error:', error)

        return res.status(500).json({
            success: false,
            message: 'OTP verification failed.',
        })
    }
}

// ============================================
// 3. RESEND EMAIL OTP
// Works for both new and existing accounts
// ============================================

export const resendEmailOtp = async (req, res) => {
    return sendEmailOtp(req, res)
}

// ============================================
// 4. LOGOUT
// Clear authentication cookie
// ============================================

export const logout = async (req, res) => {
    try {
        res.clearCookie('token', getCookieOptions())

        return res.status(200).json({
            success: true,
            message: 'Logout successful.',
        })
    } catch (error) {
        console.error('Logout Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Logout failed.',
        })
    }
}

// ============================================
// 5. GET CURRENT USER
// Return logged-in user's basic details
// ============================================

export const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select(
            'email role isEmailVerified'
        )

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.',
            })
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
            },
        })
    } catch (error) {
        console.error('Get Current User Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to get user details.',
        })
    }
}
