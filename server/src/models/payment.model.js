
import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },

        giftId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Gift',
            required: true,
        },

        razorpayOrderId: {
            type: String,
            required: true,
            unique: true,
        },

        razorpayPaymentId: {
            type: String,
            default: null,
        },

        amount: {
            type: Number,
            required: true,
        },

        currency: {
            type: String,
            default: 'INR',
        },

        status: {
            type: String,
            enum: ['created', 'paid', 'failed', 'refund_required'],
            default: 'created',
        },

        razorpaySignature: {
            type: String,
            default: null,
        },

        razorpayWebhookEventIds: {
            type: [String],
            default: [],
        },

    },
    { timestamps: true }
)

paymentSchema.index(
    { giftId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: 'created',
        },
    }
)

const Payment = mongoose.model('Payment', paymentSchema)

export default Payment
