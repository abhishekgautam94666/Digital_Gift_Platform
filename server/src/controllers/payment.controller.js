
import Razorpay from 'razorpay'
import crypto from 'crypto'
import Gift from '../models/gift.model.js'
import GiftTemplate from '../models/giftTemplate.model.js'
import Payment from '../models/payment.model.js'
import PlatformSettings from '../models/platformSettings.model.js'
import User from '../models/user.model.js'
import { sendMetaPurchaseEvent } from '../utils/metaCapi.js'

// Send Meta Purchase event only once for a successfully paid payment.
const processMetaPurchase = async (paymentId) => {
    let claimedPayment = null

    try {
        // Get the existing event ID so retries reuse the same ID.
        const existingPayment = await Payment.findOne({
            _id: paymentId,
            status: 'paid',
        })
            .select('metaPurchaseEventId')
            .lean()

        if (!existingPayment) {
            return
        }

        const eventId =
            existingPayment.metaPurchaseEventId || crypto.randomUUID()

        // Atomically claim the Purchase event.
        claimedPayment = await Payment.findOneAndUpdate(
            {
                _id: paymentId,
                status: 'paid',
                metaPurchaseStatus: {
                    $in: [null, 'pending', 'failed'],
                },
            },
            {
                $set: {
                    metaPurchaseEventId: eventId,
                    metaPurchaseStatus: 'sending',
                },
            },
            {
                returnDocument: 'after',
            }
        )

        // Another request has already claimed or sent this event.
        if (!claimedPayment) {
            return
        }

        const user = await User.findById(claimedPayment.userId)
            .select('email')
            .lean()

        const trackingData = claimedPayment.metaTrackingData || {}

        const result = await sendMetaPurchaseEvent({
            payment: claimedPayment,
            user,
            eventId: claimedPayment.metaPurchaseEventId,
            requestData: {
                fbp: trackingData.fbp,
                fbc: trackingData.fbc,
                userAgent: trackingData.userAgent,
            },
            eventSourceUrl: trackingData.eventSourceUrl,
        })

        await Payment.updateOne(
            {
                _id: claimedPayment._id,
                metaPurchaseStatus: 'sending',
            },
            {
                $set: {
                    metaPurchaseStatus: result.success
                        ? 'sent'
                        : 'failed',
                    metaPurchaseSentAt: result.success
                        ? new Date()
                        : null,
                },
            }
        )

        if (result.success) {
            console.log(
                'Meta Purchase event sent:',
                claimedPayment.metaPurchaseEventId
            )
        }

    } catch (error) {
        console.error('Meta Purchase Processing Error:', error)

        if (claimedPayment) {
            await Payment.updateOne(
                {
                    _id: claimedPayment._id,
                    metaPurchaseStatus: 'sending',
                },
                {
                    $set: {
                        metaPurchaseStatus: 'failed',
                    },
                }
            ).catch((updateError) => {
                console.error(
                    'Meta Purchase status update error:',
                    updateError
                )
            })
        }
    }
}

