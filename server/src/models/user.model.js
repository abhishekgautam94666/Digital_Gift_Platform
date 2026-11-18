import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            maxlength: 72,
            select: false,
        },

        isEmailVerified: {
            type: Boolean,
            default: false,
        },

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


        // Password Reset OTP Fields
        resetPasswordOtp: {
            type: String,
            select: false,
        },

        resetPasswordOtpExpires: {
            type: Date,
            select: false,
        },

        resetPasswordOtpAttempts: {
            type: Number,
            default: 0,
            select: false,
        },

        resetPasswordOtpLastSentAt: {
            type: Date,
            select: false,
        },

        resetPasswordOtpBlockedUntil: {
            type: Date,
            select: false,
        },

        resetPasswordTokenHash: {
            type: String,
            select: false,
        },

        resetPasswordTokenExpires: {
            type: Date,
            select: false,
        },
        tokenVersion: {
            type: Number,
            default: 0,
        },

        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
    },
    { timestamps: true }
)

const User = mongoose.model('User', userSchema)

export default User