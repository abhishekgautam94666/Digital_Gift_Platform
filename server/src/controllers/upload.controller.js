
import uploadToCloudinary from '../utils/uploadToCloudinary.js'

export const uploadPhotos = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please upload at least one photo',
            })
        }

        const uploadResults = await Promise.all(
            req.files.map((file) =>
                uploadToCloudinary(file.buffer)
            )
        )

        const photos = uploadResults.map((result) => ({
            url: result.secure_url,
            publicId: result.public_id,
        }))

        return res.status(200).json({
            success: true,
            message: 'Photos uploaded successfully',
            photos,
        })
    } catch (error) {
        console.error('Photo upload error:', error)

        return res.status(500).json({
            success: false,
            message: 'Photo upload failed',
        })
    }
}
