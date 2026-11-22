import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import User from '../models/user.model.js'
import { sendEmail } from '../services/email.service.js'



export const sendEmailOtp = async (req, res) => {
    try {
        // 1. Validate request body
        const body = req.body

        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid request body',
            })
        }

        const { name, email, password } = body

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password must be strings',
            })
        }

        const normalizedName = name.trim()
        const normalizedEmail = email.trim().toLowerCase()

        // 2. Validate name
        if (
            normalizedName.length < 2 ||
            normalizedName.length > 80
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name must be between 2 and 80 characters',
            })
        }

        // 3. Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email',
            })
        }

        // 4. Validate password
        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                success: false,
                message: 'Password must be 8 characters minimum and at most 72 bytes',
            })
        }

        // 5. Check OTP secret
        const otpSecret = process.env.OTP_SECRET

        if (!otpSecret || Buffer.byteLength(otpSecret) < 32) {
            throw new Error('OTP_SECRET is missing or too short')
        }

        // 6. Find existing user
        const existingUser = await User.findOne({
            email: normalizedEmail,
        }).select(
            '+password +emailOtp +emailOtpExpires +emailOtpAttempts +emailOtpLastSentAt +emailOtpBlockedUntil'
        )

        if (existingUser?.isEmailVerified) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered. Please login.',
            })
        }

        // 7. Check temporary OTP block
        if (
            existingUser?.emailOtpBlockedUntil &&
            existingUser.emailOtpBlockedUntil > new Date()
        ) {
            return res.status(429).json({
                success: false,
                message: 'Too many attempts. Please try again later.',
            })
        }

        // 8. Check resend cooldown
        if (existingUser?.emailOtpLastSentAt) {
            const timePassed =
                Date.now() - existingUser.emailOtpLastSentAt.getTime()

            const cooldown = 60 * 1000

            if (timePassed < cooldown) {
                const remainingSeconds = Math.ceil(
                    (cooldown - timePassed) / 1000
                )

                return res.status(429).json({
                    success: false,
                    message: `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
                })
            }
        }

        // 9. Hash password
        const hashedPassword = await bcrypt.hash(password, 12)

        // 10. Generate secure 6-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString()

        // 11. Hash OTP using HMAC-SHA256
        const hashedOtp = crypto
            .createHmac('sha256', otpSecret)
            .update(otp)
            .digest('hex')

        // 12. Set OTP expiry
        const otpExpires = new Date(Date.now() + 5 * 60 * 1000)

        // 13. Prepare user data
        const userData = {
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword,
            emailOtp: hashedOtp,
            emailOtpExpires: otpExpires,
            emailOtpAttempts: 0,
            emailOtpLastSentAt: new Date(),
            emailOtpBlockedUntil: null,
        }

        // Save old data so it can be restored if email fails
        const previousData = existingUser
            ? {
                name: existingUser.name,
                password: existingUser.password,
                emailOtp: existingUser.emailOtp,
                emailOtpExpires: existingUser.emailOtpExpires,
                emailOtpAttempts: existingUser.emailOtpAttempts,
                emailOtpLastSentAt: existingUser.emailOtpLastSentAt,
                emailOtpBlockedUntil: existingUser.emailOtpBlockedUntil,
            }
            : null

        // 14. Create or update unverified user
        let user

        if (existingUser) {
            existingUser.set(userData)
            user = await existingUser.save()
        } else {
            user = await User.create(userData)
        }

        // 15. Prepare verification email
        const html = `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Verify Your Email</h2>
                <p>Your Digital Gift Platform verification code is:</p>
                <h1 style="letter-spacing: 8px;">${otp}</h1>
                <p>This OTP is valid for 5 minutes.</p>
                <p>Please do not share this code with anyone.</p>
            </div>
        `

        // 16. Send email with rollback on failure
        try {
            await sendEmail({
                to: normalizedEmail,
                subject: 'Verify Your Email - Digital Gift Platform',
                html,
            })
        } catch (emailError) {
            try {
                if (existingUser) {
                    existingUser.set(previousData)
                    await existingUser.save()
                } else {
                    await User.findByIdAndDelete(user._id)
                }
            } catch (rollbackError) {
                console.error('OTP Rollback Error:', rollbackError)
            }

            throw emailError
        }

        // 17. Success response
        return res.status(200).json({
            success: true,
            message: 'OTP sent successfully. Please check your email.',
        })

    } catch (error) {
        console.error('Send Email OTP Error:', error)

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered.',
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to send OTP',
        })
    }
}


export const verifyEmailOtp = async (req, res) => {
    try {
        // 1. Validate request body
        const { email, otp } = req.body || {}

        if (
            typeof email !== 'string' ||
            typeof otp !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and OTP must be strings',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        // 2. Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email',
            })
        }

        // 3. Validate OTP format
        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid 6-digit OTP',
            })
        }

        // 4. Check OTP secret
        const otpSecret = process.env.OTP_SECRET

        if (!otpSecret || Buffer.byteLength(otpSecret) < 32) {
            throw new Error('OTP_SECRET is missing or too short')
        }

        // 5. Find user and include hidden OTP fields
        const user = await User.findOne({
            email: normalizedEmail,
        }).select(
            '+emailOtp +emailOtpExpires +emailOtpAttempts +emailOtpBlockedUntil +emailOtpLastSentAt'
        )

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found. Please signup again.',
            })
        }

        // 6. Check email verification
        if (user.isEmailVerified) {
            return res.status(409).json({
                success: false,
                message: 'Email is already verified. Please login.',
            })
        }

        // 7. Check temporary account block
        if (
            user.emailOtpBlockedUntil &&
            user.emailOtpBlockedUntil > new Date()
        ) {
            return res.status(429).json({
                success: false,
                message: 'Too many incorrect attempts. Please try again later.',
            })
        }

        // 8. Check OTP availability
        if (!user.emailOtp || !user.emailOtpExpires) {
            return res.status(400).json({
                success: false,
                message: 'OTP not found. Please request a new OTP.',
            })
        }

        // 9. Check OTP expiry
        if (user.emailOtpExpires <= new Date()) {
            user.emailOtp = undefined
            user.emailOtpExpires = undefined
            user.emailOtpAttempts = 0
            user.emailOtpLastSentAt = undefined

            await user.save()

            return res.status(400).json({
                success: false,
                message: 'OTP has expired. Please request a new OTP.',
            })
        }

        // 10. Generate HMAC hash of entered OTP
        const hashedOtp = crypto
            .createHmac('sha256', otpSecret)
            .update(otp)
            .digest('hex')

        // 11. Validate stored hash format
        if (!/^[a-f0-9]{64}$/i.test(user.emailOtp)) {
            throw new Error('Stored OTP hash has invalid format')
        }

        // 12. Timing-safe OTP comparison
        const submittedHash = Buffer.from(hashedOtp, 'hex')
        const storedHash = Buffer.from(user.emailOtp, 'hex')

        const isOtpCorrect =
            submittedHash.length === storedHash.length &&
            crypto.timingSafeEqual(submittedHash, storedHash)

        // 13. Handle incorrect OTP
        if (!isOtpCorrect) {
            const attempts = (user.emailOtpAttempts || 0) + 1

            user.emailOtpAttempts = attempts

            // Block after 5 incorrect attempts
            if (attempts >= 5) {
                user.emailOtpBlockedUntil = new Date(
                    Date.now() + 15 * 60 * 1000
                )

                user.emailOtp = undefined
                user.emailOtpExpires = undefined
                user.emailOtpAttempts = 0
                user.emailOtpLastSentAt = undefined

                await user.save()

                return res.status(429).json({
                    success: false,
                    message: 'Too many incorrect attempts. Please try again after 15 minutes.',
                })
            }

            await user.save()

            return res.status(400).json({
                success: false,
                message: `Incorrect OTP. ${5 - attempts} attempts remaining.`,
            })
        }

        // 14. Verify email
        user.isEmailVerified = true

        // 15. Clear OTP data after successful verification
        user.emailOtp = undefined
        user.emailOtpExpires = undefined
        user.emailOtpAttempts = 0
        user.emailOtpLastSentAt = undefined
        user.emailOtpBlockedUntil = undefined

        await user.save()

        // 16. Success response
        return res.status(200).json({
            success: true,
            message: 'Email verified successfully. Please login.',
        })

    } catch (error) {
        console.error('Verify Email OTP Error:', error)

        return res.status(500).json({
            success: false,
            message: 'OTP verification failed',
        })
    }
}


export const login = async (req, res) => {
    try {


        // 1. Validate input

        const { email, password } = req.body || {}

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email',
            })
        }

        if (Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email or password',
            })
        }


        // 2. Find user and include hidden password
        const user = await User.findOne({
            email: normalizedEmail,
        }).select('+password')

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            })
        }

        // 3. Check email verification
        if (!user.isEmailVerified) {
            return res.status(403).json({
                success: false,
                message: 'Please verify your email before login',
            })
        }

        // 4. Compare password with hashed password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        )

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            })
        }

        // 5. Check JWT secret
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing in environment variables')
        }

        // 6. Generate JWT token
        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role,
                tokenVersion: user.tokenVersion,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d',
            }
        )

        // 7. Store token in HttpOnly cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        })

        // 8. Send response
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        })

    } catch (error) {
        console.error('Login Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Login failed. Please try again.',
        })
    }
}


export const logout = async (req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            path: '/',
        })

        return res.status(200).json({
            success: true,
            message: 'Logout successful',
        })
    } catch (error) {
        console.error('Logout Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Logout failed',
        })
    }
}


export const getCurrentUser = async (req, res) => {
    try {
        // req.userId will be provided by authentication middleware
        const user = await User.findById(req.userId).select(
            'name email role isEmailVerified'
        )

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            })
        }

        return res.status(200).json({
            success: true,
            user,
        })
    } catch (error) {
        console.error('Get Current User Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to get user details',
        })
    }
}


export const resendEmailOtp = async (req, res) => {
    try {
        // 1. Validate email
        const { email } = req.body || {}

        if (typeof email !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Email is required.',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email.',
            })
        }

        // 2. Check OTP secret
        const otpSecret = process.env.OTP_SECRET

        if (!otpSecret || Buffer.byteLength(otpSecret) < 32) {
            throw new Error('OTP_SECRET is missing or too short')
        }

        // 3. Find unverified user and load hidden OTP fields
        const user = await User.findOne({
            email: normalizedEmail,
        }).select(
            '+emailOtp +emailOtpExpires +emailOtpAttempts +emailOtpLastSentAt +emailOtpBlockedUntil'
        )

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found. Please register first.',
            })
        }

        // 4. Check if email is already verified
        if (user.isEmailVerified) {
            return res.status(409).json({
                success: false,
                message: 'Email is already verified. Please login.',
            })
        }

        // 5. Check temporary account block
        if (
            user.emailOtpBlockedUntil &&
            user.emailOtpBlockedUntil > new Date()
        ) {
            return res.status(429).json({
                success: false,
                message: 'Too many attempts. Please try again later.',
            })
        }

        // 6. Check 60-second resend cooldown
        if (user.emailOtpLastSentAt) {
            const timePassed =
                Date.now() - user.emailOtpLastSentAt.getTime()

            const cooldown = 60 * 1000

            if (timePassed < cooldown) {
                const remainingSeconds = Math.ceil(
                    (cooldown - timePassed) / 1000
                )

                return res.status(429).json({
                    success: false,
                    message: `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
                    remainingSeconds,
                })
            }
        }

        // 7. Generate new OTP and hash it
        const otp = crypto.randomInt(100000, 1000000).toString()

        const hashedOtp = crypto
            .createHmac('sha256', otpSecret)
            .update(otp)
            .digest('hex')

        // 8. Set new OTP expiry (5 minutes)
        const otpExpires = new Date(Date.now() + 5 * 60 * 1000)

        // 9. Save previous OTP data for rollback
        const previousData = {
            emailOtp: user.emailOtp,
            emailOtpExpires: user.emailOtpExpires,
            emailOtpAttempts: user.emailOtpAttempts,
            emailOtpLastSentAt: user.emailOtpLastSentAt,
        }

        // 10. Update user with new OTP
        user.emailOtp = hashedOtp
        user.emailOtpExpires = otpExpires
        user.emailOtpAttempts = 0
        user.emailOtpLastSentAt = new Date()

        await user.save()

        // 11. Send verification email
        const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Verify Your Email</h2>
        <p>Your Digital Gift Platform verification code is:</p>
        <h1 style="letter-spacing: 8px;">${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
        <p>Please do not share this code with anyone.</p>
      </div>
    `

        try {
            await sendEmail({
                to: normalizedEmail,
                subject: 'Your New Verification Code - Digital Gift Platform',
                html,
            })
        } catch (emailError) {
            // Restore previous OTP data if email sending fails
            user.emailOtp = previousData.emailOtp
            user.emailOtpExpires = previousData.emailOtpExpires
            user.emailOtpAttempts = previousData.emailOtpAttempts
            user.emailOtpLastSentAt = previousData.emailOtpLastSentAt

            await user.save()

            throw emailError
        }

        // 12. Success response
        return res.status(200).json({
            success: true,
            message: 'A new OTP has been sent to your email.',
        })
    } catch (error) {
        console.error('Resend Email OTP Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to resend OTP. Please try again.',
        })
    }
}


export const forgotPassword = async (req, res) => {
    try {
        // 1. Validate email
        const { email } = req.body || {}

        if (typeof email !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.',
            })
        }

        // 2. Check OTP secret
        const otpSecret = process.env.OTP_SECRET

        if (!otpSecret || Buffer.byteLength(otpSecret) < 32) {
            throw new Error('OTP_SECRET is missing or too short')
        }

        // 3. Find verified user
        const user = await User.findOne({
            email: normalizedEmail,
            isEmailVerified: true,
        }).select(
            '+resetPasswordOtp +resetPasswordOtpExpires +resetPasswordOtpAttempts +resetPasswordOtpLastSentAt +resetPasswordOtpBlockedUntil'
        )

        // Generic response prevents revealing whether an email exists
        const genericResponse = {
            success: true,
            message: 'If your account exists, a password reset OTP will be sent.',
        }

        if (!user) {
            return res.status(200).json(genericResponse)
        }

        // 4. Check temporary block
        if (
            user.resetPasswordOtpBlockedUntil &&
            user.resetPasswordOtpBlockedUntil > new Date()
        ) {
            return res.status(200).json(genericResponse)
        }

        // 5. Check 60-second cooldown
        if (user.resetPasswordOtpLastSentAt) {
            const timePassed =
                Date.now() - user.resetPasswordOtpLastSentAt.getTime()

            const cooldown = 60 * 1000

            if (timePassed < cooldown) {
                return res.status(200).json(genericResponse)
            }
        }

        // 6. Generate secure OTP
        const otp = crypto.randomInt(100000, 1000000).toString()

        const hashedOtp = crypto
            .createHmac('sha256', otpSecret)
            .update(otp)
            .digest('hex')

        // 7. Set expiry
        const otpExpires = new Date(Date.now() + 5 * 60 * 1000)

        // 8. Save previous data for rollback
        const previousData = {
            resetPasswordOtp: user.resetPasswordOtp,
            resetPasswordOtpExpires: user.resetPasswordOtpExpires,
            resetPasswordOtpAttempts: user.resetPasswordOtpAttempts,
            resetPasswordOtpLastSentAt: user.resetPasswordOtpLastSentAt,
        }

        // 9. Update OTP fields
        user.resetPasswordOtp = hashedOtp
        user.resetPasswordOtpExpires = otpExpires
        user.resetPasswordOtpAttempts = 0
        user.resetPasswordOtpLastSentAt = new Date()

        await user.save()

        // 10. Prepare email
        const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Reset Your Password</h2>
        <p>Your password reset verification code is:</p>
        <h1 style="letter-spacing: 8px;">${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
        <p>If you did not request a password reset, please ignore this email.</p>
        <p>Please do not share this code with anyone.</p>
      </div>
    `

        try {
            await sendEmail({
                to: normalizedEmail,
                subject: 'Password Reset OTP - Made With Love',
                html,
            })
        } catch (emailError) {
            // Rollback if email sending fails
            user.resetPasswordOtp = previousData.resetPasswordOtp
            user.resetPasswordOtpExpires = previousData.resetPasswordOtpExpires
            user.resetPasswordOtpAttempts = previousData.resetPasswordOtpAttempts
            user.resetPasswordOtpLastSentAt = previousData.resetPasswordOtpLastSentAt

            await user.save()

            throw emailError
        }

        // 11. Success response
        return res.status(200).json(genericResponse)

    } catch (error) {
        console.error('Forgot Password Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to process password reset. Please try again.',
        })
    }
}


