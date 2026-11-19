
import cloudinary from '../config/cloudinary.js'

/**
 * Delete all photos belonging to an expired gift.
 * Accepts the photos array stored in the Gift document.
 */
const deleteGiftPhotos = async (photos) => {
    if (!Array.isArray(photos)) {
        throw new Error('Invalid gift photos data')
    }

    if (photos.length === 0) {
        return {
            success: true,
            deletedCount: 0,
        }
    }

    // Validate every publicId before making Cloudinary requests
    const publicIdsFromPhotos = photos.map((photo) => {
        const publicId = photo?.publicId

        if (typeof publicId !== 'string' || !publicId.trim()) {
            throw new Error('One or more photos have missing public IDs')
        }

        return publicId.trim()
    })

    // Remove duplicate publicIds safely
    const publicIds = [...new Set(publicIdsFromPhotos)]

    let deletedCount = 0

    // Delete photos sequentially
    for (const publicId of publicIds) {
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: 'image',
            invalidate: true,
        })

        if (!result || !['ok', 'not found'].includes(result.result)) {
            throw new Error(
                `Cloudinary deletion failed for ${publicId}: ${result?.result || 'Unknown response'}`
            )
        }

        deletedCount++
    }

    return {
        success: true,
        deletedCount,
    }
}

export default deleteGiftPhotos
