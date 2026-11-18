
import express from 'express'
import { getAllGiftTemplates, getGiftTemplateById } from '../controllers/giftTemplate.controller.js'

const router = express.Router()

router.get('/', getAllGiftTemplates)
router.get('/:templateId', getGiftTemplateById)

export default router
