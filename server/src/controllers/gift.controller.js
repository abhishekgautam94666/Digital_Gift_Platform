
import Gift from '../models/gift.model.js'
import verifyCloudinaryPhoto from '../utils/verifyCloudinaryPhoto.js'
import crypto from 'crypto'
import GiftTemplate from '../models/giftTemplate.model.js'
import PlatformSettings from '../models/platformSettings.model.js'


export const createGift = async (req, res) => {
    try {
        const {
            yourName,
            recipientName,
            message,
            birthdayDate,
            templateId,
            photos,
            customData,
        } = req.body

        // Validate common required fields
        if (
            typeof yourName !== 'string' ||
            !yourName.trim() ||
            typeof recipientName !== 'string' ||
            !recipientName.trim() ||
            typeof templateId !== 'string' ||
            !templateId.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Your name, recipient name and template are required.',
            })
        }

        const isSorryTemplate = templateId.trim() === 'sorry'

        // Personal message is not required for Sorry template
        if (
            !isSorryTemplate &&
            (typeof message !== 'string' || !message.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: 'Personal message is required.',
            })
        }

        // Find active template
        const template = await GiftTemplate.findOne({
            templateId: templateId.trim(),
            isActive: true,
        })

        if (!template) {
            return res.status(404).json({
                success: false,
                message: 'Gift template not found or inactive.',
            })
        }

        // Validate photos
        const settings = await PlatformSettings.findOne({
            key: 'global',
        })
            .select('maxPhotosPerGift')
            .lean()

        const maxPhotos = settings?.maxPhotosPerGift ?? 4

        const giftPhotos = photos ?? []

        if (!Array.isArray(giftPhotos)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid photos data.',
            })
        }

        if (
            !isSorryTemplate &&
            (giftPhotos.length < 1 || giftPhotos.length > maxPhotos)
        ) {
            return res.status(400).json({
                success: false,
                message: `Please provide 1 to ${maxPhotos} photos.`,
            })
        }

        if (isSorryTemplate && giftPhotos.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Sorry template does not accept photos.',
            })
        }

        // Validate each photo
        const invalidPhoto = giftPhotos.some((photo) => {
            return !photo?.url || !photo?.publicId
        })

        if (invalidPhoto) {
            return res.status(400).json({
                success: false,
                message: 'Invalid photo details.',
            })
        }

        // Validate occasion date only when required
        if (template.occasion?.showDate) {
            const selectedDate = new Date(birthdayDate)

            if (
                !birthdayDate ||
                Number.isNaN(selectedDate.getTime()) ||
                selectedDate < new Date(new Date().toDateString())
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide a valid future date.',
                })
            }
        }

        // Verify uploaded photos with Cloudinary
        let verifiedPhotos = []

        if (giftPhotos.length > 0) {
            verifiedPhotos = await Promise.all(
                giftPhotos.map(async (photo) => {
                    return await verifyCloudinaryPhoto(photo.publicId)
                })
            )

            if (verifiedPhotos.some((photo) => photo === null)) {
                return res.status(400).json({
                    success: false,
                    message: 'One or more photos are invalid.',
                })
            }
        }

        // Validate and prepare Sorry customization data
        let savedCustomData

        if (isSorryTemplate) {
            const data = customData || {}

            if (
                typeof data !== 'object' ||
                Array.isArray(data)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid customization data.',
                })
            }

            const msgs = data.msgs ?? []
            const mis = data.mis ?? []
            const pro = data.pro ?? []
            const opt = data.opt ?? []

            if (
                !Array.isArray(msgs) ||
                !Array.isArray(mis) ||
                !Array.isArray(pro) ||
                !Array.isArray(opt) ||
                msgs.length > 10 ||
                mis.length > 4 ||
                pro.length > 6 ||
                opt.length > 3
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Sorry customization data.',
                })
            }

            savedCustomData = {
                th: data.th ?? 0,
                msgs,
                mis,
                pro,
                opt,
                q: data.q ?? 'Maaf kar do na?',
                ty: data.ty ?? 'Ab kabhi nahi rulaunga. Promise.',
            }
        }

        // Generate unique public gift token
        const shareToken = crypto.randomBytes(16).toString('hex')

        // Save gift in database
        const newGift = await Gift.create({
            userId: req.userId,
            yourName: yourName.trim(),
            recipientName: recipientName.trim(),
            message: isSorryTemplate ? '' : message.trim(),
            birthdayDate: isSorryTemplate
                ? undefined
                : birthdayDate || undefined,
            templateId: templateId.trim(),
            photos: verifiedPhotos,
            customData: savedCustomData,
            shareToken,
        })

        return res.status(201).json({
            success: true,
            message: 'Gift created successfully.',
            gift: newGift,
        })
    } catch (error) {
        console.error('Create Gift Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to create gift.',
        })
    }
}


export const activateGift = async (req, res) => {
    try {
        const { giftId } = req.params

        const gift = await Gift.findById(giftId)

        if (!gift) {
            return res.status(404).json({
                success: false,
                message: 'Gift not found',
            })
        }

        if (gift.paymentStatus === 'paid') {
            return res.status(400).json({
                success: false,
                message: 'Gift is already activated',
            })
        }

        gift.paymentStatus = 'paid'
        gift.giftStatus = 'active'

        // Get expiry days from platform settings
        const settings = await PlatformSettings.findOne({
            key: 'global',
        })
            .select('giftExpiryDays')
            .lean()

        const expiryDays = settings?.giftExpiryDays ?? 30

        gift.expiresAt = new Date(
            Date.now() + expiryDays * 24 * 60 * 60 * 1000
        )

        await gift.save()

        return res.status(200).json({
            success: true,
            message: 'Gift activated successfully',
            gift,
        })

    } catch (error) {
        console.error('Activate Gift Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to activate gift',
        })
    }
}


export const getGiftByToken = async (req, res) => {
    try {
        const { shareToken } = req.params

        if (
            typeof shareToken !== 'string' ||
            !/^[a-f0-9]{32}$/i.test(shareToken)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid gift link',
            })
        }

        const gift = await Gift.findOne({ shareToken })

        if (!gift) {
            return res.status(404).json({
                success: false,
                message: 'Gift not found',
            })
        }

        // Check payment and activation status
        if (
            gift.paymentStatus !== 'paid' ||
            gift.giftStatus !== 'active'
        ) {
            return res.status(403).json({
                success: false,
                message: 'Gift is not available',
            })
        }

        // Reject gifts with missing or invalid expiry
        if (
            !gift.expiresAt ||
            Number.isNaN(new Date(gift.expiresAt).getTime())
        ) {
            return res.status(403).json({
                success: false,
                message: 'Gift expiry is not configured',
            })
        }

        // Check expiry before returning gift data
        if (Date.now() >= new Date(gift.expiresAt).getTime()) {
            gift.giftStatus = 'expired'
            await gift.save()

            return res.status(410).json({
                success: false,
                message: 'This gift link has expired',
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Gift fetched successfully',
            gift,
        })

    } catch (error) {
        console.error('Get Gift Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch gift',
        })
    }
}


export const getMyGifts = async (req, res) => {
    try {
        const gifts = await Gift.find({
            userId: req.userId,
        })
            .select(
                'yourName recipientName message templateId shareToken paymentStatus giftStatus expiresAt createdAt'
            )
            .sort({ createdAt: -1 })

        return res.status(200).json({
            success: true,
            message: 'Your gifts fetched successfully.',
            totalGifts: gifts.length,
            gifts,
        })
    } catch (error) {
        console.error('Get My Gifts Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch your gifts.',
        })
    }
}