export const createPaymentOrder = async (req, res) => {
    let paymentLockToken = null
    let lockedGiftId = null
    let giftOwnershipFilter = null
    try {
        const { giftId } = req.body

        const trackingData =
            req.body.trackingData &&
                typeof req.body.trackingData === 'object' &&
                !Array.isArray(req.body.trackingData)
                ? req.body.trackingData
                : {}

        const safeTrackingData = {
            fbp: typeof trackingData.fbp === 'string'
                ? trackingData.fbp.slice(0, 500)
                : null,

            fbc: typeof trackingData.fbc === 'string'
                ? trackingData.fbc.slice(0, 500)
                : null,

            userAgent: typeof trackingData.userAgent === 'string'
                ? trackingData.userAgent.slice(0, 1000)
                : null,

            eventSourceUrl: typeof trackingData.eventSourceUrl === 'string' &&
                trackingData.eventSourceUrl.startsWith('https://madewithlove.zepiq.in/')
                ? trackingData.eventSourceUrl.slice(0, 2000)
                : null,
        }

        // 1. Validate gift ID
        if (!giftId) {
            return res.status(400).json({
                success: false,
                message: 'Gift ID is required',
            })
        }
        // Logged-in user: apna gift; Guest: sirf guest-created gift
        giftOwnershipFilter = req.userId
            ? { userId: req.userId }
            : {
                userId: null,
                customerEmail: { $type: 'string', $ne: '' },
            }

        const paymentUserId = req.userId || null

        // 2. Find gift belonging to logged-in user
        const gift = await Gift.findOne({
            _id: giftId,
            ...giftOwnershipFilter,
        })

        if (!gift) {
            return res.status(404).json({
                success: false,
                message: 'Gift not found',
            })
        }

        // 3. Prevent payment for an already paid gift
        if (gift.paymentStatus === 'paid') {
            return res.status(400).json({
                success: false,
                message: 'Gift is already paid',
            })
        }

        // 4. Get actual template price from database
        const template = await GiftTemplate.findOne({
            templateId: gift.templateId,
            isActive: true,
        })

        if (
            !template ||
            !Number.isFinite(template.price) ||
            template.price <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid gift template price',
            })
        }

        const amount = Math.round(template.price * 100)
        const currency = 'INR'

        if (!Number.isSafeInteger(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment amount',
            })
        }

        // Validate Razorpay configuration before creating payment order
        if (
            !process.env.RAZORPAY_KEY_ID ||
            !process.env.RAZORPAY_KEY_SECRET
        ) {
            console.error('Razorpay API credentials are missing')

            return res.status(500).json({
                success: false,
                message: 'Payment service is temporarily unavailable',
            })
        }

        // 5. Initialize Razorpay
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        })

        // 6. Acquire atomic payment lock
        paymentLockToken = crypto.randomBytes(32).toString('hex')

        const now = new Date()

        const lockedGift = await Gift.findOneAndUpdate(
            {
                _id: gift._id,
                ...giftOwnershipFilter,
                paymentStatus: { $ne: 'paid' },
                $or: [
                    { paymentOrderLockToken: null },
                    { paymentOrderLockExpiresAt: { $lte: now } },
                    { paymentOrderLockExpiresAt: null },
                ],
            },
            {
                $set: {
                    paymentOrderLockToken: paymentLockToken,
                    paymentOrderLockExpiresAt: new Date(
                        now.getTime() + 5 * 60 * 1000
                    ),
                },
            },
            { returnDocument: 'after' }
        )

        if (!lockedGift) {
            paymentLockToken = null

            return res.status(409).json({
                success: false,
                message: 'Another payment request is in progress. Please try again shortly.',
            })
        }

        lockedGiftId = gift._id

        // 7. Recheck existing payment AFTER acquiring lock
        const existingPayment = await Payment.findOne({
            giftId: gift._id,
            userId: paymentUserId,
            status: 'created',
        }).sort({ createdAt: -1 })

        // 8. Reuse existing Razorpay order if available
        if (existingPayment) {
            const existingOrder = await razorpay.orders.fetch(
                existingPayment.razorpayOrderId
            )

            const orderPayments = await razorpay.orders.fetchPayments(
                existingPayment.razorpayOrderId
            )

            const payments = orderPayments.items || []

            const hasProcessingOrSuccessfulPayment = payments.some(
                (payment) =>
                    ['authorized', 'captured'].includes(payment.status)
            )

            // Verify order details
            if (
                existingOrder.amount !== amount ||
                existingOrder.currency !== currency ||
                existingPayment.amount !== amount ||
                existingPayment.currency !== currency
            ) {
                return res.status(409).json({
                    success: false,
                    message: 'Existing payment order amount mismatch. Please contact support.',
                })
            }

            // Prevent another checkout during payment processing
            if (
                hasProcessingOrSuccessfulPayment ||
                existingOrder.amount_paid > 0 ||
                existingOrder.status === 'paid'
            ) {
                return res.status(409).json({
                    success: false,
                    message: 'Payment is already processing. Please wait for confirmation.',
                })
            }

            // Reuse payable order
            if (
                ['created', 'attempted'].includes(existingOrder.status) &&
                existingOrder.amount_due === amount
            ) {

                // Save Meta tracking data for reused order
                existingPayment.metaTrackingData = {
                    fbp: safeTrackingData.fbp || existingPayment.metaTrackingData?.fbp || null,
                    fbc: safeTrackingData.fbc || existingPayment.metaTrackingData?.fbc || null,
                    userAgent: safeTrackingData.userAgent || existingPayment.metaTrackingData?.userAgent || null,
                    eventSourceUrl: safeTrackingData.eventSourceUrl || existingPayment.metaTrackingData?.eventSourceUrl || null,
                }

                await existingPayment.save()


                return res.status(200).json({
                    success: true,
                    message: 'Existing payment order reused',
                    keyId: process.env.RAZORPAY_KEY_ID,
                    orderId: existingOrder.id,
                    amount: existingOrder.amount,
                    currency: existingOrder.currency,
                    giftId: gift._id,
                })
            }

            return res.status(409).json({
                success: false,
                message: 'Existing payment order cannot be reused. Please contact support.',
            })
        }

        // 9. Create new Razorpay order
        const order = await razorpay.orders.create({
            amount,
            currency,
            receipt: `g_${gift._id}_${crypto.randomBytes(5).toString('hex')}`,
        })

        // 10. Save payment record in MongoDB
        await Payment.create({
            userId: paymentUserId,
            giftId: gift._id,
            razorpayOrderId: order.id,
            amount,
            currency,
            status: 'created',
            metaTrackingData: safeTrackingData,
        })

        // 11. Send order details to frontend
        return res.status(201).json({
            success: true,
            message: 'Payment order created successfully',
            keyId: process.env.RAZORPAY_KEY_ID,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            giftId: gift._id,
        })

    } catch (error) {
        console.error('Create Payment Order Error:', error)

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'An active payment already exists. Please retry shortly.',
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to create payment order',
        })

    } finally {
        // 12. Release only this request's lock
        if (paymentLockToken && lockedGiftId) {
            try {
                await Gift.updateOne(
                    {
                        _id: lockedGiftId,
                        ...giftOwnershipFilter,
                        paymentOrderLockToken: paymentLockToken,
                    },
                    {
                        $set: {
                            paymentOrderLockToken: null,
                            paymentOrderLockExpiresAt: null,
                        },
                    }
                )
            } catch (lockError) {
                console.error(
                    'Payment lock release error:',
                    lockError
                )
            }
        }
    }
}


