
import cron from 'node-cron'
import { cleanupExpiredGifts } from '../services/giftCleanup.service.js'

const startGiftCleanupJob = () => {
    // Every day at 2:00 AM and 2:00 PM (India time)
    cron.schedule(
        '0 2 * * *',
        async () => {
            console.log('Gift cleanup job started:', new Date().toISOString())

            try {
                const result = await cleanupExpiredGifts(10)

                console.log('Gift cleanup job completed:', result)
            } catch (error) {
                console.error('Gift cleanup job failed:', error)
            }
        },
        {
            timezone: 'Asia/Kolkata',
            noOverlap: true,
        }
    )

    console.log('Gift cleanup scheduler registered (daily at 2 AM IST)')
}

export default startGiftCleanupJob
