
import mongoose from 'mongoose'

const sorryOptionSchema = new mongoose.Schema(
  {
    emoji: {
      type: String,
      trim: true,
      maxlength: 10,
      default: '❤️',
    },
    name: {
      type: String,
      trim: true,
      maxlength: 50,
      default: 'Surprise',
    },
    message: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
  },
  { _id: false }
)

const customDataSchema = new mongoose.Schema(
  {
    th: {
      type: Number,
      min: 0,
      max: 2,
      default: 0,
    },
    msgs: {
      type: [{ type: String, trim: true, maxlength: 200 }],
      default: [],
      validate: {
        validator: (value) => value.length <= 10,
        message: 'Maximum 10 sorry messages allowed',
      },
    },
    mis: {
      type: [{ type: String, trim: true, maxlength: 200 }],
      default: [],
      validate: {
        validator: (value) => value.length <= 4,
        message: 'Maximum 4 mistakes allowed',
      },
    },
    pro: {
      type: [{ type: String, trim: true, maxlength: 200 }],
      default: [],
      validate: {
        validator: (value) => value.length <= 6,
        message: 'Maximum 6 promises allowed',
      },
    },
    opt: {
      type: [sorryOptionSchema],
      default: [],
      validate: {
        validator: (value) => value.length <= 3,
        message: 'Maximum 3 options allowed',
      },
    },
    q: {
      type: String,
      trim: true,
      maxlength: 150,
      default: 'Maaf kar do na?',
    },
    ty: {
      type: String,
      trim: true,
      maxlength: 500,
      default: 'Ab kabhi nahi rulaunga. Promise.',
    },
  },
  { _id: false }
)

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
      required: function () {
        return this.templateId !== 'sorry'
      },
      trim: true,
      default: '',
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

    // Sorry template customization data
    customData: {
      type: customDataSchema,
      default: undefined,
    },

    templateId: {
      type: String,
      required: true,
      default: 'birthday',
    },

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

// Index for expired gift cleanup
giftSchema.index({
  expiresAt: 1,
  cleanupStatus: 1,
})

const Gift = mongoose.model('Gift', giftSchema)

export default Gift
