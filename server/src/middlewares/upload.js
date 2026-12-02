import multer from 'multer'

const storage = multer.memoryStorage()

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/heic',
    'image/heif',
    'image/avif',
    'image/bmp',
    'image/tiff',
  ]


  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Only supported image formats are allowed (JPG, PNG, WebP, HEIC, HEIF, GIF, AVIF, BMP, TIFF)'))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 3 * 1024 * 1024, // 3 MB per photo
    files: 14, // Hard maximum: 4 photos
  },
})

export default upload