export const verifyResetPasswordOtp = async (req, res) => {
    try {
        // 1. Validate request body
        const { email, otp } = req.body || {}

        if (
            typeof email !== 'string' ||
            typeof otp !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email and OTP are required.',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email.',
            })
        }

        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid 6-digit OTP.',
            })
        }

        // 2. Check OTP secret
        const otpSecret = process.env.OTP_SECRET

        if (!otpSecret || Buffer.byteLength(otpSecret) < 32) {
            throw new Error('OTP_SECRET is missing or too short')
        }

        // 3. Find user and load hidden fields
        const user = await User.findOne({
            email: normalizedEmail,
            isEmailVerified: true,
        }).select(
            '+resetPasswordOtp +resetPasswordOtpExpires +resetPasswordOtpAttempts +resetPasswordOtpBlockedUntil +resetPasswordTokenHash +resetPasswordTokenExpires'
        )

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP.',
            })
        }

        // 4. Check temporary block
        if (
            user.resetPasswordOtpBlockedUntil &&
            user.resetPasswordOtpBlockedUntil > new Date()
        ) {
            return res.status(429).json({
                success: false,
                message: 'Too many incorrect attempts. Please try again later.',
            })
        }

        // 5. Check OTP availability
        if (
            !user.resetPasswordOtp ||
            !user.resetPasswordOtpExpires
        ) {
            return res.status(400).json({
                success: false,
                message: 'OTP not found. Please request a new OTP.',
            })
        }

        // 6. Check OTP expiry
        if (user.resetPasswordOtpExpires <= new Date()) {
            user.resetPasswordOtp = undefined
            user.resetPasswordOtpExpires = undefined
            user.resetPasswordOtpAttempts = 0
            user.resetPasswordOtpLastSentAt = undefined

            await user.save()

            return res.status(400).json({
                success: false,
                message: 'OTP has expired. Please request a new OTP.',
            })
        }

        // 7. Generate HMAC hash of submitted OTP
        const hashedOtp = crypto
            .createHmac('sha256', otpSecret)
            .update(otp)
            .digest('hex')

        // 8. Validate stored hash
        if (!/^[a-f0-9]{64}$/i.test(user.resetPasswordOtp)) {
            throw new Error('Stored reset OTP hash has invalid format')
        }

        // 9. Timing-safe comparison
        const submittedHash = Buffer.from(hashedOtp, 'hex')
        const storedHash = Buffer.from(user.resetPasswordOtp, 'hex')

        const isOtpCorrect =
            submittedHash.length === storedHash.length &&
            crypto.timingSafeEqual(submittedHash, storedHash)

        // 10. Handle incorrect OTP
        // 10. Handle incorrect OTP atomically
        if (!isOtpCorrect) {
            const updatedUser = await User.findOneAndUpdate(
                {
                    _id: user._id,
                    resetPasswordOtp: user.resetPasswordOtp,
                    resetPasswordOtpExpires: { $gt: new Date() },
                    resetPasswordOtpAttempts: { $lt: 5 },
                    $or: [
                        { resetPasswordOtpBlockedUntil: null },
                        { resetPasswordOtpBlockedUntil: { $lte: new Date() } },
                    ],
                },
                {
                    $inc: { resetPasswordOtpAttempts: 1 },
                },
                {
                    returnDocument: 'after'
                }
            ).select('+resetPasswordOtpAttempts')

            if (!updatedUser) {
                return res.status(429).json({
                    success: false,
                    message: 'Too many attempts or OTP expired. Please request a new OTP.',
                })
            }

            const attempts = updatedUser.resetPasswordOtpAttempts

            if (attempts >= 5) {
                await User.updateOne(
                    {
                        _id: user._id,
                        resetPasswordOtp: user.resetPasswordOtp,
                        resetPasswordOtpAttempts: { $gte: 5 },
                    },
                    {
                        $unset: {
                            resetPasswordOtp: 1,
                            resetPasswordOtpExpires: 1,
                            resetPasswordOtpLastSentAt: 1,
                        },
                        $set: {
                            resetPasswordOtpAttempts: 0,
                            resetPasswordOtpBlockedUntil: new Date(
                                Date.now() + 15 * 60 * 1000
                            ),
                        },
                    }
                )

                return res.status(429).json({
                    success: false,
                    message: 'Too many incorrect attempts. Please try again after 15 minutes.',
                })
            }

            return res.status(400).json({
                success: false,
                message: `Incorrect OTP. ${5 - attempts} attempts remaining.`,
            })
        }

        // 11. Generate secure reset token
        const resetToken = crypto.randomBytes(32).toString('hex')

        const resetTokenHash = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex')

        // 12. Atomically consume OTP and save reset token
        const updatedUser = await User.findOneAndUpdate(
            {
                _id: user._id,
                resetPasswordOtp: user.resetPasswordOtp,
                resetPasswordOtpExpires: { $gt: new Date() },
                resetPasswordOtpAttempts: { $lt: 5 },
                $or: [
                    { resetPasswordOtpBlockedUntil: null },
                    { resetPasswordOtpBlockedUntil: { $lte: new Date() } },
                ],
            },
            {
                $set: {
                    resetPasswordTokenHash: resetTokenHash,
                    resetPasswordTokenExpires: new Date(
                        Date.now() + 10 * 60 * 1000
                    ),
                    resetPasswordOtpAttempts: 0,
                },
                $unset: {
                    resetPasswordOtp: 1,
                    resetPasswordOtpExpires: 1,
                    resetPasswordOtpLastSentAt: 1,
                    resetPasswordOtpBlockedUntil: 1,
                },
            },
            {
                returnDocument: 'after',
                runValidators: true,
            }
        )

        if (!updatedUser) {
            return res.status(400).json({
                success: false,
                message: 'OTP is invalid or expired. Please request a new OTP.',
            })
        }

        // 13. Return reset token
        return res.status(200).json({
            success: true,
            message: 'OTP verified successfully. You can now reset your password.',
            resetToken,
        })

    } catch (error) {
        console.error('Verify Reset Password OTP Error:', error)

        return res.status(500).json({
            success: false,
            message: 'OTP verification failed. Please try again.',
        })
    }
}

