// import { fileTypeFromBuffer } from 'file-type'

// const allowedMimeTypes = [
//   'image/jpeg',
//   'image/png',
//   'image/webp',
//   'image/heic',
//   'image/heif',
//   'image/avif',
//   'image/bmp',
//   'image/tiff',
// ]

// const validateImageSignature = async (req, res, next) => {
//   try {
//     if (!Array.isArray(req.files) || req.files.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please upload at least one photo.',
//       })
//     }

//     for (const file of req.files) {
//       const detectedType = await fileTypeFromBuffer(file.buffer)

//       if (
//         !detectedType ||
//         !allowedMimeTypes.includes(detectedType.mime) ||
//         detectedType.mime !== file.mimetype
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: 'Invalid image file. Only genuine JPG, PNG and WebP images are allowed.',
//         })
//       }
//     }

//     next()
//   } catch (error) {
//     console.error('Image Signature Validation Error:', error)

//     return res.status(400).json({
//       success: false,
//       message: 'Unable to verify the uploaded image.',
//     })
//   }
// }

// export default validateImageSignature

import { fileTypeFromBuffer } from 'file-type'

const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'image/avif',
  'image/bmp',
  'image/tiff',
])

// Detect HEIC, HEIF and AVIF using ISO-BMFF file brands.
const detectIsoBmffImage = (buffer) => {
  if (buffer.length < 16 || buffer.toString('ascii', 4, 8) !== 'ftyp') {
    return null
  }

  const boxSize = buffer.readUInt32BE(0)

  if (boxSize < 16 || boxSize > buffer.length) {
    return null
  }

  const brands = [
    buffer.toString('ascii', 8, 12),
  ]

  for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
    brands.push(buffer.toString('ascii', offset, offset + 4))
  }

  if (brands.some((brand) => ['avif', 'avis'].includes(brand))) {
    return 'image/avif'
  }

  if (brands.some((brand) =>
    ['heic', 'heix', 'hevc', 'hevx'].includes(brand)
  )) {
    return 'image/heic'
  }

  if (brands.some((brand) =>
    ['mif1', 'msf1', 'heim', 'heis'].includes(brand)
  )) {
    return 'image/heif'
  }

  return null
}

// Detect BMP and TIFF signatures.
const detectBmpOrTiff = (buffer) => {
  if (buffer.length < 8) return null

  if (
    buffer[0] === 0x42 &&
    buffer[1] === 0x4d
  ) {
    return 'image/bmp'
  }

  const isLittleEndianTiff =
    buffer[0] === 0x49 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x2a &&
    buffer[3] === 0x00

  const isBigEndianTiff =
    buffer[0] === 0x4d &&
    buffer[1] === 0x4d &&
    buffer[2] === 0x00 &&
    buffer[3] === 0x2a

  if (isLittleEndianTiff || isBigEndianTiff) {
    return 'image/tiff'
  }

  return null
}

const detectImageMime = async (buffer) => {
  const specialType =
    detectIsoBmffImage(buffer) || detectBmpOrTiff(buffer)

  if (specialType) return specialType

  const detected = await fileTypeFromBuffer(buffer)

  return detected?.mime || null
}

const validateImageSignature = async (req, res, next) => {
  try {
    if (!Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one photo.',
      })
    }

    for (const file of req.files) {
      const detectedMime = await detectImageMime(file.buffer)

      if (!detectedMime || !allowedMimeTypes.has(detectedMime)) {
        return res.status(400).json({
          success: false,
          message: `Invalid image file: ${file.originalname}`,
        })
      }
    }

    return next()
  } catch (error) {
    console.error('Image Signature Validation Error:', error)

    return res.status(400).json({
      success: false,
      message: 'Unable to verify the uploaded image.',
    })
  }
}

export default validateImageSignature