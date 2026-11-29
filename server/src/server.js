
import 'dotenv/config'

import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import mongoose from 'mongoose'

import connectDB from './config/db.js'
import cloudinary from './config/cloudinary.js'

import uploadRoutes from './routes/upload.routes.js'
import giftRoutes from './routes/gift.routes.js'
import giftTemplateRoutes from './routes/giftTemplate.routes.js'
import authRoutes from './routes/auth.routes.js'
import paymentRoutes from './routes/payment.routes.js'
import startGiftCleanupJob from './jobs/giftCleanup.job.js'
import adminRoutes from './routes/admin.routes.js'

const app = express()
// Trust Railway's reverse proxy
app.set('trust proxy', 1)
// Security headers
app.use(helmet())

// CORS configuration
const CLIENT_URL = process.env.CLIENT_URL

if (!CLIENT_URL) {
  throw new Error('CLIENT_URL is missing in environment variables')
}

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
)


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

// Admin API routes
app.use('/api/admin', adminRoutes)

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

// Global error handler - must be after all routes and 404 handler
app.use((err, req, res, next) => {
  console.error('Global API Error:', {
    message: err.message,
    path: req.originalUrl,
    method: req.method,
  })

  // Multer errors
  if (err.name === 'MulterError') {
    const multerMessages = {
      LIMIT_FILE_SIZE: 'Each photo must be smaller than 3 MB.',
      LIMIT_FILE_COUNT: 'You can upload a maximum of 4 photos.',
      LIMIT_UNEXPECTED_FILE:
        'Unexpected file field or too many photos. Use the photos field and upload a maximum of 4 photos.',
    }

    return res.status(400).json({
      success: false,
      message: multerMessages[err.code] || 'Photo upload error.',
    })
  }

  // Invalid JSON request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body.',
    })
  }

  // Request body too large
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Request body is too large.',
    })
  }

  // Invalid image MIME type from Multer fileFilter
  if (
    err.message ===
    'Only JPG, PNG and WebP images are allowed'
  ) {
    return res.status(400).json({
      success: false,
      message: err.message,
    })
  }

  const statusCode =
    Number.isInteger(err.statusCode) &&
      err.statusCode >= 400 &&
      err.statusCode < 500
      ? err.statusCode
      : Number.isInteger(err.status) &&
        err.status >= 400 &&
        err.status < 500
        ? err.status
        : 500

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? 'Internal server error. Please try again later.'
        : err.message || 'Request failed.',
  })
})

// Graceful shutdown configuration
let server
let cleanupTask
let isShuttingDown = false

const shutdown = async (signal) => {
  if (isShuttingDown) return

  isShuttingDown = true

  console.log(`${signal} received. Starting graceful shutdown...`)

  // Force shutdown if graceful shutdown takes too long
  const forceExitTimer = setTimeout(() => {
    console.error('Graceful shutdown timed out.')
    process.exit(1)
  }, 10000)

  forceExitTimer.unref()

  try {
    // Stop future cleanup job executions
    cleanupTask?.stop()

    console.log('Gift cleanup scheduler stopped.')

    // Stop accepting new HTTP requests
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error)
          } else {
            resolve()
          }
        })
      })
    }

    // Close MongoDB connection
    await mongoose.disconnect()

    console.log('MongoDB disconnected successfully.')
    console.log('Server shutdown completed.')

    clearTimeout(forceExitTimer)
    process.exit(0)
  } catch (error) {
    console.error('Graceful Shutdown Error:', error.message)

    clearTimeout(forceExitTimer)
    process.exit(1)
  }
}

// Handle termination signals
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB()

    // Start scheduled gift cleanup job and retain its task reference
    cleanupTask = startGiftCleanupJob()

    const PORT = process.env.PORT || 8000

    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
