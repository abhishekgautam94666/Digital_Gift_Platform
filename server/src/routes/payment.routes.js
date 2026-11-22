import express from 'express'
import {
  createPaymentOrder,
  verifyPayment,
  getMyOrders,
  handleRazorpayWebhook,
} from '../controllers/payment.controller.js'
import isMaintenanceMode from '../middlewares/isMaintenanceMode.js'

import isAuth from '../middlewares/isAuth.js'

const router = express.Router()

router.post('/create-order', isAuth, isMaintenanceMode, createPaymentOrder)
router.post('/verify', isAuth, verifyPayment)
router.get('/my-orders', isAuth, getMyOrders)


// Razorpay webhook
router.post('/webhook', handleRazorpayWebhook)


export default router