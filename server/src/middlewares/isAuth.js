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

        const token = req.cookies?.token

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Please login first',
            })
        }

        const decoded = jwt.verify(token, jwtSecret)

        if (
            typeof decoded.userId !== 'string' ||
            !mongoose.isValidObjectId(decoded.userId)
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token',
            })
        }

        const user = await User.findById(decoded.userId).select('role tokenVersion')

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User no longer exists',
            })
        }


        if (
            !Number.isInteger(decoded.tokenVersion) ||
            decoded.tokenVersion < 0
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token',
            })
        }

        // Check whether this token is still valid
        if (decoded.tokenVersion !== user.tokenVersion) {
            return res.status(401).json({
                success: false,
                message: 'Session expired. Please login again.',
            })
        }

        req.userId = user._id.toString()
        req.userRole = user.role

        next()
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token. Please login again.',
        })
    }
}

export default isAuth