export const verifyPayment = async (req, res) => {
    let session

    try {
        const paymentUserId = req.userId || null

        const giftOwnershipFilter = req.userId
            ? { userId: req.userId }
            : {
                userId: null,
                customerEmail: { $type: 'string', $ne: '' },
            }

        // Validate Razorpay configuration
        if (
            !process.env.RAZORPAY_KEY_ID ||
            !process.env.RAZORPAY_KEY_SECRET
        ) {
            console.error('Razorpay API credentials are missing')

            return res.status(503).json({
                success: false,
                message: 'Payment service is temporarily unavailable',
            })
        }

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        } = req.body

        // 1. Validate required fields
        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: 'Payment details are required',
            })
        }

        // 2. Find payment belonging to logged-in user
        const payment = await Payment.findOne({
            razorpayOrderId: razorpay_order_id,
            userId: paymentUserId,
        })

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment order not found',
            })
        }

        // 3. Validate signature format
        if (!/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment signature format',
            })
        }

        // 4. Generate expected signature
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex')

        // 5. Compare signatures safely
        const expected = Buffer.from(expectedSignature, 'hex')
        const received = Buffer.from(razorpay_signature, 'hex')

        if (!crypto.timingSafeEqual(expected, received)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment signature',
            })
        }

        // 6. Fetch actual payment from Razorpay
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        })

        const razorpayPayment = await razorpay.payments.fetch(
            razorpay_payment_id
        )

        // 7. Verify actual payment details
        if (
            razorpayPayment.id !== razorpay_payment_id ||
            razorpayPayment.order_id !== razorpay_order_id ||
            razorpayPayment.amount !== payment.amount ||
            razorpayPayment.currency !== payment.currency ||
            razorpayPayment.status !== 'captured'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Payment is not successfully captured',
            })
        }

        // 8. Start MongoDB transaction
        session = await Payment.db.startSession()

        let result

        await session.withTransaction(async () => {
            const currentPayment = await Payment.findOne({
                _id: payment._id,
                userId: paymentUserId,
            }).session(session)

            if (!currentPayment) {
                throw new Error('Payment record not found')
            }

            const gift = await Gift.findOne({
                _id: currentPayment.giftId,
                ...giftOwnershipFilter,
            }).session(session)

            if (!gift) {
                throw new Error('Gift not found')
            }

            // 9. Handle already verified payment
            if (currentPayment.status === 'paid') {
                result = {
                    alreadyPaid: true,
                    giftId: gift._id,
                    shareToken: gift.shareToken,
                    expiresAt: gift.expiresAt,
                }
                return
            }

            // Do not verify a failed payment record
            if (currentPayment.status !== 'created') {
                throw new Error('Payment is not eligible for verification')
            }

            // Get gift expiry duration from platform settings
            const settings = await PlatformSettings.findOne({
                key: 'global',
            })
                .select('giftExpiryDays')
                .session(session)
                .lean()

            const expiryDays = settings?.giftExpiryDays ?? 30

            // 10. Atomically claim the unpaid gift
            const activatedGift = await Gift.findOneAndUpdate(
                {
                    _id: gift._id,
                    ...giftOwnershipFilter,
                    paymentStatus: { $ne: 'paid' },
                },
                {
                    $set: {
                        paymentStatus: 'paid',
                        giftStatus: 'active',
                        expiresAt: new Date(
                            Date.now() + expiryDays * 24 * 60 * 60 * 1000
                        ),
                    },
                },
                {
                    returnDocument: 'after',
                    session,
                }
            )

            // Another payment may already have activated this gift
            if (!activatedGift) {
                throw new Error(
                    'GIFT_ALREADY_PAID_PAYMENT_REQUIRES_RECONCILIATION'
                )
            }

            // 11. Mark this payment as paid
            currentPayment.razorpayPaymentId = razorpay_payment_id
            currentPayment.razorpaySignature = razorpay_signature
            currentPayment.status = 'paid'

            await currentPayment.save({ session })

            result = {
                alreadyPaid: false,
                giftId: activatedGift._id,
                shareToken: activatedGift.shareToken,
                expiresAt: activatedGift.expiresAt,
            }
        })
        console.log('Retrying Meta Purchase for payment:', payment._id)
        await processMetaPurchase(payment._id)

        // 12. Return successful response
        return res.status(200).json({
            success: true,
            message: result.alreadyPaid
                ? 'Payment already verified'
                : 'Payment verified and gift activated successfully',
            giftId: result.giftId,
            shareToken: result.shareToken,
            expiresAt: result.expiresAt,
            metaPurchaseEventId: (
                await Payment.findById(payment._id)
                    .select('metaPurchaseEventId')
                    .lean()
            )?.metaPurchaseEventId || null,
        })

    } catch (error) {
        console.error('Payment Verification Error:', error)

        if (
            error.message ===
            'GIFT_ALREADY_PAID_PAYMENT_REQUIRES_RECONCILIATION'
        ) {
            return res.status(409).json({
                success: false,
                message:
                    'Payment was captured, but this gift is already paid. Please contact support.',
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Payment verification failed',
        })

    } finally {
        if (session) {
            await session.endSession()
        }
    }
}


