
import mongoose from 'mongoose'

const giftSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    yourName: {
      type: String,
      required: true,
      trim: true,
    },

    recipientName: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    birthdayDate: {
      type: Date,
      required: false,
    },

    photos: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          required: true,
        },
        caption: {
          type: String,
          trim: true,
          maxlength: 180,
          default: '',
        },
      },
    ],

    // Selected gift template
    templateId: {
      type: String,
      required: true,
      default: 'birthday',
    },

    // Unique public gift link token
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
    },

    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },

    giftStatus: {
      type: String,
      enum: ['draft', 'active', 'expired'],
      default: 'draft',
    },

    // Gift expiry date (30 days after successful payment)
    expiresAt: {
      type: Date,
      default: null,
    },

    // Payment order creation lock
    paymentOrderLockToken: {
      type: String,
      default: null,
      select: false,
    },

    paymentOrderLockExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },

    // Automatic cleanup tracking
    cleanupStatus: {
      type: String,
      enum: ['pending', 'retry', 'completed'],
      default: 'pending',
    },

    cleanupAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    cleanupNextRetryAt: {
      type: Date,
      default: null,
    },

    cleanupLastError: {
      type: String,
      default: null,
    },

    cleanupCompletedAt: {
      type: Date,
      default: null,
    },

    // Prevent multiple cleanup workers processing the same gift
    cleanupLockToken: {
      type: String,
      default: null,
      select: false,
    },

    cleanupLockExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
  }
)

// Helps find expired gifts for automatic cleanup
giftSchema.index({
  expiresAt: 1,
  cleanupStatus: 1,
})

const Gift = mongoose.model('Gift', giftSchema)

export default Gift
