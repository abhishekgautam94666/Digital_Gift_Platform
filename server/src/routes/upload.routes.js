
import express from 'express'
import upload from '../middlewares/upload.js'
import { uploadPhotos } from '../controllers/upload.controller.js'
import isMaintenanceMode from '../middlewares/isMaintenanceMode.js'
import validateImageSignature from '../middlewares/validateImageSignature.js'
import { uploadPhotosLimiter } from '../middlewares/authRateLimit.js'

const router = express.Router()

router.post(
  '/photos',
  isMaintenanceMode,
  uploadPhotosLimiter,
  upload.array('photos',14),
  validateImageSignature,
  uploadPhotos
)

export default router
