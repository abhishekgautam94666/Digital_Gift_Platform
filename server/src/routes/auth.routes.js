
import express from 'express'

import {
    sendEmailOtp,
    resendEmailOtp,
    verifyEmailOtp,
    logout,
    getCurrentUser,
} from '../controllers/auth.controller.js'

import isAuth from '../middlewares/isAuth.js'

import {
    sendOtpLimiter,
    resendOtpLimiter,
    verifyOtpLimiter,
} from '../middlewares/authRateLimit.js'

const router = express.Router()

// Send OTP to email (new and existing users)
router.post('/send-otp', sendOtpLimiter, sendEmailOtp)

// Resend OTP
router.post('/resend-otp', resendOtpLimiter, resendEmailOtp)

// Verify OTP and login / create account
router.post('/verify-otp', verifyOtpLimiter, verifyEmailOtp)

// Logout
router.post('/logout', logout)

// Get logged-in user
router.get('/me', isAuth, getCurrentUser)

export default router
