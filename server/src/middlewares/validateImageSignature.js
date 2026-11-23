import { fileTypeFromBuffer } from 'file-type'

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'image/avif',
  'image/bmp',
  'image/tiff',
]

const validateImageSignature = async (req, res, next) => {
  try {
    if (!Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one photo.',
      })
    }

    for (const file of req.files) {
      const detectedType = await fileTypeFromBuffer(file.buffer)

      if (
        !detectedType ||
        !allowedMimeTypes.includes(detectedType.mime) ||
        detectedType.mime !== file.mimetype
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid image file. Only genuine JPG, PNG and WebP images are allowed.',
        })
      }
    }

    next()
  } catch (error) {
    console.error('Image Signature Validation Error:', error)

    return res.status(400).json({
      success: false,
      message: 'Unable to verify the uploaded image.',
    })
  }
}

export default validateImageSignature