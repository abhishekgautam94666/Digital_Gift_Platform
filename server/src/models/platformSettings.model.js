import mongoose from 'mongoose'

const platformSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true,
      immutable: true,
    },

    giftExpiryDays: {
      type: Number,
      default: 30,
      min: 1,
      max: 365,
    },

    maxPhotosPerGift: {
      type: Number,
      default: 4,
      min: 1,
      max: 4,
    },

    currency: {
      type: String,
      default: 'INR',
      enum: ['INR'],
    },

    maintenanceMode: {
      type: Boolean,
      default: false,
    },

    supportEmail: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
  },
  { timestamps: true }
)

const PlatformSettings = mongoose.model(
  'PlatformSettings',
  platformSettingsSchema
)

export default PlatformSettings