// Razorpay webhook: verifies events, handles payment states and prevents duplicate gift activation.
export const handleRazorpayWebhook = async (req, res) => {
    let session

    try {
        // 1. Validate raw webhook request
        const signature = req.headers['x-razorpay-signature']
        const eventId = req.headers['x-razorpay-event-id']

        if (
            !signature ||
            !Buffer.isBuffer(req.body) ||
            typeof eventId !== 'string' ||
            !eventId.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid webhook request',
            })
        }

        // 2. Validate webhook secret
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET

        if (!webhookSecret) {
            console.error('RAZORPAY_WEBHOOK_SECRET is missing')

            return res.status(500).json({
                success: false,
                message: 'Webhook configuration error',
            })
        }

        // 3. Verify webhook signature
        if (!/^[a-f0-9]{64}$/i.test(signature)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid webhook signature format',
            })
        }

        const expectedSignature = crypto
            .createHmac('sha256', webhookSecret)
            .update(req.body)
            .digest('hex')

        const expected = Buffer.from(expectedSignature, 'hex')
        const received = Buffer.from(signature, 'hex')

        if (!crypto.timingSafeEqual(expected, received)) {
            return res.status(400).json({
                success: false,
                message: 'Webhook signature verification failed',
            })
        }

        // 4. Parse verified event
        let event

        try {
            event = JSON.parse(req.body.toString())
        } catch {
            return res.status(400).json({
                success: false,
                message: 'Invalid webhook payload',
            })
        }

        const isCaptured = event.event === 'payment.captured'
        const isFailed = event.event === 'payment.failed'

        if (!isCaptured && !isFailed) {
            return res.status(200).json({
                success: true,
                message: 'Event ignored',
            })
        }

        // 5. Validate payment entity
        const razorpayPayment = event.payload?.payment?.entity

        if (
            !razorpayPayment?.id ||
            !razorpayPayment?.order_id ||
            typeof razorpayPayment.amount !== 'number' ||
            !razorpayPayment.currency
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment details',
            })
        }

        if (
            (isCaptured && razorpayPayment.status !== 'captured') ||
            (isFailed && razorpayPayment.status !== 'failed')
        ) {
            return res.status(400).json({
                success: false,
                message: 'Payment status does not match webhook event',
            })
        }

        // 6. Start database transaction
        session = await Payment.db.startSession()

        let result = 'processed'

        await session.withTransaction(async () => {
            const payment = await Payment.findOne({
                razorpayOrderId: razorpayPayment.order_id,
            }).session(session)

            const giftOwnerFilter = payment.userId
                ? { userId: payment.userId }
                : { userId: null }

            if (!payment) {
                throw new Error('Payment record not found')
            }

            // 7. Verify amount and currency
            if (
                payment.amount !== razorpayPayment.amount ||
                payment.currency !== razorpayPayment.currency
            ) {
                throw new Error('Payment amount or currency mismatch')
            }

            // 8. Find corresponding gift
            const gift = await Gift.findOne({
                _id: payment.giftId,
                userId: payment.userId,
            }).session(session)

            if (!gift) {
                throw new Error('Gift not found')
            }

            // 9. Ignore duplicate event
            if (
                (payment.razorpayWebhookEventIds || []).includes(eventId)
            ) {
                result = 'already'
                return
            }

            // 10. Never downgrade an already paid payment
            if (payment.status === 'paid') {
                payment.razorpayWebhookEventIds.addToSet(eventId)

                await payment.save({ session })

                result = 'already'
                return
            }

            // Preserve captured payments that require refund review.
            if (payment.status === 'refund_required') {
                payment.razorpayWebhookEventIds.addToSet(eventId)

                await payment.save({ session })

                result = 'refund_required'
                return
            }

            // 11. Handle captured payment
            if (isCaptured) {
                // If another payment already activated this gift,
                // this captured payment requires refund review.
                if (gift.paymentStatus === 'paid') {
                    payment.razorpayPaymentId = razorpayPayment.id
                    payment.status = 'refund_required'
                    payment.razorpayWebhookEventIds.addToSet(eventId)

                    await payment.save({ session })

                    result = 'refund_required'
                    return
                }

                // Get gift expiry duration
                const settings = await PlatformSettings.findOne({
                    key: 'global',
                })
                    .select('giftExpiryDays')
                    .session(session)
                    .lean()

                const expiryDays = settings?.giftExpiryDays ?? 30

                // Validate expiry configuration
                if (
                    !Number.isInteger(expiryDays) ||
                    expiryDays <= 0
                ) {
                    throw new Error('Invalid gift expiry configuration')
                }

                // Atomically activate unpaid gift
                const activatedGift = await Gift.findOneAndUpdate(
                    {
                        _id: gift._id,
                        ...giftOwnerFilter,
                        paymentStatus: { $ne: 'paid' },
                    },
                    {
                        $set: {
                            paymentStatus: 'paid',
                            giftStatus: 'active',
                            expiresAt: new Date(
                                Date.now() +
                                expiryDays * 24 * 60 * 60 * 1000
                            ),
                        },
                    },
                    {
                        returnDocument: 'after',
                        session,
                    }
                )

                // Handle concurrent successful payment
                if (!activatedGift) {
                    payment.razorpayPaymentId = razorpayPayment.id
                    payment.status = 'refund_required'
                    payment.razorpayWebhookEventIds.addToSet(eventId)

                    await payment.save({ session })

                    result = 'refund_required'
                    return
                }

                payment.razorpayPaymentId = razorpayPayment.id
                payment.status = 'paid'
                payment.razorpayWebhookEventIds.addToSet(eventId)

                await payment.save({ session })

                result = 'captured'
                return
            }

            // 12. Handle failed payment
            payment.razorpayPaymentId = razorpayPayment.id
            payment.status = 'failed'
            payment.razorpayWebhookEventIds.addToSet(eventId)

            await payment.save({ session })

            // Never downgrade an already paid gift
            if (gift.paymentStatus === 'paid') {
                result = 'failed'
                return
            }

            // Check for another active payment attempt
            const anotherPendingPayment = await Payment.exists({
                giftId: payment.giftId,
                _id: { $ne: payment._id },
                status: 'created',
            }).session(session)

            // Update gift only if it is still unpaid
            await Gift.updateOne(
                {
                    _id: gift._id,
                    ...giftOwnerFilter,
                    paymentStatus: { $ne: 'paid' },
                },
                {
                    $set: {
                        paymentStatus: anotherPendingPayment
                            ? 'pending'
                            : 'failed',
                        giftStatus: 'draft',
                        expiresAt: null,
                    },
                },
                { session }
            )

            result = 'failed'
        })

        // Send Meta Purchase only after successful gift activation
        if (result === 'captured') {
            const paidPayment = await Payment.findOne({
                razorpayOrderId: razorpayPayment.order_id,
                status: 'paid',
            }).select('_id').lean()

            if (paidPayment) {
                await processMetaPurchase(paidPayment._id)
            }
        }

        // 13. Return successful response
        if (result === 'already') {
            return res.status(200).json({
                success: true,
                message: 'Duplicate or already processed event ignored',
            })
        }

        if (result === 'refund_required') {
            console.error(
                'URGENT: Captured payment requires refund review',
                {
                    paymentId: razorpayPayment.id,
                    orderId: razorpayPayment.order_id,
                }
            )

            return res.status(200).json({
                success: true,
                message: 'Captured payment marked for refund review',
            })
        }

        if (result === 'failed') {
            return res.status(200).json({
                success: true,
                message: 'Payment failure recorded',
            })
        }


        return res.status(200).json({
            success: true,
            message: 'Webhook processed successfully',
        })

    } catch (error) {
        console.error('Razorpay Webhook Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Webhook processing failed',
        })

    } finally {
        if (session) {
            await session.endSession()
        }
    }
}


// Get logged-in user's payment history
export const getMyOrders = async (req, res) => {
    try {
        const payments = await Payment.find({
            userId: req.userId,
        })
            .select(
                'giftId amount currency status razorpayOrderId razorpayPaymentId createdAt'
            )
            .populate({
                path: 'giftId',
                select: 'templateId recipientName yourName giftStatus paymentStatus shareToken expiresAt previewPath',
            })
            .sort({ createdAt: -1 })
            .lean()

        return res.status(200).json({
            success: true,
            orders: payments,
        })
    } catch (error) {
        console.error('Get My Orders Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch your orders.',
        })
    }
}