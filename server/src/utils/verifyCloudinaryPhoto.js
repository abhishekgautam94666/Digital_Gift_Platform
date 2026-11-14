
import cloudinary from '../config/cloudinary.js'

const verifyCloudinaryPhoto = async (publicId) => {
    try {
        const result = await cloudinary.api.resource(publicId)

        if (!result.public_id.startsWith('digital-gifts/')) {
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
