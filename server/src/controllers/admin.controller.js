
import User from '../models/user.model.js'
import Gift from '../models/gift.model.js'
import Payment from '../models/payment.model.js'
import GiftTemplate from '../models/giftTemplate.model.js'
import bcrypt from 'bcryptjs'
import PlatformSettings from '../models/platformSettings.model.js'

export const getAdminDashboard = async (req, res) => {
    try {
        const now = new Date()

        // Last 6 months ka starting date
        const startDate = new Date(
            Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth() - 5,
                1
            )
        )

        // Dashboard statistics parallel mein fetch karna
        const [
            totalUsers,
            totalGifts,
            totalOrders,
            successfulPayments,
            activeGifts,
            expiredGifts,
            recentOrders,
            monthlyRevenue,
        ] = await Promise.all([

            // Total registered users
            User.countDocuments(),

            // Total gifts
            Gift.countDocuments(),

            // Total payment orders
            Payment.countDocuments(),

            // Successful payments and total revenue
            Payment.aggregate([
                {
                    $match: {
                        status: 'paid',
                    },
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: '$amount' },
                        count: { $sum: 1 },
                    },
                },
            ]),

            // Active gifts whose expiry date is still in future
            Gift.countDocuments({
                giftStatus: 'active',
                expiresAt: { $gt: now },
            }),

            // Expired gifts
            Gift.countDocuments({
                $or: [
                    { giftStatus: 'expired' },
                    {
                        expiresAt: {
                            $ne: null,
                            $lte: now,
                        },
                    },
                ],
            }),

            // Latest 8 payment orders
            Payment.find()
                .select(
                    'userId giftId amount currency status razorpayOrderId razorpayPaymentId createdAt'
                )
                .populate({
                    path: 'userId',
                    select: 'name email',
                })
                .populate({
                    path: 'giftId',
                    select: 'yourName recipientName templateId giftStatus',
                })
                .sort({ createdAt: -1 })
                .limit(8)
                .lean(),

            // Last 6 months revenue
            Payment.aggregate([
                {
                    $match: {
                        status: 'paid',
                        createdAt: { $gte: startDate },
                    },
                },
                {
                    $group: {
                        _id: {
                            year: { $year: '$createdAt' },
                            month: { $month: '$createdAt' },
                        },
                        revenue: { $sum: '$amount' },
                        orders: { $sum: 1 },
                    },
                },
                {
                    $sort: {
                        '_id.year': 1,
                        '_id.month': 1,
                    },
                },
            ]),
        ])

        // Revenue in paise
        const totalRevenuePaise = successfulPayments[0]?.total || 0

        // Monthly revenue chart data
        const monthlyRevenueMap = new Map(
            monthlyRevenue.map((item) => [
                `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
                {
                    revenue: item.revenue / 100,
                    orders: item.orders,
                },
            ])
        )

        // Ensure all 6 months appear, even if revenue is zero
        const monthlyRevenueData = []

        for (let i = 0; i < 6; i++) {
            const date = new Date(
                Date.UTC(
                    now.getUTCFullYear(),
                    now.getUTCMonth() - 5 + i,
                    1
                )
            )

            const year = date.getUTCFullYear()
            const month = date.getUTCMonth() + 1
            const key = `${year}-${String(month).padStart(2, '0')}`

            const monthData = monthlyRevenueMap.get(key) || {
                revenue: 0,
                orders: 0,
            }

            monthlyRevenueData.push({
                month: key,
                revenue: monthData.revenue,
                orders: monthData.orders,
            })
        }

        return res.status(200).json({
            success: true,
            dashboard: {
                statistics: {
                    totalUsers,
                    totalGifts,
                    totalOrders,
                    successfulOrders: successfulPayments[0]?.count || 0,
                    totalRevenue: totalRevenuePaise / 100,
                    activeGifts,
                    expiredGifts,
                },
                monthlyRevenue: monthlyRevenueData,
                recentOrders,
            },
        })

    } catch (error) {
        console.error('Admin Dashboard Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to load admin dashboard.',
        })
    }
}


export const getAdminUsers = async (req, res) => {
    try {
        // 1. Read pagination and search parameters
        const page = Number(req.query.page) || 1
        const limit = Number(req.query.limit) || 10
        const search = String(req.query.search || '').trim()

        // 2. Validate pagination
        if (
            !Number.isSafeInteger(page) ||
            !Number.isSafeInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pagination parameters.',
            })
        }

        if (search.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Search query is too long.',
            })
        }

        // 3. Build search filter
        const filter = {}

        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            )

            filter.$or = [
                { name: { $regex: escapedSearch, $options: 'i' } },
                { email: { $regex: escapedSearch, $options: 'i' } },
            ]
        }

        // 4. Calculate documents to skip
        const skip = (page - 1) * limit

        // 5. Fetch users and total count in parallel
        const [users, totalUsers] = await Promise.all([
            User.find(filter)
                .select('name email role isEmailVerified createdAt')
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            User.countDocuments(filter),
        ])

        // 6. Calculate pagination information
        const totalPages = Math.ceil(totalUsers / limit)

        return res.status(200).json({
            success: true,
            users,
            pagination: {
                currentPage: page,
                limit,
                totalUsers,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
        })

    } catch (error) {
        console.error('Admin Users Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch users.',
        })
    }
}

export const getAdminOrders = async (req, res) => {
    try {
        // 1. Pagination
        const page = Number(req.query.page ?? 1)
        const limit = Number(req.query.limit ?? 10)

        if (
            !Number.isSafeInteger(page) ||
            !Number.isSafeInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100 ||
            page * limit > Number.MAX_SAFE_INTEGER
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pagination values.',
            })
        }

        // 2. Search and status
        const search = String(req.query.search || '').trim()
        const status = String(req.query.status || '').trim()

        if (search.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Search query is too long.',
            })
        }

        const allowedStatuses = ['created', 'paid', 'failed']

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment status.',
            })
        }

        const filter = {}

        if (status) {
            filter.status = status
        }

        // 3. Search customer, gift and Razorpay IDs
        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            )

            const regex = new RegExp(escapedSearch, 'i')

            const [matchedUsers, matchedGifts] = await Promise.all([
                User.find({
                    $or: [
                        { name: regex },
                        { email: regex },
                    ],
                }).select('_id').lean(),

                Gift.find({
                    $or: [
                        { yourName: regex },
                        { recipientName: regex },
                    ],
                }).select('_id').lean(),
            ])

            const searchConditions = [
                { razorpayOrderId: regex },
                { razorpayPaymentId: regex },
            ]

            if (matchedUsers.length) {
                searchConditions.push({
                    userId: { $in: matchedUsers.map(user => user._id) },
                })
            }

            if (matchedGifts.length) {
                searchConditions.push({
                    giftId: { $in: matchedGifts.map(gift => gift._id) },
                })
            }

            filter.$or = searchConditions
        }

        // 4. Fetch orders
        const skip = (page - 1) * limit

        const [orders, totalOrders] = await Promise.all([
            Payment.find(filter)
                .select(
                    'userId giftId razorpayOrderId razorpayPaymentId amount currency status createdAt updatedAt'
                )
                .populate('userId', 'name email')
                .populate(
                    'giftId',
                    'yourName recipientName templateId giftStatus paymentStatus'
                )
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Payment.countDocuments(filter),
        ])

        // 5. Format response
        const formattedOrders = orders.map(order => ({
            ...order,
            amountInRupees: order.amount / 100,
        }))

        const totalPages = Math.ceil(totalOrders / limit)

        return res.status(200).json({
            success: true,
            orders: formattedOrders,
            pagination: {
                currentPage: page,
                limit,
                totalOrders,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
        })
    } catch (error) {
        console.error('Admin Orders Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch orders.',
        })
    }
}

export const getAdminGifts = async (req, res) => {
    try {
        // 1. Pagination
        const page = Number(req.query.page ?? 1)
        const limit = Number(req.query.limit ?? 10)

        if (
            !Number.isSafeInteger(page) ||
            !Number.isSafeInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100 ||
            page * limit > Number.MAX_SAFE_INTEGER
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pagination values.',
            })
        }

        // 2. Search and filters
        const search = String(req.query.search || '').trim()
        const giftStatus = String(req.query.giftStatus || '').trim()
        const paymentStatus = String(req.query.paymentStatus || '').trim()

        if (search.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Search query is too long.',
            })
        }

        const allowedGiftStatuses = ['draft', 'active', 'expired']
        const allowedPaymentStatuses = ['pending', 'paid', 'failed']

        if (giftStatus && !allowedGiftStatuses.includes(giftStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid gift status.',
            })
        }

        if (paymentStatus && !allowedPaymentStatuses.includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment status.',
            })
        }

        const filter = {}

        if (giftStatus) {
            filter.giftStatus = giftStatus
        }

        if (paymentStatus) {
            filter.paymentStatus = paymentStatus
        }

        // 3. Search gifts and customers
        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            )

            const regex = new RegExp(escapedSearch, 'i')

            const matchedUsers = await User.find({
                $or: [
                    { name: regex },
                    { email: regex },
                ],
            })
                .select('_id')
                .lean()

            const searchConditions = [
                { yourName: regex },
                { recipientName: regex },
                { shareToken: regex },
            ]

            if (matchedUsers.length > 0) {
                searchConditions.push({
                    userId: {
                        $in: matchedUsers.map(user => user._id),
                    },
                })
            }

            filter.$or = searchConditions
        }

        // 4. Fetch gifts
        const skip = (page - 1) * limit

        const [gifts, totalGifts] = await Promise.all([
            Gift.find(filter)
                .select(
                    'userId yourName recipientName message birthdayDate templateId shareToken paymentStatus giftStatus expiresAt createdAt'
                )
                .populate('userId', 'name email')
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Gift.countDocuments(filter),
        ])

        // 5. Pagination response
        const totalPages = Math.ceil(totalGifts / limit)

        return res.status(200).json({
            success: true,
            gifts,
            pagination: {
                currentPage: page,
                limit,
                totalGifts,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
        })
    } catch (error) {
        console.error('Admin Gifts Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch gifts.',
        })
    }
}

// Admin: Get all templates with search, filters and pagination
export const getAdminTemplates = async (req, res) => {
    try {
        // 1. Pagination
        const page = Number(req.query.page ?? 1)
        const limit = Number(req.query.limit ?? 10)

        if (
            !Number.isSafeInteger(page) ||
            !Number.isSafeInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100 ||
            page * limit > Number.MAX_SAFE_INTEGER
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pagination values.',
            })
        }

        // 2. Search and filters
        const search = String(req.query.search || '').trim()
        const category = String(req.query.category || '').trim()
        const isActive = req.query.isActive

        if (search.length > 100 || category.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Search or category value is too long.',
            })
        }

        if (
            isActive !== undefined &&
            isActive !== 'true' &&
            isActive !== 'false'
        ) {
            return res.status(400).json({
                success: false,
                message: 'isActive must be true or false.',
            })
        }

        // 3. Build database filter
        const filter = {}

        if (category) {
            filter.category = {
                $regex: `^${category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
                $options: 'i',
            }
        }

        if (isActive !== undefined) {
            filter.isActive = isActive === 'true'
        }

        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            )

            const regex = new RegExp(escapedSearch, 'i')

            filter.$or = [
                { templateId: regex },
                { title: regex },
                { category: regex },
                { description: regex },
            ]
        }

        // 4. Fetch templates
        const skip = (page - 1) * limit

        const [templates, totalTemplates] = await Promise.all([
            GiftTemplate.find(filter)
                .sort({ sortOrder: 1, createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            GiftTemplate.countDocuments(filter),
        ])

        // 5. Pagination
        const totalPages = Math.ceil(totalTemplates / limit)

        return res.status(200).json({
            success: true,
            templates,
            pagination: {
                currentPage: page,
                limit,
                totalTemplates,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
        })
    } catch (error) {
        console.error('Admin Templates Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch templates.',
        })
    }
}

