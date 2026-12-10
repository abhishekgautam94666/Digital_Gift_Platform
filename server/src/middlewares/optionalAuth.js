
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import User from '../models/user.model.js'

const optionalAuth = async (req, res, next) => {
    try {
        req.userId = null
        req.userEmail = null
        req.userRole = null

        const token = req.cookies?.token

        // Guest user: continue without authentication
        if (!token) {
            return next()
        }

        const jwtSecret = process.env.JWT_SECRET

        if (!jwtSecret) {
            console.error('JWT_SECRET is missing')
            return res.status(500).json({
                success: false,
                message: 'Server configuration error',
            })
        }

        let decoded

        try {
            decoded = jwt.verify(token, jwtSecret, {
                algorithms: ['HS256'],
            })
        } catch {
            // Invalid or expired token: continue as guest
            return next()
        }

        if (
            !decoded ||
            typeof decoded.userId !== 'string' ||
            !mongoose.isValidObjectId(decoded.userId) ||
            !Number.isSafeInteger(decoded.tokenVersion) ||
            decoded.tokenVersion < 0
        ) {
            return next()
        }

        const user = await User.findById(decoded.userId).select(
            'email role tokenVersion'
        )

        if (
            !user ||
            (user.tokenVersion ?? 0) !== decoded.tokenVersion
        ) {
            return next()
        }

        req.userId = user._id.toString()
        req.userEmail = user.email
        req.userRole = user.role

        return next()
    } catch (error) {
        console.error('Optional Authentication Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Authentication service temporarily unavailable.',
        })
    }
}

export default optionalAuth
