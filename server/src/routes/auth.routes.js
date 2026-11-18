
import express from 'express'

import {
    sendEmailOtp,
    resendEmailOtp,
    verifyEmailOtp,
    login,
    logout,
    getCurrentUser,
    forgotPassword,
    verifyResetPasswordOtp,
    resetPassword,
    resendResetPasswordOtp,
} from '../controllers/auth.controller.js'

import isAuth from '../middlewares/isAuth.js'

import {
    sendOtpLimiter,
    resendOtpLimiter,
    verifyOtpLimiter,
    loginLimiter,
    forgotPasswordLimiter,
    verifyResetOtpLimiter,
    resetPasswordLimiter,
    resendResetPasswordOtpLimiter,
} from '../middlewares/authRateLimit.js'

const router = express.Router()

// Registration and email verification
router.post('/register', sendOtpLimiter, sendEmailOtp)
router.post('/resend-otp', resendOtpLimiter, resendEmailOtp)
router.post('/verify-email', verifyOtpLimiter, verifyEmailOtp)

// Login and logout
router.post('/login', loginLimiter, login)
router.post('/logout', logout)

// Logged-in user
router.get('/me', isAuth, getCurrentUser)

// Forgot Password
router.post('/forgot-password', forgotPasswordLimiter, forgotPassword)

// Verify Reset OTP
router.post(
    '/verify-reset-password-otp',
    verifyResetOtpLimiter,
    verifyResetPasswordOtp
)

// Reset Password
router.post('/reset-password', resetPasswordLimiter, resetPassword)

router.post(
    '/resend-reset-password-otp',
    resendResetPasswordOtpLimiter,
    resendResetPasswordOtp
)

export default router
