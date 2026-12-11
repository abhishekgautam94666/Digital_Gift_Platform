
// import uploadToCloudinary from '../utils/uploadToCloudinary.js'
// import PlatformSettings from '../models/platformSettings.model.js'

// export const uploadPhotos = async (req, res) => {
//   try {
//     if (!Array.isArray(req.files) || req.files.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please upload at least one photo',
//       })
//     }

//     // Get maximum photo limit based on template
//     const settings = await PlatformSettings.findOne({
//       key: 'global',
//     })
//       .select('maxPhotosPerGift')
//       .lean()

//     const templateId = req.body.templateId

//     const maxPhotos =
//       templateId === 'birthday-surprise'
//         ? 14
//         : settings?.maxPhotosPerGift ?? 4

//     if (req.files.length > maxPhotos) {
//       return res.status(400).json({
//         success: false,
//         message: `You can upload a maximum of ${maxPhotos} photos.`,
//       })
//     }

//     const uploadResults = await Promise.all(
//       req.files.map((file) => uploadToCloudinary(file.buffer))
//     )

//     const photos = uploadResults.map((result) => ({
//       url: result.secure_url,
//       publicId: result.public_id,
//     }))

//     return res.status(200).json({
//       success: true,
//       message: 'Photos uploaded successfully',
//       photos,
//     })
//   } catch (error) {
//     console.error('Photo upload error:', error)

//     return res.status(500).json({
//       success: false,
//       message: 'Photo upload failed',
//     })
//   }
// }


import crypto from 'node:crypto'
import uploadToCloudinary from '../utils/uploadToCloudinary.js'
import PlatformSettings from '../models/platformSettings.model.js'

export const uploadPhotos = async (req, res) => {
  try {
    if (!Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one photo',
      })
    }

    const templateId = req.body.templateId

    // Birthday Special requires exactly 11 unique photos.
    if (templateId === 'birthday-special') {
      const REQUIRED_PHOTOS = 11

      if (req.files.length !== REQUIRED_PHOTOS) {
        return res.status(400).json({
          success: false,
          message: 'Birthday Special requires exactly 11 photos.',
        })
      }

      // Check actual file content to prevent duplicate photos.
      const photoHashes = req.files.map((file) =>
        crypto.createHash('sha256').update(file.buffer).digest('hex')
      )

      if (new Set(photoHashes).size !== REQUIRED_PHOTOS) {
        return res.status(400).json({
          success: false,
          message: 'All 11 photos must be different. Duplicate photos are not allowed.',
        })
      }
    } else {
      // Existing limits for all other templates.
      const settings = await PlatformSettings.findOne({
        key: 'global',
      })
        .select('maxPhotosPerGift')
        .lean()

      const maxPhotos =
        templateId === 'birthday-surprise'
          ? 14
          : settings?.maxPhotosPerGift ?? 4

      if (req.files.length > maxPhotos) {
        return res.status(400).json({
          success: false,
          message: `You can upload a maximum of ${maxPhotos} photos.`,
        })
      }
    }

    const uploadResults = await Promise.all(
      req.files.map((file) => uploadToCloudinary(file.buffer))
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
