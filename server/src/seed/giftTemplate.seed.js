
import dotenv from 'dotenv'
import connectDB from '../config/db.js'
import GiftTemplate from '../models/giftTemplate.model.js'

dotenv.config()

const seedTemplates = async () => {
    try {
        await connectDB()

        const templates = [
            {
                templateId: 'birthday-pink',
                previewPath: '/birthday',
                title: 'Birthday Pink',
                category: 'Birthday',
                description: 'A beautiful personalized birthday surprise.',
                price: 299,
                thumbnail: 'https://placehold.co/600x600?text=Birthday+Pink',
                isActive: true,
                sortOrder: 1,
                occasion: {
                    title: 'Birthday Celebration',
                    description: 'When is their special day?',
                    icon: '🎂',
                    showDate: true,
                },
            },

            {
                templateId: 'birthday-pink-02',
                previewPath: '/birthday-2',
                title: 'Birthday Elegant',
                category: 'Birthday',
                description: 'An elegant and interactive birthday experience.',
                price: 299,
                thumbnail: 'https://placehold.co/600x600?text=Birthday+Elegant',
                isActive: true,
                sortOrder: 2,
                occasion: {
                    title: 'Birthday Celebration',
                    description: 'When is their special day?',
                    icon: '🎂',
                    showDate: true,
                },
            },

            {
                templateId: 'birthday-memory-03',
                previewPath: '/birthday-3',
                title: 'Birthday Memory Book',
                category: 'Birthday',
                description: 'A beautiful interactive scrapbook filled with personalized photos, memories, birthday wishes and surprises.',
                price: 299,
                thumbnail: 'https://placehold.co/600x600?text=Birthday+Memory+Book',
                isActive: true,
                sortOrder: 3,
                occasion: {
                    title: 'Birthday Celebration',
                    description: 'When is their special day?',
                    icon: '🎂',
                    showDate: true,
                },
            },

        ]

        for (const template of templates) {
            const { thumbnail, ...templateData } = template

            await GiftTemplate.updateOne(
                { templateId: template.templateId },
                {
                    $set: templateData,
                    $setOnInsert: {
                        thumbnail,
                    },
                },
                { upsert: true }
            )
        }

        console.log('Gift templates seeded successfully!')
        process.exit(0)
    } catch (error) {
        console.error('Template seeding failed:', error)
        process.exit(1)
    }
}

seedTemplates()
