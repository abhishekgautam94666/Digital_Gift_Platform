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

// Panda Miss You: separate schema to avoid conflicts with existing templates
const pandaMissYouSchema = new mongoose.Schema(
  {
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

    theme: {
      primary: { type: String, trim: true, maxlength: 20 },
      secondary: { type: String, trim: true, maxlength: 20 },
      text: { type: String, trim: true, maxlength: 20 },
      bg: { type: String, trim: true, maxlength: 20 },
    },

    images: {
      sadCry: { type: String, trim: true, maxlength: 500 },
      rainCry: { type: String, trim: true, maxlength: 500 },
      hugBear: { type: String, trim: true, maxlength: 500 },
      rideBear: { type: String, trim: true, maxlength: 500 },
      chuKiss: { type: String, trim: true, maxlength: 500 },
      smile: { type: String, trim: true, maxlength: 500 },
      heart: { type: String, trim: true, maxlength: 500 },
      hugWhite: { type: String, trim: true, maxlength: 500 },
      cheekKiss: { type: String, trim: true, maxlength: 500 },
      kissPurple: { type: String, trim: true, maxlength: 500 },
      envelope: { type: String, trim: true, maxlength: 500 },
      moon: { type: String, trim: true, maxlength: 500 },
      stickSad: { type: String, trim: true, maxlength: 500 },
      sleeping: { type: String, trim: true, maxlength: 500 },
      meditate: { type: String, trim: true, maxlength: 500 },
    },

    intro: {
      subtitle: { type: String, trim: true, maxlength: 300 },
      buttonText: { type: String, trim: true, maxlength: 100 },
    },

    rain: {
      title: { type: String, trim: true, maxlength: 200 },
      subtitle: { type: String, trim: true, maxlength: 300 },
      hint: { type: String, trim: true, maxlength: 200 },
    },

    tears: {
      title: { type: String, trim: true, maxlength: 200 },
      hint: { type: String, trim: true, maxlength: 200 },
      doneText: { type: String, trim: true, maxlength: 300 },
    },

    memories: {
      title: { type: String, trim: true, maxlength: 200 },
      hint: { type: String, trim: true, maxlength: 200 },

      items: {
        type: [
          {
            image: {
              type: String,
              trim: true,
              maxlength: 50,
            },
            caption: {
              type: String,
              trim: true,
              maxlength: 300,
            },
          },
        ],
        default: [],
        validate: {
          validator: (value) => value.length <= 5,
          message: 'Maximum 5 Panda memories allowed',
        },
      },
    },

    meter: {
      title: { type: String, trim: true, maxlength: 200 },
      hint: { type: String, trim: true, maxlength: 200 },
      holdText: { type: String, trim: true, maxlength: 100 },
      doneText: { type: String, trim: true, maxlength: 300 },
    },

    letter: {
      hint: { type: String, trim: true, maxlength: 200 },
      body: { type: String, trim: true, maxlength: 2000 },
    },

    night: {
      title: { type: String, trim: true, maxlength: 300 },
      hint: { type: String, trim: true, maxlength: 200 },
      wishText: { type: String, trim: true, maxlength: 300 },
    },

    final: {
      title: { type: String, trim: true, maxlength: 200 },
      message: { type: String, trim: true, maxlength: 500 },
      buttonText: { type: String, trim: true, maxlength: 100 },
      afterText: { type: String, trim: true, maxlength: 300 },
    },
  },
  { _id: false }
)

// Love Letter: only customer-editable fields
const loveLetterSchema = new mongoose.Schema(
  {
    boyName: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    girlName: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    memories: {
      items: {
        type: [{ type: String, trim: true, maxlength: 300 }],
        default: [],
        validate: {
          validator: (value) => value.length <= 3,
          message: 'Maximum 3 memories allowed',
        },
      },
    },
    reasons: {
      items: {
        type: [{ type: String, trim: true, maxlength: 300 }],
        default: [],
        validate: {
          validator: (value) => value.length <= 6,
          message: 'Maximum 6 reasons allowed',
        },
      },
    },
    photo: {
      url: {
        type: String,
        trim: true,
        maxlength: 1000,
      },
      publicId: {
        type: String,
        trim: true,
        maxlength: 255,
      },
      caption: {
        type: String,
        trim: true,
        maxlength: 300,
      },
    },
    letter: {
      paragraphs: {
        type: [{ type: String, trim: true, maxlength: 1000 }],
        default: [],
      },
      signature: {
        type: String,
        trim: true,
        maxlength: 100,
      },
    },
    question: {
      answer: {
        type: String,
        trim: true,
        maxlength: 500,
      },
    },
  },
  { _id: false }
)


// Birthday Surprise: customer customization schema
const birthdaySurpriseSchema = new mongoose.Schema(
  {
    pin: {
      type: String,
      trim: true,
      match: /^\d{4}$/,
    },

    // Supports uploaded photo URLs or { url, publicId } objects
    photos: {
      type: mongoose.Schema.Types.Mixed,
      default: undefined,
    },

    // Supports both string and array-based text fields
    text: {
      type: mongoose.Schema.Types.Mixed,
      default: undefined,
    },
  },
  { _id: false }
)

// Birthday Special: customer customization schema
const birthdaySpecialSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    from: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    letter: {
      type: String,
      trim: true,
      maxlength: 3000,
    },

    wishes: {
      type: [String],
      default: undefined,
      validate: {
        validator: (value) => value.length <= 6,
        message: 'Maximum 6 birthday wishes allowed',
      },
    },

    // Supports photo URLs or { url, publicId } objects
    photos: {
      type: mongoose.Schema.Types.Mixed,
      default: undefined,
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
    // Panda Miss You template customization
    pandaMissYou: {
      type: pandaMissYouSchema,
      default: undefined,
    },

    loveLetter: {
      type: loveLetterSchema,
      default: undefined,
    },
    birthdaySurprise: {
      type: birthdaySurpriseSchema,
      default: undefined,
    },
    birthdaySpecial: {
      type: birthdaySpecialSchema,
      default: undefined,
    },
  },
  { _id: false }
)

const giftSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: null,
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
        return !['sorry', 'sorry-garden', 'miss-you', 'proposal', 'panda-miss-you', 'love-letter', 'birthday-surprise', 'birthday-special'].includes(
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
