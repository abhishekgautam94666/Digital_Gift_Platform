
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
        ]

        for (const template of templates) {
            await GiftTemplate.updateOne(
                { templateId: template.templateId },
                { $set: template },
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
