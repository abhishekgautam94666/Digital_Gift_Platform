
import express from 'express'
import { createGift, getGiftByToken, activateGift } from '../controllers/gift.controller.js'

const router = express.Router()

router.post('/', createGift)
router.get('/:shareToken', getGiftByToken)
router.patch('/activate/:giftId', activateGift)

export default router
