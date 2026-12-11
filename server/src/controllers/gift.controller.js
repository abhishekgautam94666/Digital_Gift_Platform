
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
            customerEmail,
        } = req.body;

        // Guest users must provide an email.
        // Logged-in users use the email fetched from their authenticated account.

        let savedCustomerEmail = null;

        if (req.userId) {
            savedCustomerEmail = req.userEmail;
        } else {
            if (
                typeof customerEmail !== 'string' ||
                !customerEmail.trim() ||
                customerEmail.trim().length > 254
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please enter your email address.',
                });
            }

            const normalizedEmail = customerEmail.trim().toLowerCase();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(normalizedEmail)) {
                return res.status(400).json({
                    success: false,
                    message: 'Please enter a valid email address.',
                });
            }

            savedCustomerEmail = normalizedEmail;
        }

        if (
            typeof savedCustomerEmail !== 'string' ||
            !savedCustomerEmail.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Customer email is not available.',
            });
        }

        // 1. Validate template ID first
        if (
            typeof templateId !== 'string' ||
            !templateId.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Gift template is required.',
            });
        }

        const normalizedTemplateId = templateId.trim();

        // 2. Identify special templates
        const isSorryTemplate = normalizedTemplateId === 'sorry';
        const isSorryGarden = normalizedTemplateId === 'sorry-garden';
        const isMissYouTemplate = normalizedTemplateId === 'miss-you';
        const isProposalTemplate = normalizedTemplateId === 'proposal';
        const isPandaMissYouTemplate = normalizedTemplateId === 'panda-miss-you';
        const isLoveLetterTemplate = normalizedTemplateId === 'love-letter';
        const isSpecialSorryTemplate = isSorryTemplate || isSorryGarden;
        const isBirthdaySurpriseTemplate = normalizedTemplateId === 'birthday-surprise';
        const isBirthdaySpecialTemplate = normalizedTemplateId === 'birthday-special';

        const isSpecialTemplate =
            isSpecialSorryTemplate ||
            isMissYouTemplate ||
            isProposalTemplate ||
            isPandaMissYouTemplate ||
            isLoveLetterTemplate ||
            isBirthdaySurpriseTemplate ||
            isBirthdaySpecialTemplate;

        const isPhotoOptionalTemplate =
            isSpecialSorryTemplate ||
            isMissYouTemplate ||
            isPandaMissYouTemplate ||
            isLoveLetterTemplate ||
            isBirthdaySurpriseTemplate ||
            isBirthdaySpecialTemplate;


        // 3. Validate personal message for normal templates
        if (
            !isSpecialTemplate &&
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

        if (!isPhotoOptionalTemplate) {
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
            !isSpecialTemplate &&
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

        // MISS YOU TEMPLATE
        if (isMissYouTemplate) {
            const data = customData ?? {}

            if (
                typeof data !== 'object' ||
                data === null ||
                Array.isArray(data)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Miss You customization data.',
                })
            }

            const {
                recipientName: customRecipientName,
                senderName,
                letter,
                distanceKm,
                memories,
                reasons,
                voiceMessage,
                meetDate,
                finalLine,
                theme,
            } = data

            const allowedThemes = [
                'laal-ishq',
                'laal-gulaab',
                'blush-pastel',
                'gulabi-aurora',
            ]

            if (
                typeof customRecipientName !== 'string' ||
                !customRecipientName.trim() ||
                customRecipientName.trim().length > 50 ||

                typeof senderName !== 'string' ||
                !senderName.trim() ||
                senderName.trim().length > 50 ||

                typeof letter !== 'string' ||
                !letter.trim() ||
                letter.trim().length > 2000
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Miss You names or letter.',
                })
            }

            if (
                !Number.isInteger(Number(distanceKm)) ||
                Number(distanceKm) < 1 ||
                Number(distanceKm) > 50000
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Distance must be between 1 and 50000 km.',
                })
            }

            const validTextArray = (items, maxItems) => {
                return (
                    Array.isArray(items) &&
                    items.length <= maxItems &&
                    items.every(
                        (item) =>
                            typeof item === 'string' &&
                            item.trim().length > 0 &&
                            item.trim().length <= 200
                    )
                )
            }

            if (
                !validTextArray(memories, 5) ||
                !validTextArray(reasons, 6)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid memories or reasons.',
                })
            }

            if (
                typeof voiceMessage !== 'string' ||
                voiceMessage.length > 1000
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid voice message.',
                })
            }


            // Validate meet date (timezone-safe)
            if (
                typeof meetDate !== 'string' ||
                !/^\d{4}-\d{2}-\d{2}$/.test(meetDate)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid meet date.',
                })
            }

            const [year, month, day] = meetDate.split('-').map(Number)

            const validDate = new Date(Date.UTC(year, month - 1, day))

            if (
                validDate.getUTCFullYear() !== year ||
                validDate.getUTCMonth() !== month - 1 ||
                validDate.getUTCDate() !== day
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid meet date.',
                })
            }


            if (
                typeof finalLine !== 'string' ||
                finalLine.length > 500
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid final message.',
                })
            }

            if (!allowedThemes.includes(theme)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Miss You theme.',
                })
            }

            savedCustomData = {
                recipientName: customRecipientName.trim(),
                senderName: senderName.trim(),
                letter: letter.trim(),
                distanceKm: Number(distanceKm),
                memories: memories.map((item) => item.trim()),
                reasons: reasons.map((item) => item.trim()),
                voiceMessage: voiceMessage.trim(),
                meetDate,
                finalLine: finalLine.trim(),
                theme,
            }
        }

        // SORRY PLEASE AND SORRY GARDEN TEMPLATES
        else if (isSpecialSorryTemplate) {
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
                const thankYou =
                    data.ty ?? 'Ab kabhi nahi rulaunga. Promise.'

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
                // Validate Sorry Please names
                if (
                    typeof data.name !== 'string' ||
                    !data.name.trim() ||
                    data.name.trim().length > 100 ||
                    typeof data.me !== 'string' ||
                    !data.me.trim() ||
                    data.me.trim().length > 100
                ) {
                    return res.status(400).json({
                        success: false,
                        message: 'Please enter your name and recipient name.',
                    })
                }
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
                // File: server/controllers/gift.controller.js
                savedCustomData = {
                    th: theme,

                    // Recipient and sender names
                    name: typeof data.name === 'string' ? data.name.trim() : '',
                    me: typeof data.me === 'string' ? data.me.trim() : '',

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

        // PROPOSAL (EK SAWAAL) TEMPLATE
        else if (isProposalTemplate) {
            const data = customData ?? {}

            if (
                typeof data !== 'object' ||
                data === null ||
                Array.isArray(data)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Proposal customization data.',
                })
            }

            const {
                name,
                me,
                mem,
                sec,
                rsn,
                code,
                hint,
                prom,
                q,
                fin,
                th,
            } = data

            // Validate names
            if (
                typeof name !== 'string' ||
                !name.trim() ||
                name.trim().length > 100 ||
                typeof me !== 'string' ||
                !me.trim() ||
                me.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide valid Proposal names.',
                })
            }

            // Convert newline-separated text into validated arrays
            const splitLines = (value) =>
                typeof value === 'string'
                    ? value.split('\n').map((item) => item.trim()).filter(Boolean)
                    : null

            const memories = splitLines(mem)
            const reasons = splitLines(rsn)
            const promises = splitLines(prom)

            const validTextArray = (items, maxItems) =>
                Array.isArray(items) &&
                items.length > 0 &&
                items.length <= maxItems &&
                items.every(
                    (item) =>
                        typeof item === 'string' &&
                        item.length > 0 &&
                        item.length <= 200
                )

            if (
                !validTextArray(memories, 6) ||
                !validTextArray(reasons, 5) ||
                !validTextArray(promises, 5)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Proposal memories, reasons or promises.',
                })
            }

            // Validate remaining Proposal fields
            if (
                typeof sec !== 'string' ||
                sec.length > 500 ||
                typeof code !== 'string' ||
                !/^\d{1,4}$/.test(code) ||
                typeof hint !== 'string' ||
                hint.length > 150 ||
                typeof q !== 'string' ||
                !q.trim() ||
                q.trim().length > 150 ||
                typeof fin !== 'string' ||
                fin.length > 500 ||
                !Number.isInteger(th) ||
                th < 0 ||
                th > 6
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Proposal customization fields.',
                })
            }

            savedCustomData = {
                name: name.trim(),
                me: me.trim(),
                mem: memories,
                sec: sec.trim(),
                rsn: reasons,
                code,
                hint: hint.trim(),
                prom: promises,
                q: q.trim(),
                fin: fin.trim(),
                th,
            }
        }

        // Panda Miss You: Validate and prepare customization data
        else if (isPandaMissYouTemplate) {
            const data = customData ?? {};

            if (
                typeof data !== 'object' ||
                data === null ||
                Array.isArray(data) ||
                typeof data.pandaMissYou !== 'object' ||
                data.pandaMissYou === null ||
                Array.isArray(data.pandaMissYou)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Panda Miss You customization data.',
                });
            }

            const panda = data.pandaMissYou;

            // Validate sender and recipient names
            if (
                typeof panda.senderName !== 'string' ||
                !panda.senderName.trim() ||
                panda.senderName.trim().length > 50 ||
                typeof panda.recipientName !== 'string' ||
                !panda.recipientName.trim() ||
                panda.recipientName.trim().length > 50
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide valid Panda sender and recipient names.',
                });
            }

            // Validate customization sections
            const sections = [
                'theme',
                'images',
                'intro',
                'rain',
                'tears',
                'memories',
                'meter',
                'letter',
                'night',
                'final',
            ];

            for (const section of sections) {
                if (
                    panda[section] !== undefined &&
                    (
                        typeof panda[section] !== 'object' ||
                        panda[section] === null ||
                        Array.isArray(panda[section])
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: `Invalid Panda customization section: ${section}.`,
                    });
                }
            }

            // Validate memory items
            const memoryItems = panda.memories?.items ?? [];

            if (
                !Array.isArray(memoryItems) ||
                memoryItems.length > 5 ||
                !memoryItems.every(
                    (item) =>
                        item &&
                        typeof item === 'object' &&
                        !Array.isArray(item) &&
                        typeof item.caption === 'string' &&
                        item.caption.length <= 300 &&
                        typeof item.image === 'string' &&
                        item.image.length <= 100
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Panda memories data.',
                });
            }

            // Validate image paths
            if (
                panda.images &&
                Object.values(panda.images).some(
                    (url) =>
                        typeof url !== 'string' ||
                        url.length > 500
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Panda image data.',
                });
            }

            // Save Panda data using the expected MongoDB structure
            savedCustomData = {
                pandaMissYou: {
                    ...panda,
                    senderName: panda.senderName.trim(),
                    recipientName: panda.recipientName.trim(),
                    memories: {
                        ...panda.memories,
                        items: memoryItems.map((item) => ({
                            image: item.image,
                            caption: item.caption.trim(),
                        })),
                    },
                },
            };
        }

        // LOVE LETTER TEMPLATE
        else if (isLoveLetterTemplate) {
            const data = customData?.loveLetter;

            if (
                !data ||
                typeof data !== 'object' ||
                Array.isArray(data)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Love Letter customization data.',
                });
            }

            const {
                boyName,
                girlName,
                memories,
                reasons,
                photo,
                letter,
                question,
            } = data;

            // Validate names
            if (
                typeof boyName !== 'string' ||
                !boyName.trim() ||
                boyName.trim().length > 50 ||
                typeof girlName !== 'string' ||
                !girlName.trim() ||
                girlName.trim().length > 50
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide valid Love Letter names.',
                });
            }

            // Validate memory messages (maximum 3)
            if (
                !memories ||
                !Array.isArray(memories.items) ||
                memories.items.length !== 3 ||
                !memories.items.every(
                    (item) =>
                        typeof item === 'string' &&
                        item.trim().length > 0 &&
                        item.trim().length <= 300
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide 3 valid memory messages.',
                });
            }

            // Validate reasons (maximum 5)
            if (
                !reasons ||
                !Array.isArray(reasons.items) ||
                reasons.items.length !== 5 ||
                !reasons.items.every(
                    (item) =>
                        typeof item === 'string' &&
                        item.trim().length > 0 &&
                        item.trim().length <= 300
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide 5 valid reasons.',
                });
            }

            // Validate letter paragraphs
            if (
                !letter ||
                !Array.isArray(letter.paragraphs) ||
                letter.paragraphs.length < 1 ||
                letter.paragraphs.length > 5 ||
                !letter.paragraphs.every(
                    (item) =>
                        typeof item === 'string' &&
                        item.trim().length > 0 &&
                        item.trim().length <= 1000
                ) ||
                typeof letter.signature !== 'string' ||
                !letter.signature.trim() ||
                letter.signature.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide a valid Love Letter and signature.',
                });
            }

            // Validate final answer
            if (
                !question ||
                typeof question.answer !== 'string' ||
                !question.answer.trim() ||
                question.answer.trim().length > 500
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide a valid final answer.',
                });
            }

            // Photo must contain both Cloudinary URL and public ID
            let verifiedLoveLetterPhoto = null;

            if (photo?.url || photo?.publicId) {
                if (
                    typeof photo.url !== 'string' ||
                    !photo.url.trim() ||
                    typeof photo.publicId !== 'string' ||
                    !photo.publicId.trim() ||
                    photo.publicId.length > 255
                ) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid Love Letter photo details.',
                    });
                }

                verifiedLoveLetterPhoto =
                    await verifyCloudinaryPhoto(photo.publicId);

                if (!verifiedLoveLetterPhoto) {
                    return res.status(400).json({
                        success: false,
                        message: 'Love Letter photo is invalid.',
                    });
                }
            }

            savedCustomData = {
                loveLetter: {
                    boyName: boyName.trim(),
                    girlName: girlName.trim(),

                    memories: {
                        items: memories.items.map((item) => item.trim()),
                    },

                    reasons: {
                        items: reasons.items.map((item) => item.trim()),
                    },

                    photo: {
                        url: verifiedLoveLetterPhoto?.url || '',
                        publicId: verifiedLoveLetterPhoto?.publicId || '',
                        caption:
                            typeof photo?.caption === 'string'
                                ? photo.caption.trim().slice(0, 300)
                                : '',
                    },

                    letter: {
                        paragraphs: letter.paragraphs.map((item) => item.trim()),
                        signature: letter.signature.trim(),
                    },

                    question: {
                        answer: question.answer.trim(),
                    },
                },
            };
        }

        // BIRTHDAY SURPRISE TEMPLATE
        else if (isBirthdaySurpriseTemplate) {
            const data = customData?.birthdaySurprise;

            if (
                !data ||
                typeof data !== 'object' ||
                Array.isArray(data)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Birthday Surprise customization data.',
                });
            }

            const { pin, photos, text } = data;

            // Validate sender and recipient names
            if (
                typeof yourName !== 'string' ||
                !yourName.trim() ||
                yourName.trim().length > 50 ||
                typeof recipientName !== 'string' ||
                !recipientName.trim() ||
                recipientName.trim().length > 50
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide valid sender and recipient names.',
                });
            }

            // Validate PIN
            if (
                typeof pin !== 'string' ||
                !/^\d{4}$/.test(pin)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Birthday Surprise PIN must contain exactly 4 digits.',
                });
            }

            // Only these 14 photo slots are accepted
            const allowedPhotoKeys = [
                'couple', 'her', 'b1', 'b2',
                'l1', 'l2', 'p1', 'p2', 'p3',
                'f1', 'f2', 'f3', 'f4', 'f5',
            ];

            if (
                !photos ||
                typeof photos !== 'object' ||
                Array.isArray(photos)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Birthday Surprise photos.',
                });
            }

            const receivedPhotoKeys = Object.keys(photos);

            if (
                receivedPhotoKeys.some(
                    (key) => !allowedPhotoKeys.includes(key)
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Birthday Surprise photo field.',
                });
            }

            const uploadedPhotoCount = receivedPhotoKeys.filter((key) => {
                const photo = photos[key];
                return photo?.url || photo?.publicId;
            }).length;

            if (uploadedPhotoCount > 14) {
                return res.status(400).json({
                    success: false,
                    message: 'Maximum 14 Birthday Surprise photos are allowed.',
                });
            }

            // Verify every uploaded photo with Cloudinary
            const verifiedBirthdayPhotos = {};

            for (const key of allowedPhotoKeys) {
                const photo = photos[key];

                if (!photo || (!photo.url && !photo.publicId)) {
                    verifiedBirthdayPhotos[key] = {
                        url: '',
                        publicId: '',
                    };
                    continue;
                }

                if (
                    typeof photo.url !== 'string' ||
                    !photo.url.trim() ||
                    typeof photo.publicId !== 'string' ||
                    !photo.publicId.trim() ||
                    photo.publicId.length > 255
                ) {
                    return res.status(400).json({
                        success: false,
                        message: `Invalid Birthday Surprise photo: ${key}.`,
                    });
                }

                const verifiedPhoto =
                    await verifyCloudinaryPhoto(photo.publicId);

                if (!verifiedPhoto) {
                    return res.status(400).json({
                        success: false,
                        message: `Birthday Surprise photo verification failed: ${key}.`,
                    });
                }

                verifiedBirthdayPhotos[key] = {
                    url: verifiedPhoto.url,
                    publicId: verifiedPhoto.publicId,
                };
            }

            // Validate and preserve dynamic template text
            const validateTextData = (value, depth = 0) => {
                if (depth > 5) return false;

                if (typeof value === 'string') {
                    return value.length <= 2000;
                }

                if (Array.isArray(value)) {
                    return (
                        value.length <= 20 &&
                        value.every((item) =>
                            validateTextData(item, depth + 1)
                        )
                    );
                }

                if (
                    value &&
                    typeof value === 'object'
                ) {
                    const entries = Object.entries(value);

                    return (
                        entries.length <= 50 &&
                        entries.every(([key, item]) =>
                            typeof key === 'string' &&
                            key.length <= 100 &&
                            validateTextData(item, depth + 1)
                        )
                    );
                }

                return false;
            };

            if (
                !text ||
                typeof text !== 'object' ||
                Array.isArray(text) ||
                !validateTextData(text)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Birthday Surprise text data.',
                });
            }

            // Save only verified photos and validated dynamic text
            savedCustomData = {
                birthdaySurprise: {
                    pin,
                    photos: verifiedBirthdayPhotos,
                    text,
                },
            };
        }

       
        // BIRTHDAY SPECIAL TEMPLATE
        else if (isBirthdaySpecialTemplate) {
            const data = customData?.birthdaySpecial;

            if (
                !data ||
                typeof data !== 'object' ||
                Array.isArray(data)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Birthday Special customization data.',
                });
            }

            const { name, from, letter, wishes, photos } = data;

            // Validate recipient and sender names
            if (
                typeof name !== 'string' ||
                !name.trim() ||
                name.trim().length > 100 ||
                typeof from !== 'string' ||
                !from.trim() ||
                from.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide valid sender and recipient names.',
                });
            }

            // Validate birthday letter
            if (
                typeof letter !== 'string' ||
                !letter.trim() ||
                letter.trim().length > 3000
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide a valid birthday letter.',
                });
            }

            // Validate wishes (maximum 6)
            if (
                !Array.isArray(wishes) ||
                wishes.length > 6 ||
                !wishes.every(
                    (item) =>
                        typeof item === 'string' &&
                        item.trim().length > 0 &&
                        item.trim().length <= 300
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide up to 6 valid birthday wishes.',
                });
            }

            // Exactly 11 independent photo slots
            const allowedPhotoKeys = [
                'cover',
                's1',
                's2',
                's3',
                's4',
                's5',
                'wish',
                'cake',
                'letter',
                'w1',
                'w2',
            ];

            if (
                !photos ||
                typeof photos !== 'object' ||
                Array.isArray(photos)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please upload all 11 Birthday Special photos.',
                });
            }

            // Reject missing or unexpected photo slots
            const receivedPhotoKeys = Object.keys(photos);

            if (
                receivedPhotoKeys.length !== allowedPhotoKeys.length ||
                allowedPhotoKeys.some((key) => !Object.prototype.hasOwnProperty.call(photos, key)) ||
                receivedPhotoKeys.some((key) => !allowedPhotoKeys.includes(key))
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Exactly 11 valid Birthday Special photo slots are required.',
                });
            }

            // Validate every photo and collect its Cloudinary public ID
            const uploadedPhotos = [];

            for (const key of allowedPhotoKeys) {
                const photo = photos[key];

                if (
                    !photo ||
                    typeof photo !== 'object' ||
                    Array.isArray(photo) ||
                    typeof photo.url !== 'string' ||
                    !photo.url.trim() ||
                    typeof photo.publicId !== 'string' ||
                    !photo.publicId.trim() ||
                    photo.publicId.trim().length > 255
                ) {
                    return res.status(400).json({
                        success: false,
                        message: `Please upload a valid photo for ${key}.`,
                    });
                }

                uploadedPhotos.push({
                    key,
                    publicId: photo.publicId.trim(),
                });
            }

            // Every frame must use a different Cloudinary image
            const uniquePublicIds = new Set(
                uploadedPhotos.map((photo) => photo.publicId)
            );

            if (uniquePublicIds.size !== 11) {
                return res.status(400).json({
                    success: false,
                    message: 'All 11 Birthday Special photos must be different.',
                });
            }

            // Verify all 11 photos with Cloudinary
            const verifiedBirthdaySpecialPhotos = {};

            for (const { key, publicId } of uploadedPhotos) {
                const verifiedPhoto = await verifyCloudinaryPhoto(publicId);

                if (!verifiedPhoto) {
                    return res.status(400).json({
                        success: false,
                        message: `Birthday Special photo verification failed: ${key}.`,
                    });
                }

                verifiedBirthdaySpecialPhotos[key] = {
                    url: verifiedPhoto.url,
                    publicId: verifiedPhoto.publicId,
                };
            }

            // Save only validated data and verified Cloudinary photos
            savedCustomData = {
                birthdaySpecial: {
                    name: name.trim(),
                    from: from.trim(),
                    letter: letter.trim(),
                    wishes: wishes.map((item) => item.trim()),
                    photos: verifiedBirthdaySpecialPhotos,
                },
            };
        }

        // 10. Generate unique public gift token
        const shareToken = crypto.randomBytes(16).toString('hex')

        // 11. Save gift in database
        const newGift = await Gift.create({
            userId: req.userId || null,
            customerEmail: savedCustomerEmail,

            yourName:
                isSpecialSorryTemplate || isProposalTemplate
                    ? savedCustomData.me
                    : isMissYouTemplate
                        ? savedCustomData.senderName
                        : isPandaMissYouTemplate
                            ? savedCustomData.pandaMissYou.senderName
                            : isLoveLetterTemplate
                                ? savedCustomData.loveLetter.boyName
                                : isBirthdaySpecialTemplate
                                    ? savedCustomData.birthdaySpecial.from
                                    : yourName.trim(),

            recipientName:
                isSpecialSorryTemplate || isProposalTemplate
                    ? savedCustomData.name
                    : isMissYouTemplate
                        ? savedCustomData.recipientName
                        : isPandaMissYouTemplate
                            ? savedCustomData.pandaMissYou.recipientName
                            : isLoveLetterTemplate
                                ? savedCustomData.loveLetter.girlName
                                : isBirthdaySpecialTemplate
                                    ? savedCustomData.birthdaySpecial.name
                                    : recipientName.trim(),

            message: isSpecialTemplate
                ? ''
                : message.trim(),

            birthdayDate: isSpecialTemplate
                ? undefined
                : birthdayDate || undefined,

            templateId: normalizedTemplateId,
            photos: verifiedPhotos,
            customData: savedCustomData,
            shareToken,
        });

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
        }).select(
            'yourName recipientName message templateId shareToken paymentStatus giftStatus expiresAt previewPath createdAt'
        ).sort({ createdAt: -1 })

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

