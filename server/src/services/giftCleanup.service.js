
import crypto from 'crypto'
import Gift from '../models/gift.model.js'
import deleteGiftPhotos from '../utils/cloudinaryCleanup.js'

const LOCK_DURATION = 10 * 60 * 1000
const MAX_RETRY_DELAY = 24 * 60 * 60 * 1000

/**
 * Process expired gifts one by one.
 * Cloudinary photos must be deleted before MongoDB document deletion.
 *
 * photoDeleter is injectable for safe failure testing.
 */
export const cleanupExpiredGifts = async (
    batchSize = 10,
    photoDeleter = deleteGiftPhotos,
    giftId = null
) => {
    if (
        !Number.isInteger(batchSize) ||
        batchSize < 1 ||
        batchSize > 100
    ) {
        throw new Error('Invalid cleanup batch size')
    }

    if (typeof photoDeleter !== 'function') {
        throw new Error('Invalid photo deletion function')
    }

    const summary = {
        processed: 0,
        deleted: 0,
        failed: 0,
    }

    for (let i = 0; i < batchSize; i++) {
        const now = new Date()
        const lockToken = crypto.randomBytes(32).toString('hex')

        // Atomically claim one eligible expired gift
        const gift = await Gift.findOneAndUpdate(
            {
                ...(giftId ? { _id: giftId } : {}),
                paymentStatus: 'paid',
                expiresAt: { $ne: null, $lte: now },
                cleanupStatus: { $in: ['pending', 'retry'] },

                $and: [
                    {
                        $or: [
                            { cleanupNextRetryAt: null },
                            { cleanupNextRetryAt: { $lte: now } },
                        ],
                    },
                    {
                        $or: [
                            { cleanupLockToken: null },
                            { cleanupLockExpiresAt: null },
                            { cleanupLockExpiresAt: { $lte: now } },
                        ],
                    },
                ],
            },
            {
                $set: {
                    cleanupLockToken: lockToken,
                    cleanupLockExpiresAt: new Date(
                        now.getTime() + LOCK_DURATION
                    ),
                },
            },
            {
                returnDocument: 'after',
            }
        )

        if (!gift) break

        summary.processed++

        try {
            // Step 1: Delete all Cloudinary photos
            await photoDeleter(gift.photos)

            // Step 2: Delete MongoDB document only after photo deletion
            const deletion = await Gift.deleteOne({
                _id: gift._id,
                paymentStatus: 'paid',
                expiresAt: { $lte: new Date() },
                cleanupLockToken: lockToken,
            })

            if (deletion.deletedCount !== 1) {
                throw new Error(
                    'Gift document could not be deleted after photo cleanup'
                )
            }

            summary.deleted++

            console.log(
                `Expired gift cleaned successfully: ${gift._id}`
            )
        } catch (error) {
            summary.failed++

            const nextAttempt = (gift.cleanupAttempts || 0) + 1

            // Exponential retry delay: 2, 4, 8, 16... minutes, max 24 hours
            const retryDelay = Math.min(
                2 ** nextAttempt * 60 * 1000,
                MAX_RETRY_DELAY
            )

            try {
                await Gift.updateOne(
                    {
                        _id: gift._id,
                        cleanupLockToken: lockToken,
                    },
                    {
                        $set: {
                            cleanupStatus: 'retry',
                            cleanupNextRetryAt: new Date(
                                Date.now() + retryDelay
                            ),
                            cleanupLastError: String(
                                error.message || error
                            ).slice(0, 1000),
                            cleanupLockToken: null,
                            cleanupLockExpiresAt: null,
                        },
                        $inc: {
                            cleanupAttempts: 1,
                        },
                    }
                )
            } catch (updateError) {
                console.error(
                    'Failed to save gift cleanup retry:',
                    gift._id,
                    updateError
                )
            }

            console.error(
                `Gift cleanup failed: ${gift._id}`,
                error
            )
        }
    }

    console.log('Gift cleanup summary:', summary)

    return summary
}
