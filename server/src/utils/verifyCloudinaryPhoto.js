
import cloudinary from '../config/cloudinary.js'

const verifyCloudinaryPhoto = async (publicId) => {
    if (
        typeof publicId !== 'string' ||
        !publicId.trim() ||
        !publicId.startsWith('digital-gifts/')
    ) {
        return null
    }

    try {
        const result = await cloudinary.api.resource(publicId, {
            resource_type: 'image',
        })

        if (
            !result ||
            typeof result.public_id !== 'string' ||
            result.public_id !== publicId ||
            !result.public_id.startsWith('digital-gifts/') ||
            !result.secure_url
        ) {
            return null
        }

        return {
            url: result.secure_url,
            publicId: result.public_id,
        }
    } catch (error) {
        if (error.http_code === 404) {
            return null
        }

        throw error
    }
}

export default verifyCloudinaryPhoto
