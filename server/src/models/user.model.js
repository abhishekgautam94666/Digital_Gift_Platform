
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email'],
        },

        isEmailVerified: {
            type: Boolean,
            default: false,
        },

        // Email OTP fields
        emailOtp: {
            type: String,
            select: false,
        },

        emailOtpExpires: {
            type: Date,
            select: false,
        },

        emailOtpAttempts: {
            type: Number,
            default: 0,
            select: false,
        },

        emailOtpLastSentAt: {
            type: Date,
            select: false,
        },

        emailOtpBlockedUntil: {
            type: Date,
            select: false,
        },

        // Authentication version
        tokenVersion: {
            type: Number,
            default: 0,
        },

        // User permissions
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
    },
    {
        timestamps: true,
    }
)

const User = mongoose.model('User', userSchema)

export default User
