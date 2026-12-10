
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import User from '../models/user.model.js'

const isAuth = async (req, res, next) => {
    try {
        const jwtSecret = process.env.JWT_SECRET

        if (!jwtSecret) {
            console.error('JWT_SECRET is missing')

            return res.status(500).json({
                success: false,
                message: 'Server configuration error',
            })
        }

        // Get token from HttpOnly cookie
        const token = req.cookies?.token

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Please login first.',
            })
        }

        // Verify JWT
        let decoded

        try {
            decoded = jwt.verify(token, jwtSecret, {
                algorithms: ['HS256'],
            })
        } catch (error) {
            if (
                error instanceof jwt.TokenExpiredError ||
                error instanceof jwt.JsonWebTokenError ||
                error instanceof jwt.NotBeforeError
            ) {
                return res.status(401).json({
                    success: false,
                    message: 'Session expired or invalid. Please login again.',
                })
            }

            throw error
        }

        // Validate JWT payload
        if (
            !decoded ||
            typeof decoded !== 'object' ||
            typeof decoded.userId !== 'string' ||
            !mongoose.isValidObjectId(decoded.userId) ||
            !Number.isSafeInteger(decoded.tokenVersion) ||
            decoded.tokenVersion < 0
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token.',
            })
        }

        // Find user and get authentication fields
        const user = await User.findById(decoded.userId).select(
            'role tokenVersion'
        )

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User no longer exists.',
            })
        }

        // Check token version
        if ((user.tokenVersion ?? 0) !== decoded.tokenVersion) {
            return res.status(401).json({
                success: false,
                message: 'Session expired. Please login again.',
            })
        }

        // Attach authenticated user information
        req.userId = user._id.toString()
        req.userRole = user.role

        return next()
    } catch (error) {
        console.error('Authentication Middleware Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Authentication service temporarily unavailable.',
        })
    }
}

export default isAuth
