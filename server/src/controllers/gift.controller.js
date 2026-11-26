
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

        // 1. Validate common required fields
        if (
            typeof yourName !== 'string' ||
            !yourName.trim() ||
            yourName.trim().length > 100 ||
            typeof recipientName !== 'string' ||
            !recipientName.trim() ||
            recipientName.trim().length > 100 ||
            typeof templateId !== 'string' ||
            !templateId.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Your name, recipient name and template are required.',
            })
        }

        const normalizedTemplateId = templateId.trim()

        // 2. Identify special templates
        const isSorryTemplate = normalizedTemplateId === 'sorry'
        const isSorryGarden = normalizedTemplateId === 'sorry-garden'

        const isSpecialSorryTemplate =
            isSorryTemplate || isSorryGarden

        // 3. Validate personal message for normal templates
        if (
            !isSpecialSorryTemplate &&
            (
                typeof message !== 'string' ||
                !message.trim() ||
                message.trim().length > 2000
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Personal message is required.',
            })
        }

        // 4. Find active template
        const template = await GiftTemplate.findOne({
            templateId: normalizedTemplateId,
            isActive: true,
        })

        if (!template) {
            return res.status(404).json({
                success: false,
                message: 'Gift template not found or inactive.',
            })
        }

        // 5. Validate photos
        const giftPhotos = photos ?? []

        if (!Array.isArray(giftPhotos)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid photos data.',
            })
        }

        if (isSpecialSorryTemplate && giftPhotos.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Sorry templates do not accept photos.',
            })
        }

        if (!isSpecialSorryTemplate) {
            const settings = await PlatformSettings.findOne({
                key: 'global',
            })
                .select('maxPhotosPerGift')
                .lean()

            const configuredMaxPhotos =
                settings?.maxPhotosPerGift ?? 4

            const maxPhotos = Math.min(
                Math.max(configuredMaxPhotos, 1),
                4
            )

            if (
                giftPhotos.length < 1 ||
                giftPhotos.length > maxPhotos
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Please provide 1 to ${maxPhotos} photos.`,
                })
            }
        }

        // 6. Validate photo details
        const invalidPhoto = giftPhotos.some((photo) => {
            return (
                !photo ||
                typeof photo.url !== 'string' ||
                !photo.url.trim() ||
                typeof photo.publicId !== 'string' ||
                !photo.publicId.trim()
            )
        })

        if (invalidPhoto) {
            return res.status(400).json({
                success: false,
                message: 'Invalid photo details.',
            })
        }

        // 7. Validate occasion date for normal templates only
        if (
            !isSpecialSorryTemplate &&
            template.occasion?.showDate
        ) {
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

        // 8. Verify uploaded photos with Cloudinary
        let verifiedPhotos = []

        if (giftPhotos.length > 0) {
            verifiedPhotos = await Promise.all(
                giftPhotos.map(async (photo) => {
                    return verifyCloudinaryPhoto(photo.publicId)
                })
            )

            if (verifiedPhotos.some((photo) => photo === null)) {
                return res.status(400).json({
                    success: false,
                    message: 'One or more photos are invalid.',
                })
            }
        }

        // 9. Validate customization data
        let savedCustomData

        if (isSpecialSorryTemplate) {
            const data = customData ?? {}

            if (
                typeof data !== 'object' ||
                data === null ||
                Array.isArray(data)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid customization data.',
                })
            }

            // Validate theme
            const theme = data.th ?? 0

            if (
                !Number.isInteger(theme) ||
                theme < 0 ||
                theme > 2
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid theme selection.',
                })
            }

            // Validate arrays
            const msgs = data.msgs ?? []
            const mis = data.mis ?? []
            const pro = data.pro ?? []
            const opt = data.opt ?? []

            if (
                !Array.isArray(msgs) ||
                !Array.isArray(mis) ||
                !Array.isArray(pro) ||
                !Array.isArray(opt)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid customization lists.',
                })
            }

            const maxOptions = isSorryGarden ? 6 : 3
            const maxPromises = isSorryGarden ? 5 : 6

            if (
                msgs.length > 10 ||
                mis.length > 4 ||
                pro.length > maxPromises ||
                opt.length > maxOptions
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Customization list limits exceeded.',
                })
            }

            // Validate text arrays
            const validStringArray = (items, maxLength) =>
                items.every(
                    (item) =>
                        typeof item === 'string' &&
                        item.trim().length > 0 &&
                        item.trim().length <= maxLength
                )

            if (
                !validStringArray(msgs, 200) ||
                !validStringArray(mis, 200) ||
                !validStringArray(pro, 200)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid customization text.',
                })
            }

            // Validate wheel options
            const validOptions = opt.every((option) => {
                return (
                    option &&
                    typeof option === 'object' &&
                    !Array.isArray(option) &&
                    typeof option.emoji === 'string' &&
                    option.emoji.trim().length > 0 &&
                    option.emoji.trim().length <= 10 &&
                    typeof option.name === 'string' &&
                    option.name.trim().length > 0 &&
                    option.name.trim().length <= 50 &&
                    typeof option.message === 'string' &&
                    option.message.length <= 200
                )
            })

            if (!validOptions) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid wheel options.',
                })
            }

            if (isSorryGarden) {
                // Validate Sorry Garden specific fields
                const gender = data.g ?? 0
                const gardenName = data.name ?? 'Jaan'
                const senderName = data.me ?? 'Tumhara apna'
                const bloomMessage =
                    data.bm ?? 'Phool khil gaya! Meri maafi bhi aise hi khilti rahe'
                const balloonPhrase = data.ph ?? 'MAAF KAR DO'
                const question = data.q ?? 'Maaf kar do na?'
                const thankYou = data.ty ?? 'Ab kabhi nahi rulaunga. Promise.'

                if (
                    !Number.isInteger(gender) ||
                    ![0, 1].includes(gender) ||
                    typeof gardenName !== 'string' ||
                    !gardenName.trim() ||
                    gardenName.trim().length > 100 ||
                    typeof senderName !== 'string' ||
                    !senderName.trim() ||
                    senderName.trim().length > 100 ||
                    typeof bloomMessage !== 'string' ||
                    bloomMessage.length > 200 ||
                    typeof balloonPhrase !== 'string' ||
                    balloonPhrase.trim().length > 14 ||
                    typeof question !== 'string' ||
                    question.length > 150 ||
                    typeof thankYou !== 'string' ||
                    thankYou.length > 500
                ) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid Sorry Garden customization data.',
                    })
                }

                savedCustomData = {
                    g: gender,
                    th: theme,
                    name: gardenName.trim(),
                    me: senderName.trim(),
                    mis: mis.map((item) => item.trim()),
                    pro: pro.map((item) => item.trim()),
                    opt: opt.map((option) => ({
                        emoji: option.emoji.trim(),
                        name: option.name.trim(),
                        message: option.message.trim(),
                    })),
                    bm: bloomMessage.trim(),
                    ph: balloonPhrase.trim(),
                    q: question.trim(),
                    ty: thankYou.trim(),
                }
            } else {
                // Preserve existing Sorry Please customization
                const question = data.q ?? 'Maaf kar do na?'
                const thankYou =
                    data.ty ?? 'Ab kabhi nahi rulaunga. Promise.'

                if (
                    typeof question !== 'string' ||
                    question.length > 150 ||
                    typeof thankYou !== 'string' ||
                    thankYou.length > 500
                ) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid Sorry customization data.',
                    })
                }

                savedCustomData = {
                    th: theme,
                    msgs: msgs.map((item) => item.trim()),
                    mis: mis.map((item) => item.trim()),
                    pro: pro.map((item) => item.trim()),
                    opt: opt.map((option) => ({
                        emoji: option.emoji.trim(),
                        name: option.name.trim(),
                        message: option.message.trim(),
                    })),
                    q: question.trim(),
                    ty: thankYou.trim(),
                }
            }
        }

        // 10. Generate unique public gift token
        const shareToken = crypto.randomBytes(16).toString('hex')

        // 11. Save gift in database
        const newGift = await Gift.create({
            userId: req.userId,
            yourName: isSorryGarden
                ? savedCustomData.me
                : yourName.trim(),
            recipientName: isSorryGarden
                ? savedCustomData.name
                : recipientName.trim(),
            message: isSpecialSorryTemplate ? '' : message.trim(),
            birthdayDate: isSpecialSorryTemplate
                ? undefined
                : birthdayDate || undefined,
            templateId: normalizedTemplateId,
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

