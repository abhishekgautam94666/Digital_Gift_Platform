
import 'dotenv/config'

import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'

import connectDB from './config/db.js'
import cloudinary from './config/cloudinary.js'

import uploadRoutes from './routes/upload.routes.js'
import giftRoutes from './routes/gift.routes.js'
import giftTemplateRoutes from './routes/giftTemplate.routes.js'
import authRoutes from './routes/auth.routes.js'
import paymentRoutes from './routes/payment.routes.js'
import startGiftCleanupJob from './jobs/giftCleanup.job.js'

const app = express()

// Security headers
app.use(helmet())

// CORS configuration
const CLIENT_URL = process.env.CLIENT_URL

if (!CLIENT_URL) {
    throw new Error('CLIENT_URL is missing in environment variables')
}

app.use(cors({
    origin: CLIENT_URL,
    credentials: true,
}))

// Razorpay webhook - raw body required for signature verification
app.use(
    '/api/payments/webhook',
    express.raw({ type: 'application/json' })
)

// Body and cookie parsing
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())


// API routes
app.use('/api/auth', authRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/gifts', giftRoutes)
app.use('/api/templates', giftTemplateRoutes)
app.use('/api/payments', paymentRoutes)

// Health check
app.get('/', (req, res) => {
    res.status(200).send('Digital Gift Platform API is running')
})

// Cloudinary connection test
app.get('/api/test-cloudinary', async (req, res) => {
    try {
        const result = await cloudinary.api.ping()

        res.status(200).json({
            success: true,
            message: 'Cloudinary connected successfully',
            result,
        })
    } catch (error) {
        console.error('Cloudinary Error:', error.message)

        res.status(500).json({
            success: false,
            message: 'Cloudinary connection failed',
        })
    }
})

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API route not found',
    })
})

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB()
        startGiftCleanupJob()

        const PORT = process.env.PORT || 8000

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    } catch (error) {
        console.error('Server startup failed:', error.message)
        process.exit(1)
    }
}

startServer()
