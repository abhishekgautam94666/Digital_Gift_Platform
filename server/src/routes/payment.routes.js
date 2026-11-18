import express from 'express'
import {
  createPaymentOrder,
  verifyPayment,
  handleRazorpayWebhook,
} from '../controllers/payment.controller.js'

import isAuth from '../middlewares/isAuth.js'

const router = express.Router()

router.post('/create-order', isAuth, createPaymentOrder)
router.post('/verify', isAuth, verifyPayment)

// Razorpay webhook
router.post('/webhook', handleRazorpayWebhook)

export default router