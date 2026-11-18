
import mongoose from 'mongoose'

const giftTemplateSchema = new mongoose.Schema(
    {
        templateId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        previewPath: {
            type: String,
            required: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
            trim: true,
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        thumbnail: {
            type: String,
            required: true,
        },

        occasion: {
            title: {
                type: String,
                trim: true,
            },
            description: {
                type: String,
                trim: true,
            },
            icon: {
                type: String,
                default: '🎁',
            },
            showDate: {
                type: Boolean,
                default: true,
            },
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        sortOrder: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
)

const GiftTemplate = mongoose.model(
    'GiftTemplate',
    giftTemplateSchema
)

export default GiftTemplate
