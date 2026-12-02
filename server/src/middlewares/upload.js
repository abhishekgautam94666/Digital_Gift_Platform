// import multer from 'multer'

// const storage = multer.memoryStorage()

// // Validate supported image MIME types and file extensions
// const fileFilter = (req, file, cb) => {
//   const allowedTypes = [
//     'image/jpeg',
//     'image/png',
//     'image/webp',
//     'image/heic',
//     'image/heif',
//     'image/avif',
//     'image/bmp',
//     'image/tiff',
//   ]

//   const allowedExtensions = [
//     '.jpg',
//     '.jpeg',
//     '.png',
//     '.webp',
//     '.heic',
//     '.heif',
//     '.avif',
//     '.bmp',
//     '.tif',
//     '.tiff',
//   ]

//   const extension = file.originalname
//     .slice(file.originalname.lastIndexOf('.'))
//     .toLowerCase()

//   const mimeType = file.mimetype?.toLowerCase()

//   if (
//     allowedTypes.includes(mimeType) ||
//     allowedExtensions.includes(extension)
//   ) {
//     cb(null, true)
//   } else {
//     cb(
//       new Error(
//         'Only supported image formats are allowed (JPG, PNG, WebP, HEIC, HEIF, AVIF, BMP, TIFF)'
//       )
//     )
//   }
// }

// const upload = multer({
//   storage,
//   fileFilter,
//   limits: {
//     fileSize: 3 * 1024 * 1024, // 3 MB per photo
//     files: 14, // Hard maximum: 4 photos
//   },
// })

// export default upload

import multer from 'multer'

const storage = multer.memoryStorage()

// Accept files here; actual image signature is verified
// by validateImageSignature.js before the controller runs.
const fileFilter = (req, file, cb) => {
  cb(null, true)
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 3 * 1024 * 1024, // 3 MB per photo
    files: 14, // Maximum 14 photos
  },
})

export default upload