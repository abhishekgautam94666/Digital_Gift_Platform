
// import mongoose from 'mongoose'

// const connectDB = async () => {
//     try {
//         const connection = await mongoose.connect(process.env.MONGO_URI)

//         console.log(`MongoDB Connected: ${connection.connection.host}`)
//     } catch (error) {
//         console.error('MongoDB Connection Failed:', error.message)
//         process.exit(1)
//     }
// }

// export default connectDB

import mongoose from 'mongoose'

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGO_URI

        // Check MongoDB URI
        if (!mongoURI) {
            throw new Error('MONGO_URI is missing in environment variables.')
        }

        // Connect to MongoDB
        const connection = await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS:  60000,
            maxPoolSize: 20,
            minPoolSize: 2,
        })

        console.log(
            `MongoDB Connected: ${connection.connection.host}`
        )

        // Monitor database connection errors
        mongoose.connection.on('error', (error) => {
            console.error('MongoDB Runtime Error:', error.message)
        })

        mongoose.connection.on('disconnected', () => {
            console.error('MongoDB Disconnected')
        })

        mongoose.connection.on('reconnected', () => {
            console.log('MongoDB Reconnected')
        })

    } catch (error) {
        console.error('MongoDB Connection Failed:', error.message)
        process.exit(1)
    }
}

export default connectDB