// Admin: Create a new gift template
export const createAdminTemplate = async (req, res) => {
    try {
        const {
            templateId,
            previewPath,
            title,
            category,
            description,
            price,
            thumbnail,
            occasion,
            isActive,
            sortOrder,
        } = req.body

        // 1. Required fields validation
        const requiredFields = {
            templateId,
            previewPath,
            title,
            category,
            description,
            thumbnail,
        }

        for (const [field, value] of Object.entries(requiredFields)) {
            if (typeof value !== 'string' || !value.trim()) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required and must be a non-empty string.`,
                })
            }
        }

        // 2. String length validation
        const maxLengths = {
            templateId: 100,
            previewPath: 500,
            title: 150,
            category: 100,
            description: 2000,
            thumbnail: 500,
        }

        for (const [field, maxLength] of Object.entries(maxLengths)) {
            if (requiredFields[field].trim().length > maxLength) {
                return res.status(400).json({
                    success: false,
                    message: `${field} cannot exceed ${maxLength} characters.`,
                })
            }
        }

        // 3. Price validation (price is in rupees)
        if (
            typeof price !== 'number' ||
            !Number.isFinite(price) ||
            price < 0 ||
            price > 10000000
        ) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a valid non-negative number.',
            })
        }

        // 4. Optional field validation
        if (
            isActive !== undefined &&
            typeof isActive !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'isActive must be a boolean.',
            })
        }

        if (
            sortOrder !== undefined &&
            (
                typeof sortOrder !== 'number' ||
                !Number.isSafeInteger(sortOrder) ||
                sortOrder < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'sortOrder must be a non-negative integer.',
            })
        }

        // 5. Occasion validation
        let validatedOccasion

        if (occasion !== undefined) {
            if (
                !occasion ||
                typeof occasion !== 'object' ||
                Array.isArray(occasion)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Occasion must be a valid object.',
                })
            }

            const allowedOccasionFields = [
                'title',
                'description',
                'icon',
                'showDate',
            ]

            const invalidFields = Object.keys(occasion).filter(
                key => !allowedOccasionFields.includes(key)
            )

            if (invalidFields.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid occasion fields: ${invalidFields.join(', ')}`,
                })
            }

            for (const field of ['title', 'description', 'icon']) {
                if (
                    occasion[field] !== undefined &&
                    (
                        typeof occasion[field] !== 'string' ||
                        occasion[field].trim().length > 200
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: `Occasion ${field} must be a string with maximum 200 characters.`,
                    })
                }
            }

            if (
                occasion.showDate !== undefined &&
                typeof occasion.showDate !== 'boolean'
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Occasion showDate must be a boolean.',
                })
            }

            validatedOccasion = {
                ...(occasion.title !== undefined && {
                    title: occasion.title.trim(),
                }),
                ...(occasion.description !== undefined && {
                    description: occasion.description.trim(),
                }),
                ...(occasion.icon !== undefined && {
                    icon: occasion.icon.trim(),
                }),
                ...(occasion.showDate !== undefined && {
                    showDate: occasion.showDate,
                }),
            }
        }

        // 6. Check duplicate templateId
        const normalizedTemplateId = templateId.trim()

        const existingTemplate = await GiftTemplate.findOne({
            templateId: normalizedTemplateId,
        }).select('_id')

        if (existingTemplate) {
            return res.status(409).json({
                success: false,
                message: 'Template ID already exists.',
            })
        }

        // 7. Create template
        const templateData = {
            templateId: normalizedTemplateId,
            previewPath: previewPath.trim(),
            title: title.trim(),
            category: category.trim(),
            description: description.trim(),
            price,
            thumbnail: thumbnail.trim(),
            ...(validatedOccasion !== undefined && {
                occasion: validatedOccasion,
            }),
            isActive: isActive ?? true,
            sortOrder: sortOrder ?? 0,
        }

        const newTemplate = await GiftTemplate.create(templateData)

        return res.status(201).json({
            success: true,
            message: 'Template created successfully.',
            template: newTemplate,
        })
    } catch (error) {
        // Unique index duplicate key error
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Template ID already exists.',
            })
        }

        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid template data.',
            })
        }

        console.error('Admin Create Template Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to create template.',
        })
    }
}

