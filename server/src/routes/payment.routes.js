import express from 'express'
import {
  createPaymentOrder,
  verifyPayment,
  getMyOrders,
  handleRazorpayWebhook,
} from '../controllers/payment.controller.js'
import isMaintenanceMode from '../middlewares/isMaintenanceMode.js'

import isAuth from '../middlewares/isAuth.js'
import optionalAuth from '../middlewares/optionalAuth.js'

const router = express.Router()

router.post('/create-order', optionalAuth, isMaintenanceMode, createPaymentOrder)
router.post('/verify', optionalAuth, verifyPayment)
router.get('/my-orders', isAuth, getMyOrders)


// Razorpay webhook
router.post('/webhook', handleRazorpayWebhook)


export default router