
import mongoose from 'mongoose'

// Shared wheel option schema for Sorry Please and Sorry Garden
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

// Customization schema for Sorry Please and Sorry Garden
const customDataSchema = new mongoose.Schema(
  {
    // Shared theme selection
    th: {
      type: Number,
      min: 0,
      max: 6,
      default: 0,
    },

    // Sorry Garden: gender selection (0 = boy, 1 = girl)
    g: {
      type: Number,
      min: 0,
      max: 1,
      default: 0,
    },

    // Sorry Garden: recipient and sender names
    name: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Jaan',
    },

    me: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Tumhara apna',
    },

    // Sorry Please customization
    msgs: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 200,
        },
      ],
      default: [],
      validate: {
        validator: (value) => value.length <= 10,
        message: 'Maximum 10 sorry messages allowed',
      },
    },

    // Shared mistakes
    mis: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 200,
        },
      ],
      default: [],
      validate: {
        validator: (value) => value.length <= 4,
        message: 'Maximum 4 mistakes allowed',
      },
    },

    // Shared promises
    pro: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 200,
        },
      ],
      default: [],
      validate: {
        validator: (value) => value.length <= 6,
        message: 'Maximum 5 promises allowed',
      },
    },

    // Wheel options: maximum 6 for Sorry Garden
    opt: {
      type: [sorryOptionSchema],
      default: [],
      validate: {
        validator: (value) => value.length <= 6,
        message: 'Maximum 6 wheel options allowed',
      },
    },

    // Sorry Garden: flower bloom message
    bm: {
      type: String,
      trim: true,
      maxlength: 200,
      default:
        'Phool khil gaya! Meri maafi bhi aise hi khilti rahe',
    },

    // Sorry Garden: balloon phrase
    ph: {
      type: String,
      trim: true,
      maxlength: 14,
      default: 'MAAF KAR DO',
    },

    // Final forgiveness question
    q: {
      type: String,
      trim: true,
      maxlength: 150,
      default: 'Maaf kar do na?',
    },

    // Thank-you message
    ty: {
      type: String,
      trim: true,
      maxlength: 500,
      default: 'Ab kabhi nahi rulaunga. Promise.',
    },
    // Miss You template customization
    recipientName: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    senderName: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    letter: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    distanceKm: {
      type: Number,
      min: 1,
      max: 50000,
      default: 1,
    },

    memories: {
      type: [{
        type: String,
        trim: true,
        maxlength: 200,
      }],
      default: [],
      validate: {
        validator: (value) => value.length <= 5,
        message: 'Maximum 5 memories allowed',
      },
    },

    reasons: {
      type: [{
        type: String,
        trim: true,
        maxlength: 200,
      }],
      default: [],
      validate: {
        validator: (value) => value.length <= 6,
        message: 'Maximum 6 reasons allowed',
      },
    },

    voiceMessage: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },

    meetDate: {
      type: String,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    finalLine: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },

    theme: {
      type: String,
      enum: [
        'laal-ishq',
        'laal-gulaab',
        'blush-pastel',
        'gulabi-aurora',
      ],
      default: 'laal-ishq',
    },
    // Ek Sawaal Proposal template customization

    // Memories shown in the story screen
    mem: {
      type: [{
        type: String,
        trim: true,
        maxlength: 200,
      }],
      default: [],
      validate: {
        validator: (value) => value.length <= 6,
        message: 'Maximum 6 memories allowed',
      },
    },

    // Secret message revealed by scratching
    sec: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },

    // Reasons shown with the rose
    rsn: {
      type: [{
        type: String,
        trim: true,
        maxlength: 200,
      }],
      default: [],
      validate: {
        validator: (value) => value.length <= 5,
        message: 'Maximum 5 reasons allowed',
      },
    },

    // Lock screen code
    code: {
      type: String,
      trim: true,
      match: /^\d{1,4}$/,
      default: '143',
    },

    // Hint for the lock code
    hint: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },

    // Promises shown in the diya screen
    prom: {
      type: [{
        type: String,
        trim: true,
        maxlength: 200,
      }],
      default: [],
      validate: {
        validator: (value) => value.length <= 5,
        message: 'Maximum 5 promises allowed',
      },
    },

    // Final proposal message
    fin: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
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
      maxlength: 100,
    },

    recipientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    message: {
      type: String,
      required: function () {
        return !['sorry', 'sorry-garden', 'miss-you', 'proposal'].includes(
          this.templateId
        )
      },
      trim: true,
      default: '',
      maxlength: 2000,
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

    // Customization data for Sorry templates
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
