
import cloudinary from '../config/cloudinary.js'

const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'digital-gifts',
                resource_type: 'image',
                quality: 'auto',
                fetch_format: 'auto',
            },
            (error, result) => {
                if (error) {
                    return reject(error)
                }

                resolve(result)
            }
        )

        uploadStream.end(fileBuffer)
    })
}

export default uploadToCloudinary