export const resetPassword = async (req, res) => {
    try {
        const { email, resetToken, newPassword } = req.body || {}

        // 1. Validate input
        if (
            typeof email !== 'string' ||
            typeof resetToken !== 'string' ||
            typeof newPassword !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid request data.',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email address.',
            })
        }

        // 2. Validate reset token
        if (!/^[a-f0-9]{64}$/i.test(resetToken)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token.',
            })
        }

        // 3. Validate new password
        const passwordBytes = Buffer.byteLength(newPassword, 'utf8')

        if (
            newPassword.length < 8 ||
            passwordBytes > 72 ||
            !/[A-Z]/.test(newPassword) ||
            !/[a-z]/.test(newPassword) ||
            !/[0-9]/.test(newPassword) ||
            !/[^A-Za-z0-9]/.test(newPassword)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain uppercase, lowercase, number and special character, and be 8-72 bytes long.',
            })
        }

        // 4. Hash the received reset token
        const tokenHash = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex')

        // 5. Find user
        const user = await User.findOne({
            email: normalizedEmail,
            isEmailVerified: true,
        }).select(
            '+resetPasswordTokenHash +resetPasswordTokenExpires +password'
        )

        if (!user || !user.resetPasswordTokenHash || !user.resetPasswordTokenExpires) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token.',
            })
        }

        // 6. Check token expiry
        if (user.resetPasswordTokenExpires <= new Date()) {
            user.resetPasswordTokenHash = undefined
            user.resetPasswordTokenExpires = undefined
            await user.save()

            return res.status(400).json({
                success: false,
                message: 'Reset token has expired. Please request a new OTP.',
            })
        }

        // 7. Compare token hashes safely
        const storedHash = Buffer.from(user.resetPasswordTokenHash, 'hex')
        const receivedHash = Buffer.from(tokenHash, 'hex')

        if (
            storedHash.length !== receivedHash.length ||
            !crypto.timingSafeEqual(storedHash, receivedHash)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token.',
            })
        }

        // 8. Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12)

        // 9. Update password and clear reset token
        user.password = hashedPassword
        user.tokenVersion += 1
        user.resetPasswordTokenHash = undefined
        user.resetPasswordTokenExpires = undefined

        await user.save()

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully. Please login with your new password.',
        })
    } catch (error) {
        console.error('Reset Password Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to reset password. Please try again.',
        })
    }
}


