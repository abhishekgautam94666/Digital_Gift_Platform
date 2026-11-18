
import GiftTemplate from '../models/giftTemplate.model.js'

export const getAllGiftTemplates = async (req, res) => {
    try {
        const { category } = req.query

        const filter = {
            isActive: true,
        }

        if (category) {
            filter.category = {
                $regex: `^${category}$`,
                $options: 'i',
            }
        }

        const templates = await GiftTemplate.find(filter)
            .sort({ sortOrder: 1, createdAt: -1 })
            .select('-__v')

        return res.status(200).json({
            success: true,
            count: templates.length,
            templates,
        })
    } catch (error) {
        console.error('Get Gift Templates Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch gift templates',
        })
    }
}



export const getGiftTemplateById = async (req, res) => {
    try {
        const { templateId } = req.params

        const template = await GiftTemplate.findOne({
            templateId,
            isActive: true,
        }).select('-__v')

        if (!template) {
            return res.status(404).json({
                success: false,
                message: 'Gift template not found',
            })
        }

        return res.status(200).json({
            success: true,
            template,
        })
    } catch (error) {
        console.error('Get gift template error:', error)

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch gift template',
        })
    }
}
