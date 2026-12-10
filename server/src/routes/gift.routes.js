
import express from 'express'
import { createGift, getGiftByToken, activateGift, getMyGifts } from '../controllers/gift.controller.js'
import isAuth from '../middlewares/isAuth.js'
import isMaintenanceMode from '../middlewares/isMaintenanceMode.js'
import optionalAuth from '../middlewares/optionalAuth.js'

const router = express.Router()
router.post('/',optionalAuth,isMaintenanceMode, createGift)
// My Gifts - must come before /:shareToken
router.get('/my-gifts', isAuth, getMyGifts)
router.get('/:shareToken', getGiftByToken)
//router.patch('/activate/:giftId', activateGift)


export default router
