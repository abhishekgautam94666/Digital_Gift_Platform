
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Gift from './models/gift.model.js'
import cloudinary from './config/cloudinary.js'
import deleteGiftPhotos from './utils/cloudinaryCleanup.js'
import { cleanupExpiredGifts } from './services/giftCleanup.service.js'

dotenv.config()

const TEST_GIFT_ID = '6afeb29451f16846f6472e01'

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)

        const gift = await Gift.findById(TEST_GIFT_ID)

        if (!gift) {
            throw new Error('Test Gift not found')
        }

        if (gift.paymentStatus !== 'paid' || gift.photos.length !== 2) {
            throw new Error('Expected a paid Gift with exactly 2 photos')
        }

        console.log('Target Gift:', gift._id)
        console.log('Photos:', gift.photos.map(photo => photo.publicId))

        // Make only this confirmed test Gift eligible for cleanup
        await Gift.updateOne(
            { _id: TEST_GIFT_ID },
            {
                $set: {
                    expiresAt: new Date(Date.now() - 60 * 1000),
                    cleanupStatus: 'pending',
                    cleanupAttempts: 0,
                    cleanupNextRetryAt: null,
                    cleanupLockToken: null,
                    cleanupLockExpiresAt: null,
                },
            }
        )

        // First attempt: actually delete photo 1, then simulate failure
        const failAfterFirstPhoto = async (photos) => {
            if (photos.length !== 2) {
                throw new Error('Expected exactly 2 photos')
            }

            const result = await cloudinary.uploader.destroy(
                photos[0].publicId,
                {
                    resource_type: 'image',
                    invalidate: true,
                }
            )

            if (!result || !['ok', 'not found'].includes(result.result)) {
                throw new Error('First photo deletion failed')
            }

            console.log('First photo deletion result:', result.result)

            throw new Error('Simulated failure after first photo deletion')
        }

        const firstResult = await cleanupExpiredGifts(
            1,
            failAfterFirstPhoto,
            TEST_GIFT_ID
        )

        console.log('First attempt:', firstResult)

        const retryGift = await Gift.findById(TEST_GIFT_ID)

        if (
            firstResult.failed !== 1 ||
            retryGift?.cleanupStatus !== 'retry'
        ) {
            throw new Error('First failure/retry state test failed')
        }

        // Allow immediate retry instead of waiting 2 minutes
        await Gift.updateOne(
            { _id: TEST_GIFT_ID },
            { $set: { cleanupNextRetryAt: new Date(0) } }
        )

        // Second attempt: not-found for photo 1 is accepted;
        // photo 2 is deleted by the real cleanup utility.
        const secondResult = await cleanupExpiredGifts(
            1,
            deleteGiftPhotos,
            TEST_GIFT_ID
        )

        console.log('Second attempt:', secondResult)

        const remainingGift = await Gift.findById(TEST_GIFT_ID)

        if (secondResult.deleted !== 1 || remainingGift) {
            throw new Error('Actual Cloudinary retry test failed')
        }

        console.log('ACTUAL CLOUDINARY PARTIAL DELETION TEST PASSED')
    } catch (error) {
        console.error('Test error:', error)
    } finally {
        await mongoose.disconnect()
        console.log('MongoDB connection closed')
    }
}

runTest()