export const resendResetPasswordOtp = async (req, res) => {
    try {
        const { email } = req.body || {}

        if (typeof email !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.',
            })
        }

        const genericResponse = {
            success: true,
            message: 'If your account exists, a password reset OTP will be sent.',
        }

        const user = await User.findOne({
            email: normalizedEmail,
            isEmailVerified: true,
        }).select(
            '+resetPasswordOtp +resetPasswordOtpExpires +resetPasswordOtpAttempts +resetPasswordOtpLastSentAt +resetPasswordOtpBlockedUntil'
        )

        if (!user) {
            return res.status(200).json(genericResponse)
        }

        const now = new Date()

        // Check account block
        if (
            user.resetPasswordOtpBlockedUntil &&
            user.resetPasswordOtpBlockedUntil > now
        ) {
            return res.status(200).json(genericResponse)
        }

        // Check 60-second resend cooldown
        if (user.resetPasswordOtpLastSentAt) {
            const timePassed =
                now.getTime() - user.resetPasswordOtpLastSentAt.getTime()

            if (timePassed < 60 * 1000) {
                return res.status(200).json(genericResponse)
            }
        }

        // Generate new OTP
        const otp = crypto.randomInt(100000, 1000000).toString()

        const otpSecret = process.env.OTP_SECRET

        if (!otpSecret || Buffer.byteLength(otpSecret) < 32) {
            throw new Error('OTP_SECRET is missing or too short')
        }

        const hashedOtp = crypto
            .createHmac('sha256', otpSecret)
            .update(otp)
            .digest('hex')

        const otpExpires = new Date(Date.now() + 5 * 60 * 1000)

        // Store previous OTP data before changing it
        const previousOtpData = {
            otp: user.resetPasswordOtp,
            expires: user.resetPasswordOtpExpires,
            attempts: user.resetPasswordOtpAttempts,
            lastSentAt: user.resetPasswordOtpLastSentAt,
        }

        // Save new OTP
        user.resetPasswordOtp = hashedOtp
        user.resetPasswordOtpExpires = otpExpires
        user.resetPasswordOtpAttempts = 0
        user.resetPasswordOtpLastSentAt = now

        await user.save()

        const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Password Reset OTP</h2>
        <p>Your new password reset OTP is:</p>
        <h1 style="letter-spacing: 8px;">${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
        <p>Your previous OTP is no longer valid.</p>
        <p>If you did not request this, please ignore this email.</p>
        <p>Please do not share this code with anyone.</p>
      </div>
    `

        try {
            await sendEmail({
                to: normalizedEmail,
                subject: 'New Password Reset OTP - Made With Love',
                html,
            })
        } catch (emailError) {
            // Restore previous OTP data if email fails
            user.resetPasswordOtp = previousOtpData.otp
            user.resetPasswordOtpExpires = previousOtpData.expires
            user.resetPasswordOtpAttempts = previousOtpData.attempts
            user.resetPasswordOtpLastSentAt = previousOtpData.lastSentAt

            await user.save()

            throw emailError
        }

        return res.status(200).json(genericResponse)
    } catch (error) {
        console.error('Resend Reset Password OTP Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to resend OTP. Please try again.',
        })
    }
}