// Admin: Update an existing gift template
export const updateAdminTemplate = async (req, res) => {
    try {
        const { id } = req.params

        // 1. Validate MongoDB ID
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid template ID.',
            })
        }

        // 2. Allowed fields
        const allowedFields = [
            'previewPath',
            'title',
            'category',
            'description',
            'price',
            'thumbnail',
            'occasion',
            'isActive',
            'sortOrder',
        ]

        const body = req.body

        if (
            !body ||
            typeof body !== 'object' ||
            Array.isArray(body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Request body must be a valid object.',
            })
        }

        const receivedFields = Object.keys(body)

        if (receivedFields.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one field is required for update.',
            })
        }

        // 3. Reject unknown fields and templateId changes
        const invalidFields = receivedFields.filter(
            field => !allowedFields.includes(field)
        )

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `These fields cannot be updated: ${invalidFields.join(', ')}`,
            })
        }

        // 4. Check template exists
        const existingTemplate = await GiftTemplate.findById(id).select('_id')

        if (!existingTemplate) {
            return res.status(404).json({
                success: false,
                message: 'Template not found.',
            })
        }

        // 5. Build update object
        const updateData = {}

        const stringLimits = {
            previewPath: 500,
            title: 150,
            category: 100,
            description: 2000,
            thumbnail: 500,
        }

        for (const [field, maxLength] of Object.entries(stringLimits)) {
            if (body[field] !== undefined) {
                if (
                    typeof body[field] !== 'string' ||
                    !body[field].trim() ||
                    body[field].trim().length > maxLength
                ) {
                    return res.status(400).json({
                        success: false,
                        message: `${field} must be a non-empty string with maximum ${maxLength} characters.`,
                    })
                }

                updateData[field] = body[field].trim()
            }
        }

        // 6. Price validation
        if (body.price !== undefined) {
            if (
                typeof body.price !== 'number' ||
                !Number.isFinite(body.price) ||
                body.price < 0 ||
                body.price > 10000000
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Price must be a valid non-negative number.',
                })
            }

            updateData.price = body.price
        }

        // 7. isActive validation
        if (body.isActive !== undefined) {
            if (typeof body.isActive !== 'boolean') {
                return res.status(400).json({
                    success: false,
                    message: 'isActive must be a boolean.',
                })
            }

            updateData.isActive = body.isActive
        }

        // 8. sortOrder validation
        if (body.sortOrder !== undefined) {
            if (
                typeof body.sortOrder !== 'number' ||
                !Number.isSafeInteger(body.sortOrder) ||
                body.sortOrder < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'sortOrder must be a non-negative integer.',
                })
            }

            updateData.sortOrder = body.sortOrder
        }

        // 9. Occasion validation
        if (body.occasion !== undefined) {
            const occasion = body.occasion

            if (
                !occasion ||
                typeof occasion !== 'object' ||
                Array.isArray(occasion)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Occasion must be a valid object.',
                })
            }

            const allowedOccasionFields = [
                'title',
                'description',
                'icon',
                'showDate',
            ]

            const occasionFields = Object.keys(occasion)

            if (occasionFields.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'At least one occasion field is required.',
                })
            }

            const invalidOccasionFields = occasionFields.filter(
                field => !allowedOccasionFields.includes(field)
            )

            if (invalidOccasionFields.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid occasion fields: ${invalidOccasionFields.join(', ')}`,
                })
            }

            for (const field of ['title', 'description', 'icon']) {
                if (occasion[field] !== undefined) {
                    if (
                        typeof occasion[field] !== 'string' ||
                        occasion[field].trim().length > 200
                    ) {
                        return res.status(400).json({
                            success: false,
                            message: `Occasion ${field} must be a string with maximum 200 characters.`,
                        })
                    }

                    updateData[`occasion.${field}`] = occasion[field].trim()
                }
            }

            if (occasion.showDate !== undefined) {
                if (typeof occasion.showDate !== 'boolean') {
                    return res.status(400).json({
                        success: false,
                        message: 'Occasion showDate must be a boolean.',
                    })
                }

                updateData['occasion.showDate'] = occasion.showDate
            }
        }

        // 10. Update template
        const updatedTemplate = await GiftTemplate.findByIdAndUpdate(
            id,
            { $set: updateData },
            {
                returnDocument: 'after',
                runValidators: true,
            }
        )

        if (!updatedTemplate) {
            return res.status(404).json({
                success: false,
                message: 'Template not found.',
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Template updated successfully.',
            template: updatedTemplate,
        })
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid template data.',
            })
        }

        console.error('Admin Update Template Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to update template.',
        })
    }
}

// Admin: Delete a gift template
export const deleteAdminTemplate = async (req, res) => {
    try {
        const { id } = req.params

        // 1. Validate MongoDB ID
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid template ID.',
            })
        }

        // 2. Find template
        const template = await GiftTemplate.findById(id).select(
            '_id templateId title'
        )

        if (!template) {
            return res.status(404).json({
                success: false,
                message: 'Template not found.',
            })
        }

        // 3. Check whether any gift uses this template
        const existingGift = await Gift.exists({
            templateId: template.templateId,
        })

        if (existingGift) {
            return res.status(409).json({
                success: false,
                message:
                    'This template cannot be deleted because existing gifts are using it. Deactivate it instead.',
            })
        }

        // 4. Delete template
        await GiftTemplate.deleteOne({
            _id: template._id,
        })

        return res.status(200).json({
            success: true,
            message: 'Template deleted successfully.',
            deletedTemplate: {
                id: template._id,
                templateId: template.templateId,
                title: template.title,
            },
        })
    } catch (error) {
        console.error('Admin Delete Template Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to delete template.',
        })
    }
}

// Admin: Activate or deactivate a gift template
export const toggleAdminTemplateStatus = async (req, res) => {
    try {
        const { id } = req.params
        const { isActive } = req.body

        // 1. Validate MongoDB ID
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid template ID.',
            })
        }

        // 2. Validate isActive
        if (typeof isActive !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'isActive must be a boolean.',
            })
        }

        // 3. Find template
        const template = await GiftTemplate.findById(id)

        if (!template) {
            return res.status(404).json({
                success: false,
                message: 'Template not found.',
            })
        }

        // 4. Update only active status
        template.isActive = isActive
        await template.save()

        return res.status(200).json({
            success: true,
            message: `Template ${isActive ? 'activated' : 'deactivated'} successfully.`,
            template: {
                _id: template._id,
                templateId: template.templateId,
                title: template.title,
                isActive: template.isActive,
            },
        })
    } catch (error) {
        console.error('Admin Toggle Template Status Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to update template status.',
        })
    }
}

// Admin: Get all payments with search, filters and pagination
export const getAdminPayments = async (req, res) => {
    try {
        // 1. Pagination
        const page = Number(req.query.page ?? 1)
        const limit = Number(req.query.limit ?? 10)

        if (
            !Number.isSafeInteger(page) ||
            !Number.isSafeInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100 ||
            page * limit > Number.MAX_SAFE_INTEGER
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid pagination values.',
            })
        }

        // 2. Search and filters
        const search = String(req.query.search || '').trim()
        const status = String(req.query.status || '').trim()
        const fromDate = req.query.fromDate
        const toDate = req.query.toDate

        if (search.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Search query is too long.',
            })
        }

        const allowedStatuses = ['created', 'paid', 'failed']

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment status.',
            })
        }

        // 3. Validate date filters
        const dateFilter = {}

        if (fromDate !== undefined) {
            const parsedFromDate = new Date(fromDate)

            if (
                typeof fromDate !== 'string' ||
                !fromDate.trim() ||
                Number.isNaN(parsedFromDate.getTime())
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid fromDate.',
                })
            }

            dateFilter.$gte = parsedFromDate
        }

        if (toDate !== undefined) {
            const parsedToDate = new Date(toDate)

            if (
                typeof toDate !== 'string' ||
                !toDate.trim() ||
                Number.isNaN(parsedToDate.getTime())
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid toDate.',
                })
            }

            dateFilter.$lte = parsedToDate
        }

        if (
            dateFilter.$gte &&
            dateFilter.$lte &&
            dateFilter.$gte > dateFilter.$lte
        ) {
            return res.status(400).json({
                success: false,
                message: 'fromDate cannot be later than toDate.',
            })
        }

        // 4. Build database filter
        const filter = {}

        if (status) {
            filter.status = status
        }

        if (Object.keys(dateFilter).length > 0) {
            filter.createdAt = dateFilter
        }

        // 5. Search customer, gift and Razorpay IDs
        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            )

            const regex = new RegExp(escapedSearch, 'i')

            const [matchedUsers, matchedGifts] = await Promise.all([
                User.find({
                    $or: [
                        { name: regex },
                        { email: regex },
                    ],
                })
                    .select('_id')
                    .lean(),

                Gift.find({
                    $or: [
                        { yourName: regex },
                        { recipientName: regex },
                    ],
                })
                    .select('_id')
                    .lean(),
            ])

            const searchConditions = [
                { razorpayOrderId: regex },
                { razorpayPaymentId: regex },
            ]

            if (matchedUsers.length > 0) {
                searchConditions.push({
                    userId: {
                        $in: matchedUsers.map(user => user._id),
                    },
                })
            }

            if (matchedGifts.length > 0) {
                searchConditions.push({
                    giftId: {
                        $in: matchedGifts.map(gift => gift._id),
                    },
                })
            }

            filter.$or = searchConditions
        }

        // 6. Fetch payments
        const skip = (page - 1) * limit

        const [payments, totalPayments] = await Promise.all([
            Payment.find(filter)
                .select(
                    'userId giftId razorpayOrderId razorpayPaymentId amount currency status createdAt updatedAt'
                )
                .populate('userId', 'name email')
                .populate(
                    'giftId',
                    'yourName recipientName templateId giftStatus paymentStatus'
                )
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            Payment.countDocuments(filter),
        ])

        // 7. Convert paise into rupees
        const formattedPayments = payments.map(payment => ({
            ...payment,
            amountInRupees: payment.amount / 100,
        }))

        // 8. Pagination
        const totalPages = Math.ceil(totalPayments / limit)

        return res.status(200).json({
            success: true,
            payments: formattedPayments,
            pagination: {
                currentPage: page,
                limit,
                totalPayments,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
        })
    } catch (error) {
        console.error('Admin Payments Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch payments.',
        })
    }
}

// Admin: Get details of a single payment
export const getAdminPaymentDetails = async (req, res) => {
    try {
        const { id } = req.params

        // 1. Validate MongoDB ID
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment ID.',
            })
        }

        // 2. Find payment with customer and gift details
        const payment = await Payment.findById(id)
            .select(
                'userId giftId razorpayOrderId razorpayPaymentId amount currency status createdAt updatedAt'
            )
            .populate('userId', 'name email isEmailVerified')
            .populate(
                'giftId',
                'yourName recipientName message templateId paymentStatus giftStatus expiresAt createdAt'
            )
            .lean()

        // 3. Check payment exists
        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found.',
            })
        }

        // 4. Format amount
        const formattedPayment = {
            ...payment,
            amountInRupees: payment.amount / 100,
        }

        return res.status(200).json({
            success: true,
            payment: formattedPayment,
        })
    } catch (error) {
        console.error('Admin Payment Details Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch payment details.',
        })
    }
}

// Admin: Get overall payment and revenue summary
export const getAdminRevenueSummary = async (req, res) => {
    try {
        // 1. Count payments by status and calculate paid revenue
        const [
            totalPayments,
            successfulPayments,
            pendingPayments,
            failedPayments,
            revenueResult,
        ] = await Promise.all([
            Payment.countDocuments(),

            Payment.countDocuments({ status: 'paid' }),

            Payment.countDocuments({ status: 'created' }),

            Payment.countDocuments({ status: 'failed' }),

            Payment.aggregate([
                {
                    $match: {
                        status: 'paid',
                    },
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: '$amount' },
                        totalPaidAmount: { $sum: 1 },
                    },
                },
            ]),
        ])

        // 2. Convert paise into rupees
        const totalRevenueInPaise =
            revenueResult[0]?.totalRevenue || 0

        const totalRevenue = totalRevenueInPaise / 100

        // 3. Calculate average payment
        const averagePayment =
            successfulPayments > 0
                ? totalRevenue / successfulPayments
                : 0

        // 4. Send response
        return res.status(200).json({
            success: true,
            revenueSummary: {
                totalPayments,
                successfulPayments,
                pendingPayments,
                failedPayments,
                totalRevenue,
                averagePayment: Number(averagePayment.toFixed(2)),
                currency: 'INR',
            },
        })
    } catch (error) {
        console.error('Admin Revenue Summary Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch revenue summary.',
        })
    }
}

// Admin: Get monthly revenue report
export const getAdminMonthlyRevenue = async (req, res) => {
    try {
        // 1. Validate months query
        const months = Number(req.query.months ?? 6)

        if (
            !Number.isSafeInteger(months) ||
            months < 1 ||
            months > 24
        ) {
            return res.status(400).json({
                success: false,
                message: 'Months must be between 1 and 24.',
            })
        }

        // 2. Calculate date range
        const now = new Date()

        const startDate = new Date(
            now.getFullYear(),
            now.getMonth() - (months - 1),
            1
        )

        // 3. Aggregate paid payments month-wise
        const monthlyData = await Payment.aggregate([
            {
                $match: {
                    status: 'paid',
                    createdAt: {
                        $gte: startDate,
                        $lte: now,
                    },
                },
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                    },
                    totalRevenue: {
                        $sum: '$amount',
                    },
                    successfulPayments: {
                        $sum: 1,
                    },
                },
            },
            {
                $sort: {
                    '_id.year': 1,
                    '_id.month': 1,
                },
            },
        ])

        // 4. Convert aggregation result into a lookup map
        const revenueMap = new Map()

        for (const item of monthlyData) {
            const monthKey = `${item._id.year}-${String(
                item._id.month
            ).padStart(2, '0')}`

            revenueMap.set(monthKey, {
                revenue: item.totalRevenue / 100,
                successfulPayments: item.successfulPayments,
            })
        }

        // 5. Include months with zero revenue
        const report = []

        for (let i = 0; i < months; i++) {
            const date = new Date(
                now.getFullYear(),
                now.getMonth() - i,
                1
            )

            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const monthKey = `${year}-${month}`

            const data = revenueMap.get(monthKey)

            report.push({
                month: monthKey,
                revenue: data?.revenue ?? 0,
                successfulPayments: data?.successfulPayments ?? 0,
            })
        }

        // 6. Return chronological report
        report.reverse()

        const totalRevenue = report.reduce(
            (sum, item) => sum + item.revenue,
            0
        )

        const totalSuccessfulPayments = report.reduce(
            (sum, item) => sum + item.successfulPayments,
            0
        )

        return res.status(200).json({
            success: true,
            monthlyRevenue: {
                months,
                currency: 'INR',
                totalRevenue,
                totalSuccessfulPayments,
                report,
            },
        })
    } catch (error) {
        console.error('Admin Monthly Revenue Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch monthly revenue.',
        })
    }
}

// Admin: Get analytics overview for a selected date range
export const getAdminAnalyticsOverview = async (req, res) => {
    try {
        const { fromDate, toDate } = req.query

        // 1. Validate date format
        const isValidDate = (value) => {
            if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                return false
            }

            const date = new Date(`${value}T00:00:00.000Z`)

            return (
                !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value
            )
        }

        if (
            (fromDate !== undefined && !isValidDate(fromDate)) ||
            (toDate !== undefined && !isValidDate(toDate))
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dates must be valid YYYY-MM-DD values.',
            })
        }

        // 2. Default date range: last 30 days including today
        const now = new Date()

        const today = new Date(
            Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth(),
                now.getUTCDate()
            )
        )

        const defaultStart = new Date(today)
        defaultStart.setUTCDate(defaultStart.getUTCDate() - 29)

        const startDate = fromDate
            ? new Date(`${fromDate}T00:00:00.000Z`)
            : defaultStart

        // Exclusive end date: includes the complete selected toDate
        const endDate = toDate
            ? new Date(`${toDate}T00:00:00.000Z`)
            : new Date(today)

        if (toDate) {
            endDate.setUTCDate(endDate.getUTCDate() + 1)
        } else {
            endDate.setUTCDate(endDate.getUTCDate() + 1)
        }

        if (startDate >= endDate) {
            return res.status(400).json({
                success: false,
                message: 'fromDate must be earlier than or equal to toDate.',
            })
        }

        const rangeInDays = (endDate - startDate) / (1000 * 60 * 60 * 24)

        if (rangeInDays > 366) {
            return res.status(400).json({
                success: false,
                message: 'Date range cannot exceed 366 days.',
            })
        }

        // 3. Common date filter
        const dateFilter = {
            createdAt: {
                $gte: startDate,
                $lt: endDate,
            },
        }

        // 4. Fetch analytics in parallel
        const [
            totalUsers,
            totalGifts,
            paymentStats,
        ] = await Promise.all([
            User.countDocuments(dateFilter),

            Gift.countDocuments(dateFilter),

            Payment.aggregate([
                {
                    $match: dateFilter,
                },
                {
                    $group: {
                        _id: '$status',
                        totalPayments: { $sum: 1 },
                        totalAmount: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$status', 'paid'] },
                                    '$amount',
                                    0,
                                ],
                            },
                        },
                    },
                },
            ]),
        ])

        // 5. Prepare payment statistics
        const paymentSummary = {
            totalPayments: 0,
            successfulPayments: 0,
            pendingPayments: 0,
            failedPayments: 0,
            totalRevenue: 0,
        }

        for (const item of paymentStats) {
            paymentSummary.totalPayments += item.totalPayments

            if (item._id === 'paid') {
                paymentSummary.successfulPayments = item.totalPayments
                paymentSummary.totalRevenue = item.totalAmount / 100
            }

            if (item._id === 'created') {
                paymentSummary.pendingPayments = item.totalPayments
            }

            if (item._id === 'failed') {
                paymentSummary.failedPayments = item.totalPayments
            }
        }

        // 6. Calculate average successful payment
        const averageOrderValue =
            paymentSummary.successfulPayments > 0
                ? paymentSummary.totalRevenue /
                paymentSummary.successfulPayments
                : 0

        // 7. Return analytics
        return res.status(200).json({
            success: true,
            period: {
                fromDate: startDate.toISOString().slice(0, 10),
                toDate: new Date(endDate.getTime() - 1)
                    .toISOString()
                    .slice(0, 10),
            },
            analytics: {
                totalUsers,
                totalGifts,
                ...paymentSummary,
                averageOrderValue: Number(averageOrderValue.toFixed(2)),
                currency: 'INR',
            },
        })
    } catch (error) {
        console.error('Admin Analytics Overview Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch analytics overview.',
        })
    }
}

// Admin: Get daily or monthly revenue trend
export const getAdminRevenueTrend = async (req, res) => {
    try {
        // 1. Validate period
        const period = req.query.period || 'daily'

        if (!['daily', 'monthly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Period must be daily or monthly.',
            })
        }

        // 2. Validate range
        const range = Number(req.query.range ?? (period === 'daily' ? 30 : 12))

        const maxRange = period === 'daily' ? 90 : 24

        if (
            !Number.isSafeInteger(range) ||
            range < 1 ||
            range > maxRange
        ) {
            return res.status(400).json({
                success: false,
                message: `Range must be between 1 and ${maxRange}.`,
            })
        }

        // 3. Calculate date range using UTC
        const now = new Date()

        const today = new Date(
            Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth(),
                now.getUTCDate()
            )
        )

        let startDate

        if (period === 'daily') {
            startDate = new Date(today)
            startDate.setUTCDate(startDate.getUTCDate() - (range - 1))
        } else {
            startDate = new Date(
                Date.UTC(
                    today.getUTCFullYear(),
                    today.getUTCMonth() - (range - 1),
                    1
                )
            )
        }

        const endDate = new Date(today)
        endDate.setUTCDate(endDate.getUTCDate() + 1)

        // 4. Aggregate successful payments
        const revenueData = await Payment.aggregate([
            {
                $match: {
                    status: 'paid',
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate,
                    },
                },
            },
            {
                $group: {
                    _id:
                        period === 'daily'
                            ? {
                                year: { $year: '$createdAt' },
                                month: { $month: '$createdAt' },
                                day: { $dayOfMonth: '$createdAt' },
                            }
                            : {
                                year: { $year: '$createdAt' },
                                month: { $month: '$createdAt' },
                            },

                    totalRevenue: { $sum: '$amount' },
                    successfulPayments: { $sum: 1 },
                },
            },
            {
                $sort: {
                    '_id.year': 1,
                    '_id.month': 1,
                    ...(period === 'daily' && { '_id.day': 1 }),
                },
            },
        ])

        // 5. Create lookup map
        const revenueMap = new Map()

        for (const item of revenueData) {
            const key =
                period === 'daily'
                    ? `${item._id.year}-${String(item._id.month).padStart(2, '0')}-${String(item._id.day).padStart(2, '0')}`
                    : `${item._id.year}-${String(item._id.month).padStart(2, '0')}`

            revenueMap.set(key, {
                revenue: item.totalRevenue / 100,
                successfulPayments: item.successfulPayments,
            })
        }

        // 6. Generate all dates/months, including zero-revenue periods
        const trend = []

        for (let i = 0; i < range; i++) {
            let date
            let key

            if (period === 'daily') {
                date = new Date(startDate)
                date.setUTCDate(date.getUTCDate() + i)

                key = date.toISOString().slice(0, 10)
            } else {
                date = new Date(
                    Date.UTC(
                        startDate.getUTCFullYear(),
                        startDate.getUTCMonth() + i,
                        1
                    )
                )

                key = `${date.getUTCFullYear()}-${String(
                    date.getUTCMonth() + 1
                ).padStart(2, '0')}`
            }

            const data = revenueMap.get(key)

            trend.push({
                period: key,
                revenue: data?.revenue ?? 0,
                successfulPayments: data?.successfulPayments ?? 0,
            })
        }

        // 7. Calculate totals
        const totalRevenue = trend.reduce(
            (sum, item) => sum + item.revenue,
            0
        )

        const totalSuccessfulPayments = trend.reduce(
            (sum, item) => sum + item.successfulPayments,
            0
        )

        return res.status(200).json({
            success: true,
            revenueTrend: {
                period,
                range,
                currency: 'INR',
                totalRevenue,
                totalSuccessfulPayments,
                trend,
            },
        })
    } catch (error) {
        console.error('Admin Revenue Trend Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch revenue trend.',
        })
    }
}

// Admin: Get template performance analytics
export const getAdminTemplatePerformance = async (req, res) => {
    try {
        // 1. Validate limit
        const limit = Number(req.query.limit ?? 20)

        if (
            !Number.isSafeInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Limit must be between 1 and 100.',
            })
        }

        // 2. Aggregate gifts template-wise
        const [templates, giftStats] = await Promise.all([
            GiftTemplate.find()
                .select('templateId title category price thumbnail isActive')
                .lean(),

            Gift.aggregate([
                {
                    $group: {
                        _id: '$templateId',

                        totalGifts: {
                            $sum: 1,
                        },

                        paidGifts: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$paymentStatus', 'paid'] },
                                    1,
                                    0,
                                ],
                            },
                        },

                        pendingGifts: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$paymentStatus', 'pending'] },
                                    1,
                                    0,
                                ],
                            },
                        },

                        failedGifts: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$paymentStatus', 'failed'] },
                                    1,
                                    0,
                                ],
                            },
                        },

                        activeGifts: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$giftStatus', 'active'] },
                                    1,
                                    0,
                                ],
                            },
                        },

                        expiredGifts: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$giftStatus', 'expired'] },
                                    1,
                                    0,
                                ],
                            },
                        },
                    },
                },
            ]),
        ])

        // 3. Create lookup map
        const statsMap = new Map(
            giftStats.map(item => [item._id, item])
        )

        // 4. Include templates with zero gifts
        const performance = templates.map(template => {
            const stats = statsMap.get(template.templateId)

            return {
                ...template,

                totalGifts: stats?.totalGifts ?? 0,
                paidGifts: stats?.paidGifts ?? 0,
                pendingGifts: stats?.pendingGifts ?? 0,
                failedGifts: stats?.failedGifts ?? 0,
                activeGifts: stats?.activeGifts ?? 0,
                expiredGifts: stats?.expiredGifts ?? 0,
            }
        })

        // 5. Sort by most-used templates
        performance.sort((a, b) => {
            if (b.totalGifts !== a.totalGifts) {
                return b.totalGifts - a.totalGifts
            }

            return a.title.localeCompare(b.title)
        })

        // 6. Apply limit
        const result = performance.slice(0, limit)

        // 7. Calculate overall totals
        const totals = performance.reduce(
            (acc, item) => {
                acc.totalGifts += item.totalGifts
                acc.paidGifts += item.paidGifts
                acc.pendingGifts += item.pendingGifts
                acc.failedGifts += item.failedGifts
                acc.activeGifts += item.activeGifts
                acc.expiredGifts += item.expiredGifts

                return acc
            },
            {
                totalGifts: 0,
                paidGifts: 0,
                pendingGifts: 0,
                failedGifts: 0,
                activeGifts: 0,
                expiredGifts: 0,
            }
        )

        return res.status(200).json({
            success: true,
            totals,
            totalTemplates: templates.length,
            returnedTemplates: result.length,
            performance: result,
        })
    } catch (error) {
        console.error('Admin Template Performance Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch template performance.',
        })
    }
}

// Admin: Get user and gift growth analytics
export const getAdminGrowthTrend = async (req, res) => {
    try {
        // 1. Validate period
        const period = req.query.period || 'daily'

        if (!['daily', 'monthly'].includes(period)) {
            return res.status(400).json({
                success: false,
                message: 'Period must be daily or monthly.',
            })
        }

        // 2. Validate range
        const range = Number(req.query.range ?? (period === 'daily' ? 30 : 12))
        const maxRange = period === 'daily' ? 90 : 24

        if (
            !Number.isSafeInteger(range) ||
            range < 1 ||
            range > maxRange
        ) {
            return res.status(400).json({
                success: false,
                message: `Range must be between 1 and ${maxRange}.`,
            })
        }

        // 3. Calculate UTC date range
        const now = new Date()

        const today = new Date(
            Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth(),
                now.getUTCDate()
            )
        )

        let startDate

        if (period === 'daily') {
            startDate = new Date(today)
            startDate.setUTCDate(startDate.getUTCDate() - (range - 1))
        } else {
            startDate = new Date(
                Date.UTC(
                    today.getUTCFullYear(),
                    today.getUTCMonth() - (range - 1),
                    1
                )
            )
        }

        const endDate = new Date(today)
        endDate.setUTCDate(endDate.getUTCDate() + 1)

        // 4. Aggregate users and gifts in parallel
        const [userGrowth, giftGrowth] = await Promise.all([
            User.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: startDate,
                            $lt: endDate,
                        },
                    },
                },
                {
                    $group: {
                        _id:
                            period === 'daily'
                                ? {
                                    year: { $year: '$createdAt' },
                                    month: { $month: '$createdAt' },
                                    day: { $dayOfMonth: '$createdAt' },
                                }
                                : {
                                    year: { $year: '$createdAt' },
                                    month: { $month: '$createdAt' },
                                },
                        total: { $sum: 1 },
                    },
                },
            ]),

            Gift.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: startDate,
                            $lt: endDate,
                        },
                    },
                },
                {
                    $group: {
                        _id:
                            period === 'daily'
                                ? {
                                    year: { $year: '$createdAt' },
                                    month: { $month: '$createdAt' },
                                    day: { $dayOfMonth: '$createdAt' },
                                }
                                : {
                                    year: { $year: '$createdAt' },
                                    month: { $month: '$createdAt' },
                                },
                        total: { $sum: 1 },
                    },
                },
            ]),
        ])

        // 5. Convert aggregation results into lookup maps
        const createGrowthMap = (data) => {
            const map = new Map()

            for (const item of data) {
                const key =
                    period === 'daily'
                        ? `${item._id.year}-${String(item._id.month).padStart(2, '0')}-${String(item._id.day).padStart(2, '0')}`
                        : `${item._id.year}-${String(item._id.month).padStart(2, '0')}`

                map.set(key, item.total)
            }

            return map
        }

        const userMap = createGrowthMap(userGrowth)
        const giftMap = createGrowthMap(giftGrowth)

        // 6. Generate all periods, including zero-count periods
        const trend = []

        for (let i = 0; i < range; i++) {
            let date
            let key

            if (period === 'daily') {
                date = new Date(startDate)
                date.setUTCDate(date.getUTCDate() + i)

                key = date.toISOString().slice(0, 10)
            } else {
                date = new Date(
                    Date.UTC(
                        startDate.getUTCFullYear(),
                        startDate.getUTCMonth() + i,
                        1
                    )
                )

                key = `${date.getUTCFullYear()}-${String(
                    date.getUTCMonth() + 1
                ).padStart(2, '0')}`
            }

            trend.push({
                period: key,
                newUsers: userMap.get(key) ?? 0,
                newGifts: giftMap.get(key) ?? 0,
            })
        }

        // 7. Calculate totals
        const totals = trend.reduce(
            (acc, item) => {
                acc.newUsers += item.newUsers
                acc.newGifts += item.newGifts
                return acc
            },
            {
                newUsers: 0,
                newGifts: 0,
            }
        )

        return res.status(200).json({
            success: true,
            growthTrend: {
                period,
                range,
                totals,
                trend,
            },
        })
    } catch (error) {
        console.error('Admin Growth Trend Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch growth analytics.',
        })
    }
}

// Admin: Get gift conversion analytics
export const getAdminGiftConversion = async (req, res) => {
    try {
        const { fromDate, toDate } = req.query

        // 1. Validate date format
        const isValidDate = (value) => {
            if (
                typeof value !== 'string' ||
                !/^\d{4}-\d{2}-\d{2}$/.test(value)
            ) {
                return false
            }

            const date = new Date(`${value}T00:00:00.000Z`)

            return (
                !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value
            )
        }

        if (
            (fromDate !== undefined && !isValidDate(fromDate)) ||
            (toDate !== undefined && !isValidDate(toDate))
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dates must be valid YYYY-MM-DD values.',
            })
        }

        // 2. Default range: Last 30 days including today
        const now = new Date()

        const today = new Date(
            Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth(),
                now.getUTCDate()
            )
        )

        const defaultStart = new Date(today)
        defaultStart.setUTCDate(defaultStart.getUTCDate() - 29)

        const startDate = fromDate
            ? new Date(`${fromDate}T00:00:00.000Z`)
            : defaultStart

        const endDate = toDate
            ? new Date(`${toDate}T00:00:00.000Z`)
            : new Date(today)

        endDate.setUTCDate(endDate.getUTCDate() + 1)

        if (startDate >= endDate) {
            return res.status(400).json({
                success: false,
                message: 'fromDate must be earlier than or equal to toDate.',
            })
        }

        const rangeInDays =
            (endDate - startDate) / (1000 * 60 * 60 * 24)

        if (rangeInDays > 366) {
            return res.status(400).json({
                success: false,
                message: 'Date range cannot exceed 366 days.',
            })
        }

        // 3. Aggregate gifts by payment and gift status
        const result = await Gift.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate,
                    },
                },
            },
            {
                $group: {
                    _id: null,

                    totalGifts: { $sum: 1 },

                    paidGifts: {
                        $sum: {
                            $cond: [
                                { $eq: ['$paymentStatus', 'paid'] },
                                1,
                                0,
                            ],
                        },
                    },

                    pendingGifts: {
                        $sum: {
                            $cond: [
                                { $eq: ['$paymentStatus', 'pending'] },
                                1,
                                0,
                            ],
                        },
                    },

                    failedGifts: {
                        $sum: {
                            $cond: [
                                { $eq: ['$paymentStatus', 'failed'] },
                                1,
                                0,
                            ],
                        },
                    },

                    activeGifts: {
                        $sum: {
                            $cond: [
                                { $eq: ['$giftStatus', 'active'] },
                                1,
                                0,
                            ],
                        },
                    },

                    expiredGifts: {
                        $sum: {
                            $cond: [
                                { $eq: ['$giftStatus', 'expired'] },
                                1,
                                0,
                            ],
                        },
                    },

                    draftGifts: {
                        $sum: {
                            $cond: [
                                { $eq: ['$giftStatus', 'draft'] },
                                1,
                                0,
                            ],
                        },
                    },
                },
            },
        ])

        // 4. Handle empty results
        const stats = result[0] || {
            totalGifts: 0,
            paidGifts: 0,
            pendingGifts: 0,
            failedGifts: 0,
            activeGifts: 0,
            expiredGifts: 0,
            draftGifts: 0,
        }

        // 5. Calculate conversion rate
        const conversionRate =
            stats.totalGifts > 0
                ? (stats.paidGifts / stats.totalGifts) * 100
                : 0

        // 6. Return response
        return res.status(200).json({
            success: true,

            period: {
                fromDate: startDate.toISOString().slice(0, 10),
                toDate: new Date(endDate.getTime() - 1)
                    .toISOString()
                    .slice(0, 10),
            },

            giftConversion: {
                ...stats,
                conversionRate: Number(conversionRate.toFixed(2)),
            },
        })
    } catch (error) {
        console.error('Admin Gift Conversion Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch gift conversion analytics.',
        })
    }
}

// Get logged-in admin's profile
export const getAdminProfile = async (req, res) => {
    try {
        const admin = await User.findById(req.userId)
            .select('name email role isEmailVerified createdAt')

        if (!admin || admin.role !== 'admin') {
            return res.status(404).json({
                success: false,
                message: 'Admin not found.',
            })
        }

        return res.status(200).json({
            success: true,
            profile: admin,
        })
    } catch (error) {
        console.error('Get Admin Profile Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch admin profile.',
        })
    }
}

// Update logged-in admin's profile
export const updateAdminProfile = async (req, res) => {
    try {
        const { name } = req.body

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Valid name is required.',
            })
        }

        const trimmedName = name.trim()

        if (trimmedName.length < 2 || trimmedName.length > 50) {
            return res.status(400).json({
                success: false,
                message: 'Name must be between 2 and 50 characters.',
            })
        }

        const admin = await User.findOneAndUpdate(
            { _id: req.userId, role: 'admin' },
            { $set: { name: trimmedName } },
            {
                returnDocument: 'after',
                runValidators: true,
            }
        ).select('name email role isEmailVerified createdAt')

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found.',
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Admin profile updated successfully.',
            profile: admin,
        })
    } catch (error) {
        console.error('Update Admin Profile Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to update admin profile.',
        })
    }
}

// Change password of the logged-in admin
export const changeAdminPassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body || {}

        // 1. Validate request
        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            !currentPassword ||
            !newPassword
        ) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required.',
            })
        }

        // 2. Validate new password
        const passwordBytes = Buffer.byteLength(newPassword, 'utf8')

        if (
            newPassword.length < 8 ||
            passwordBytes > 72 ||
            !/[A-Z]/.test(newPassword) ||
            !/[a-z]/.test(newPassword) ||
            !/[0-9]/.test(newPassword) ||
            !/[^A-Za-z0-9]/.test(newPassword)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    'Password must contain uppercase, lowercase, number and special character, and be 8-72 bytes long.',
            })
        }

        // 3. Prevent using the same password
        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from current password.',
            })
        }

        // 4. Find admin and explicitly include hidden password
        const admin = await User.findOne({
            _id: req.userId,
            role: 'admin',
        }).select('+password +tokenVersion')

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found.',
            })
        }

        // 5. Verify current password
        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            admin.password
        )

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect.',
            })
        }

        // 6. Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12)

        // 7. Update password and invalidate old sessions
        admin.password = hashedPassword
        admin.tokenVersion += 1

        await admin.save()

        // 8. Clear current login cookie
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
        })

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully. Please login again.',
        })
    } catch (error) {
        console.error('Change Admin Password Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to change password.',
        })
    }
}

// Get platform settings; create default settings if not found
export const getAdminPlatformSettings = async (req, res) => {
    try {
        const settings = await PlatformSettings.findOneAndUpdate(
            { key: 'global' },
            {
                $setOnInsert: {
                    key: 'global',
                },
            },
            {
                returnDocument: 'after',
                upsert: true,
                setDefaultsOnInsert: true,
                runValidators: true,
            }
        )

        return res.status(200).json({
            success: true,
            settings,
        })
    } catch (error) {
        console.error('Get Platform Settings Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch platform settings.',
        })
    }
}

// Update admin platform settings
export const updateAdminPlatformSettings = async (req, res) => {
    try {
        // Validate request body
        const body = req.body

        if (
            !body ||
            typeof body !== 'object' ||
            Array.isArray(body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Request body must be a valid JSON object.',
            })
        }

        const {
            giftExpiryDays,
            maxPhotosPerGift,
            currency,
            maintenanceMode,
            supportEmail,
        } = body

        const allowedFields = [
            'giftExpiryDays',
            'maxPhotosPerGift',
            'currency',
            'maintenanceMode',
            'supportEmail',
        ]

        // Reject unknown fields
        const unknownFields = Object.keys(req.body).filter(
            (field) => !allowedFields.includes(field)
        )

        if (unknownFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Invalid fields: ${unknownFields.join(', ')}`,
            })
        }

        const updates = {}

        if (giftExpiryDays !== undefined) {
            if (
                !Number.isInteger(giftExpiryDays) ||
                giftExpiryDays < 1 ||
                giftExpiryDays > 365
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Gift expiry days must be between 1 and 365.',
                })
            }

            updates.giftExpiryDays = giftExpiryDays
        }

        if (maxPhotosPerGift !== undefined) {
            if (
                !Number.isInteger(maxPhotosPerGift) ||
                maxPhotosPerGift < 1 ||
                maxPhotosPerGift > 4
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Maximum photos must be between 1 and 4.',
                })
            }

            updates.maxPhotosPerGift = maxPhotosPerGift
        }

        if (currency !== undefined) {
            if (currency !== 'INR') {
                return res.status(400).json({
                    success: false,
                    message: 'Only INR currency is supported.',
                })
            }

            updates.currency = currency
        }

        if (maintenanceMode !== undefined) {
            if (typeof maintenanceMode !== 'boolean') {
                return res.status(400).json({
                    success: false,
                    message: 'Maintenance mode must be true or false.',
                })
            }

            updates.maintenanceMode = maintenanceMode
        }

        if (supportEmail !== undefined) {
            if (typeof supportEmail !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Support email must be a string.',
                })
            }

            const email = supportEmail.trim().toLowerCase()

            if (
                email.length > 254 ||
                (email !== '' &&
                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide a valid support email.',
                })
            }

            updates.supportEmail = email
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one valid setting to update.',
            })
        }

        const settings = await PlatformSettings.findOneAndUpdate(
            { key: 'global' },
            { $set: updates },
            {
                returnDocument: 'after',
                upsert: true,
                setDefaultsOnInsert: true,
                runValidators: true,
            }
        )

        return res.status(200).json({
            success: true,
            message: 'Platform settings updated successfully.',
            settings,
        })
    } catch (error) {
        console.error('Update Admin Platform Settings Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to update platform settings.',
        })
    }
}