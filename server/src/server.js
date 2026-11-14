import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import connectDB from './config/db.js'


import cloudinary from './config/cloudinary.js'
import uploadRoutes from './routes/upload.routes.js'
import giftRoutes from './routes/gift.routes.js'



const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/upload', uploadRoutes)
app.use('/api/gifts', giftRoutes)

await connectDB()
app.get('/', (req, res) => {
    res.send('Digital Gift Platform API is running')
})

app.get('/api/test-cloudinary', async (req, res) => {
    try {
        const result = await cloudinary.api.ping()

        res.status(200).json({
            success: true,
            message: 'Cloudinary connected successfully',
            result,
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Cloudinary connection failed',
            error: error.message,
        })
    }
})

const PORT = process.env.PORT || 8000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})