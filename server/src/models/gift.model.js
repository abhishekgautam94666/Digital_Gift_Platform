
import mongoose from 'mongoose'

const giftSchema = new mongoose.Schema(
  {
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
      required: true,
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
      },
    ],

    // Which gift template the customer selected
    templateId: {
      type: String,
      required: true,
      default: 'birthday',
    },

    // Unique token for the public gift link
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
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

const Gift = mongoose.model('Gift', giftSchema)

export default Gift
