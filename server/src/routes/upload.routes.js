
import express from 'express'
import upload from '../middlewares/upload.js'
import { uploadPhotos } from '../controllers/upload.controller.js'

const router = express.Router()

router.post('/photos', upload.array('photos', 4), uploadPhotos)

export default router
