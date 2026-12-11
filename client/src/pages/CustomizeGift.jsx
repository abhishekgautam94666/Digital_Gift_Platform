
import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useQuery } from '@tanstack/react-query'
import SorryGardenCustomizeFields from '../templates/sorry-garden/components/SorryGardenCustomizeFields'

import { defaultGardenData } from '../templates/sorry-garden/data/defaultGardenData'
import SorryCustomizeFields from '../templates/sorry/components/SorryCustomizeFields'

// Miss You template customization component and default data
import MissYouCustomizeFields from '../templates/miss-you/components/MissYouCustomizeFields'
import { defaultMissYouData } from '../templates/miss-you/data/defaultMissYouData'

// Ek Sawaal template customization component and default data
import EkSawaalCustomizeFields from '../templates/Proposal/components/EkSawaalCustomizeFields'
import { defaultEkSawaalData } from '../templates/Proposal/data/defaultEkSawaalData'
// Load Miss You customization styles
import '../templates/miss-you/MissYou.css'

// Panda Miss You customization component and default data
import PandaMissYouCustomizeFields from '../templates/panda-miss-you/PandaMissYouCustomizeFields'
import defaultPandaMissYouData from '../templates/panda-miss-you/defaultPandaMissYouData'

// Love Letter template customization component and default data
// Love Letter template live preview

import LoveLetterCustomizeFields from '../templates/love-letter/components/LoveLetterCustomizeFields'
import { defaultLoveLetterData } from '../templates/love-letter/data/defaultLoveLetterData'
// Birthday Surprise template customization

// Birthday Surprise customization styles
import '../templates/birthday-surprise/Birthday.css'
import BirthdayCustomizeFields from '../templates/birthday-surprise/components/BirthdayCustomizeFields'
// Birthday Surprise default data import
import defaultBirthdayData from '../templates/birthday-surprise/data/defaultBirthdayData.js'

// Separate Birthday Special template customization
import BirthdaySpecialCustomizeFields from '../templates/birthday-special/components/BirthdaySpecialCustomizeFields'
import { defaultBirthdaySpecialData } from '../templates/birthday-special/data/defaultBirthdaySpecialData'
import { useAuth } from '../context/AuthContext.jsx'

function CustomizeGift() {
  const { id } = useParams()

  const navigate = useNavigate()

  const { user, loading: authLoading } = useAuth()
  const [customerEmail, setCustomerEmail] = useState('')
  const [yourName, setYourName] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [message, setMessage] = useState('')
  const [photos, setPhotos] = useState([])
  const [birthdayDate, setBirthdayDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false)
  const [customData, setCustomData] = useState({})
  const [loveLetterPhotoFile, setLoveLetterPhotoFile] = useState(null)
  const [loveLetterPhotoPreview, setLoveLetterPhotoPreview] = useState('')
  // Birthday Surprise selected photo files and previews
  const [birthdayPhotoFiles, setBirthdayPhotoFiles] = useState({})
  const [birthdayPhotoPreviews, setBirthdayPhotoPreviews] = useState({})
  // Birthday Special: one independently uploaded photo for each of its 11 frames
  const [birthdaySpecialPhotoFiles, setBirthdaySpecialPhotoFiles] = useState({})
  const [birthdaySpecialPhotoPreviews, setBirthdaySpecialPhotoPreviews] = useState({})

  const previewUrls = useRef(new Set())

  // Cleanup photo preview URLs when component unmounts
  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => {
        URL.revokeObjectURL(url)
      })

      previewUrls.current.clear()
    }
  }, [])

  // Fetch selected gift template
  const {
    data: giftTemplate = null,
    isLoading: templateLoading,
  } = useQuery({
    queryKey: ['template', id],
    queryFn: async () => {
      const response = await api.get(`/api/templates/${id}`)
      return response.data.template
    },
    enabled: Boolean(id),
  })

  // Identify Sorry Garden template
  const isSorryGarden =
    giftTemplate?.templateId === 'sorry-garden'

  // Identify Sorry Please template separately
  const isSorryTemplate =
    !isSorryGarden &&
    giftTemplate?.previewPath
      ?.toLowerCase()
      .includes('sorry') === true

  // Both Sorry templates are special templates
  const isSpecialSorryTemplate =
    isSorryTemplate || isSorryGarden

  // Identify Miss You template
  const isMissYouTemplate =
    giftTemplate?.templateId === 'miss-you'

  // Identify Panda Miss You template separately
  const isPandaMissYouTemplate =
    giftTemplate?.templateId === 'panda-miss-you'

  // Identify Ek Sawaal proposal template
  const isProposalTemplate =
    giftTemplate?.templateId === 'proposal'

  // Identify Love Letter template
  const isLoveLetterTemplate =
    giftTemplate?.templateId === 'love-letter'

  // Identify Birthday Surprise template
  const isBirthdaySurpriseTemplate =
    giftTemplate?.templateId === 'birthday-surprise'

  // New Birthday Special template (kept separate from birthday-surprise)
  const isBirthdaySpecialTemplate =
    giftTemplate?.templateId === 'birthday-special'

  // Identify all special templates
  // Identify all special templates
  const isSpecialTemplate =
    isSpecialSorryTemplate ||
    isMissYouTemplate ||
    isProposalTemplate ||
    isPandaMissYouTemplate ||
    isLoveLetterTemplate ||
    isBirthdaySurpriseTemplate ||
    isBirthdaySpecialTemplate

  // Initialize Sorry Garden customization data
  useEffect(() => {
    if (isSorryGarden) {
      setCustomData((prev) =>
        Object.keys(prev).length > 0
          ? prev
          : defaultGardenData()
      )
    }
  }, [isSorryGarden])

  // Initialize Miss You customization data
  useEffect(() => {
    if (isMissYouTemplate) {
      setCustomData((prev) =>
        Object.keys(prev).length > 0
          ? prev
          : structuredClone(defaultMissYouData)
      )
    }
  }, [isMissYouTemplate])

  // Initialize Ek Sawaal customization data
  useEffect(() => {
    if (isProposalTemplate) {
      setCustomData((prev) =>
        Object.keys(prev).length > 0
          ? prev
          : structuredClone(defaultEkSawaalData)
      )
    }
  }, [isProposalTemplate])

  // Initialize Panda Miss You customization data
  useEffect(() => {
    if (isPandaMissYouTemplate) {
      setCustomData((prev) =>
        prev.pandaMissYou
          ? prev
          : {
            ...prev,
            pandaMissYou: structuredClone(defaultPandaMissYouData),
          }
      )
    }
  }, [isPandaMissYouTemplate])

  // Initialize Love Letter customization data
  useEffect(() => {
    if (isLoveLetterTemplate) {
      setCustomData((prev) =>
        prev.loveLetter
          ? prev
          : {
            ...prev,
            loveLetter: structuredClone(defaultLoveLetterData),
          }
      )
    }
  }, [isLoveLetterTemplate])

  // Initialize Birthday Surprise customization data
  useEffect(() => {
    if (isBirthdaySurpriseTemplate) {
      setCustomData((prev) =>
        prev.birthdaySurprise
          ? prev
          : {
            ...prev,
            birthdaySurprise: structuredClone(defaultBirthdayData),
          }
      )
    }
  }, [isBirthdaySurpriseTemplate])

  // Initialize Birthday Special data independently
  useEffect(() => {
    if (isBirthdaySpecialTemplate) {
      setCustomData((prev) =>
        prev.birthdaySpecial
          ? prev
          : {
            ...prev,
            birthdaySpecial: structuredClone(defaultBirthdaySpecialData),
          }
      )
    }
  }, [isBirthdaySpecialTemplate])

  // Love Letter photo selection, validation and local preview
  const handleLoveLetterPhotoSelect = (file) => {
    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/heic',
      'image/heif',
      'image/avif',
      'image/bmp',
      'image/tiff',
    ]

    if (!validTypes.includes(file.type)) {
      alert('Please select a supported image (JPG, PNG, WEBP, HEIC, HEIF, AVIF, BMP or TIFF)')
      return
    }

    if (file.size > 3 * 1024 * 1024) {
      alert('Maximum photo size is 3 MB')
      return
    }

    // Remove previous preview URL
    if (loveLetterPhotoPreview) {
      URL.revokeObjectURL(loveLetterPhotoPreview)
      previewUrls.current.delete(loveLetterPhotoPreview)
    }

    const previewUrl = URL.createObjectURL(file)
    previewUrls.current.add(previewUrl)

    setLoveLetterPhotoFile(file)
    setLoveLetterPhotoPreview(previewUrl)
  }

  // Birthday Surprise photo selection, validation and preview
  const handleBirthdayPhotoSelect = (key, file) => {
    if (!file) return

    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/heic',
      'image/heif',
      'image/avif',
      'image/bmp',
      'image/tiff',
    ]

    const validExtensions = [
      'jpg', 'jpeg', 'png', 'webp',
      'heic', 'heif', 'avif', 'bmp', 'tif', 'tiff',
    ]

    const fileExtension = file.name.split('.').pop()?.toLowerCase()

    if (
      !validTypes.includes(file.type?.toLowerCase()) &&
      !validExtensions.includes(fileExtension)
    ) {
      alert('Please select a supported image (JPG, PNG, WEBP, HEIC, HEIF, AVIF, BMP or TIFF)')
      return
    }

    if (file.size > 3 * 1024 * 1024) {
      alert('Maximum photo size is 3 MB')
      return
    }

    const oldPreview = birthdayPhotoPreviews[key]

    if (oldPreview) {
      URL.revokeObjectURL(oldPreview)
      previewUrls.current.delete(oldPreview)
    }

    const previewUrl = URL.createObjectURL(file)
    previewUrls.current.add(previewUrl)

    setBirthdayPhotoFiles((prev) => ({
      ...prev,
      [key]: file,
    }))

    setBirthdayPhotoPreviews((prev) => ({
      ...prev,
      [key]: previewUrl,
    }))
  }

  // Birthday Special photo selection: one unique photo per template frame
  const handleBirthdaySpecialPhotoSelect = (key, file) => {
    if (!file) return

    const validTypes = [
      'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
      'image/avif', 'image/bmp', 'image/tiff',
    ]
    const validExtensions = [
      'jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'avif', 'bmp', 'tif', 'tiff',
    ]
    const extension = file.name.split('.').pop()?.toLowerCase()

    if (
      !validTypes.includes(file.type?.toLowerCase()) &&
      !validExtensions.includes(extension)
    ) {
      alert('Please select a supported image (JPG, PNG, WEBP, HEIC, HEIF, AVIF, BMP or TIFF)')
      return
    }

    if (file.size > 3 * 1024 * 1024) {
      alert('Maximum photo size is 3 MB')
      return
    }

    const fileSignature = `${file.name}:${file.size}:${file.lastModified}`
    const duplicateKey = Object.entries(birthdaySpecialPhotoFiles).find(
      ([existingKey, existingFile]) =>
        existingKey !== key &&
        `${existingFile.name}:${existingFile.size}:${existingFile.lastModified}` === fileSignature
    )?.[0]

    if (duplicateKey) {
      alert('Please choose a different photo for each frame')
      return
    }

    const oldPreview = birthdaySpecialPhotoPreviews[key]
    if (oldPreview) {
      URL.revokeObjectURL(oldPreview)
      previewUrls.current.delete(oldPreview)
    }

    const previewUrl = URL.createObjectURL(file)
    previewUrls.current.add(previewUrl)

    setBirthdaySpecialPhotoFiles((prev) => ({ ...prev, [key]: file }))
    setBirthdaySpecialPhotoPreviews((prev) => ({ ...prev, [key]: previewUrl }))
  }

  // Create gift and continue to checkout
  const handleContinue = async () => {

    // Validate email only for guest users
    if (authLoading) return

    if (!user) {
      const normalizedEmail = customerEmail.trim().toLowerCase()
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

      if (
        !normalizedEmail ||
        normalizedEmail.length > 254 ||
        !emailRegex.test(normalizedEmail)
      ) {
        alert('Please enter a valid email address.')
        return
      }
    }

    // Validate names according to the selected template
    // Validate names according to the selected template
    if (isSorryGarden || isSorryTemplate) {
      if (!customData.me?.trim() || !customData.name?.trim()) {
        alert('Please enter sender and recipient name')
        return
      }
    } else if (isMissYouTemplate) {
      if (
        !customData.senderName?.trim() ||
        !customData.recipientName?.trim()
      ) {
        alert('Please enter sender and recipient name')
        return
      }

      if (!customData.letter?.trim()) {
        alert('Please write your personal letter')
        return
      }
    } else if (isPandaMissYouTemplate) {
      const pandaData = customData.pandaMissYou

      if (
        !pandaData?.senderName?.trim() ||
        !pandaData?.recipientName?.trim()
      ) {
        alert('Please enter sender and recipient name')
        return
      }
    } else if (isLoveLetterTemplate) {
      const loveLetterData = customData.loveLetter

      if (
        !loveLetterData?.boyName?.trim() ||
        !loveLetterData?.girlName?.trim()
      ) {
        alert('Please enter sender and recipient name')
        return
      }
    } else if (isBirthdaySpecialTemplate) {
      const birthdaySpecial = customData.birthdaySpecial
      if (!birthdaySpecial?.from?.trim() || !birthdaySpecial?.name?.trim()) {
        alert('Please enter sender and birthday person\'s name')
        return
      }
      if (!birthdaySpecial?.letter?.trim()) {
        alert('Please write your birthday letter')
        return
      }

      const requiredBirthdaySpecialPhotoKeys = [
        'cover', 's1', 's2', 's3', 's4', 's5',
        'wish', 'cake', 'letter', 'w1', 'w2',
      ]
      const missingBirthdaySpecialPhotos = requiredBirthdaySpecialPhotoKeys.filter(
        (key) => !birthdaySpecialPhotoFiles[key]
      )

      if (missingBirthdaySpecialPhotos.length > 0) {
        alert(`Please upload all 11 photos. Missing: ${missingBirthdaySpecialPhotos.join(', ')}`)
        return
      }
    } else if (isProposalTemplate) {
      if (!customData.me?.trim() || !customData.name?.trim()) {
        alert('Please enter sender and recipient name')
        return
      }
    } else {
      if (!yourName.trim() || !recipientName.trim()) {
        alert('Please enter your name and recipient name')
        return
      }
    }
    // Love Letter photo is compulsory
    if (isLoveLetterTemplate && !loveLetterPhotoFile) {
      alert('Please upload a photo for your Love Letter');
      return;
    }
    // Personal message is required only for normal templates
    if (!isSpecialTemplate && !message.trim()) {
      alert('Please enter your personal message')
      return
    }

    // Birthday date validation for normal templates
    if (
      !isSpecialTemplate &&
      giftTemplate?.occasion?.showDate &&
      !birthdayDate
    ) {
      alert('Please select the occasion date')
      return
    }

    // Photo validation for normal templates
    if (
      (!isSpecialTemplate || isProposalTemplate) &&
      (photos.length < 1 || photos.length > 4)
    ) {
      alert('Please upload 1 to 4 photos')
      return
    }

    if (!giftTemplate) {
      alert('Template details not found')
      return
    }

    try {
      setIsSubmitting(true)

      // Upload photos only for normal templates
      let uploadedPhotos = []

      // Normal templates aur Proposal template ki photos upload karo
      if ((!isSpecialTemplate || isProposalTemplate) && photos.length > 0) {
        const formData = new FormData()

        photos.forEach((photo) => {
          formData.append('photos', photo.file)
        })

        const uploadResponse = await api.post(
          '/api/upload/photos',
          formData
        )

        uploadedPhotos = uploadResponse.data.photos
      }

      // Prepare custom data and upload Love Letter photo to Cloudinary
      let giftCustomData = customData

      if (isLoveLetterTemplate) {
        const loveLetterData = customData.loveLetter

        let savedPhoto = {
          ...(loveLetterData.photo || {}),
        }

        if (loveLetterPhotoFile) {
          const formData = new FormData()
          formData.append('photos', loveLetterPhotoFile)

          const uploadResponse = await api.post(
            '/api/upload/photos',
            formData
          )

          const uploadedPhoto = uploadResponse.data?.photos?.[0]

          if (!uploadedPhoto?.url || !uploadedPhoto?.publicId) {
            throw new Error('Love Letter photo upload failed')
          }

          savedPhoto = {
            url: uploadedPhoto.url,
            publicId: uploadedPhoto.publicId,
            caption: loveLetterData.photo?.caption || '',
          }
        }

        giftCustomData = {
          ...customData,
          loveLetter: {
            ...loveLetterData,
            photo: savedPhoto,
          },
        }
      }

      // Upload Birthday Surprise photos to Cloudinary
      if (isBirthdaySurpriseTemplate) {
        const birthdayData = customData.birthdaySurprise

        const photoKeys = [
          'couple', 'her', 'b1', 'b2', 'l1', 'l2',
          'p1', 'p2', 'p3', 'f1', 'f2', 'f3', 'f4', 'f5',
        ]

        const selectedPhotoKeys = photoKeys.filter(
          (key) => birthdayPhotoFiles[key]
        )

        const savedPhotos = {
          ...(birthdayData.photos || {}),
        }

        if (selectedPhotoKeys.length > 0) {
          const formData = new FormData()

          // Backend ko template ID bhejna zaroori hai
          formData.append('templateId', 'birthday-surprise')

          selectedPhotoKeys.forEach((key) => {
            formData.append('photos', birthdayPhotoFiles[key])
          })

          const uploadResponse = await api.post(
            '/api/upload/photos',
            formData
          )

          const uploadedPhotos = uploadResponse.data?.photos

          if (
            !Array.isArray(uploadedPhotos) ||
            uploadedPhotos.length !== selectedPhotoKeys.length ||
            uploadedPhotos.some(
              (photo) => !photo?.url || !photo?.publicId
            )
          ) {
            throw new Error('Birthday photos upload failed')
          }

          selectedPhotoKeys.forEach((key, index) => {
            savedPhotos[key] = {
              url: uploadedPhotos[index].url,
              publicId: uploadedPhotos[index].publicId,
            }
          })
        }

        giftCustomData = {
          ...giftCustomData,
          birthdaySurprise: {
            ...birthdayData,
            photos: savedPhotos,
          },
        }
      }

      // Upload exactly 11 unique Birthday Special photos, one for each visual frame
      if (isBirthdaySpecialTemplate) {
        const birthdaySpecialData = customData.birthdaySpecial
        const birthdaySpecialFrameKeys = [
          'cover', 's1', 's2', 's3', 's4', 's5',
          'wish', 'cake', 'letter', 'w1', 'w2',
        ]

        const formData = new FormData()
        formData.append('templateId', 'birthday-special')

        birthdaySpecialFrameKeys.forEach((key) => {
          const file = birthdaySpecialPhotoFiles[key]
          if (!file) {
            throw new Error(`Missing required Birthday Special photo: ${key}`)
          }
          formData.append('photos', file)
        })

        const uploadResponse = await api.post(
          '/api/upload/photos',
          formData
        )

        const uploaded = uploadResponse.data?.photos

        if (
          !Array.isArray(uploaded) ||
          uploaded.length !== birthdaySpecialFrameKeys.length ||
          uploaded.some((photo) => !photo?.url || !photo?.publicId)
        ) {
          throw new Error('All 11 Birthday Special photos must upload successfully')
        }

        const framePhotos = Object.fromEntries(
          birthdaySpecialFrameKeys.map((key, index) => [
            key,
            {
              url: uploaded[index].url,
              publicId: uploaded[index].publicId,
            },
          ])
        )

        giftCustomData = {
          ...giftCustomData,
          birthdaySpecial: {
            ...birthdaySpecialData,
            photos: framePhotos,
          },
        }
      }

      // Create gift
      const giftResponse = await api.post('/api/gifts', {
        // Guest user ka email save hoga; logged-in user ke liye email nahi bhejenge
        ...(!user
          ? { customerEmail: customerEmail.trim().toLowerCase() }
          : {}),
        // Map sender name according to the selected template
        yourName: isBirthdaySpecialTemplate
          ? customData.birthdaySpecial.from.trim()
          : isSorryGarden || isProposalTemplate
            ? customData.me.trim()
            : isMissYouTemplate
              ? customData.senderName.trim()
              : isPandaMissYouTemplate
                ? customData.pandaMissYou.senderName.trim()
                : isLoveLetterTemplate
                  ? customData.loveLetter.boyName.trim()
                  : yourName.trim(),

        // Map recipient name according to the selected template
        recipientName: isBirthdaySpecialTemplate
          ? customData.birthdaySpecial.name.trim()
          : isSorryGarden || isProposalTemplate
            ? customData.name.trim()
            : isMissYouTemplate
              ? customData.recipientName.trim()
              : isPandaMissYouTemplate
                ? customData.pandaMissYou.recipientName.trim()
                : isLoveLetterTemplate
                  ? customData.loveLetter.girlName.trim()
                  : recipientName.trim(),

        // Miss You letter is saved in the existing message field
        message: isMissYouTemplate
          ? customData.letter.trim()
          : isLoveLetterTemplate
            ? (
              giftCustomData.loveLetter.letter?.paragraphs?.join('\n\n') ||
              giftCustomData.loveLetter.letter?.scratchText ||
              'A special love letter'
            )
            : isSpecialTemplate
              ? ''
              : message.trim(),


        birthdayDate: isSpecialTemplate
          ? null
          : birthdayDate || null,

        templateId: giftTemplate.templateId,
        photos: uploadedPhotos,

        // Save customization data for all special templates
        customData: isSpecialTemplate ? giftCustomData : {},
      })

      const giftData = giftResponse.data

      if (!giftData?.gift?.shareToken) {
        throw new Error('Gift creation response is invalid')
      }

      const previewPath = giftTemplate.previewPath

      const shareUrl = `${window.location.origin}${previewPath}/${giftData.gift.shareToken}`

      // Navigate to checkout
      navigate('/checkout', {
        state: {
          // Pass sender name to checkout
          // Pass sender name to checkout
          yourName: isBirthdaySpecialTemplate
            ? customData.birthdaySpecial.from.trim()
            : isSorryGarden || isProposalTemplate
              ? customData.me.trim()
              : isMissYouTemplate
                ? customData.senderName.trim()
                : isPandaMissYouTemplate
                  ? customData.pandaMissYou.senderName.trim()
                  : isLoveLetterTemplate
                    ? customData.loveLetter.boyName.trim()
                    : yourName.trim(),

          // Pass recipient name to checkout
          recipientName: isBirthdaySpecialTemplate
            ? customData.birthdaySpecial.name.trim()
            : isSorryGarden || isProposalTemplate
              ? customData.name.trim()
              : isMissYouTemplate
                ? customData.recipientName.trim()
                : isPandaMissYouTemplate
                  ? customData.pandaMissYou.recipientName.trim()
                  : isLoveLetterTemplate
                    ? customData.loveLetter.girlName.trim()
                    : recipientName.trim(),

          message: isMissYouTemplate
            ? customData.letter.trim()
            : isLoveLetterTemplate
              ? (
                customData.loveLetter.letter?.paragraphs?.join('\n\n') ||
                customData.loveLetter.letter?.scratchText ||
                'A special love letter'
              )
              : isSpecialTemplate
                ? ''
                : message.trim(),

          birthdayDate: isSpecialTemplate
            ? ''
            : birthdayDate,

          photos: isProposalTemplate || !isSpecialTemplate
            ? photos.map((photo) => photo.file)
            : [],

          customData: isSpecialTemplate ? giftCustomData : {},
          gift: {
            ...giftData.gift,
            previewPath: giftTemplate.previewPath,
            templateTitle: giftTemplate.title,
            price: giftTemplate.price,
            thumbnail: giftTemplate.thumbnail,
          },

          occasion: giftTemplate.occasion || {},
          shareUrl,
        },
      })
    } catch (error) {
      console.error('Gift Creation Error:', error)

      alert(
        error.response?.data?.message ||
        error.message ||
        'Something went wrong'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle photo selection for normal templates
  const handlePhotoUpload = async (e) => {
    const input = e.currentTarget
    const selectedFiles = Array.from(input.files || [])

    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/heic',
      'image/heif',
      'image/avif',
      'image/bmp',
      'image/tiff',
    ]

    const validExtensions = [
      '.jpg', '.jpeg', '.png', '.webp',
      '.heic', '.heif', '.avif', '.bmp',
      '.tif', '.tiff',
    ]

    const validPhotos = selectedFiles.filter((file) => {
      const extension = file.name
        .slice(file.name.lastIndexOf('.'))
        .toLowerCase()

      const mimeType = file.type?.toLowerCase()

      if (
        !validTypes.includes(mimeType) &&
        !validExtensions.includes(extension)
      ) {
        alert(`${file.name}: Unsupported image format`)
        return false
      }

      return true
    })

    if (photos.length + validPhotos.length > 4) {
      alert('You can upload maximum 4 photos')
      input.value = ''
      return
    }

    if (validPhotos.length === 0) {
      input.value = ''
      return
    }

    setIsProcessingPhoto(true)

    const createdUrls = []

    try {
      const newPhotos = await Promise.all(
        validPhotos.map(async (file) => {
          let uploadFile = file

          const extension = file.name
            .slice(file.name.lastIndexOf('.'))
            .toLowerCase()

          const mimeType = file.type?.toLowerCase()

          // Convert only genuine HEIC/HEIF MIME types.
          // If browser MIME is unavailable, use the extension.
          const isHeic =
            ['image/heic', 'image/heif'].includes(mimeType) ||
            (!mimeType && ['.heic', '.heif'].includes(extension))

          // Convert HEIC/HEIF to JPEG; handle files already containing JPEG data
          if (isHeic) {
            const { default: heic2any } = await import('heic2any')

            try {
              const convertedBlob = await heic2any({
                blob: file,
                toType: 'image/jpeg',
                quality: 0.85,
              })

              const jpegBlob = Array.isArray(convertedBlob)
                ? convertedBlob[0]
                : convertedBlob

              if (!(jpegBlob instanceof Blob) || jpegBlob.size === 0) {
                throw new Error('Invalid JPEG conversion result')
              }

              uploadFile = new File(
                [jpegBlob],
                `${file.name.replace(/\.(heic|heif)$/i, '')}.jpg`,
                {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                }
              )
            } catch (conversionError) {
              const alreadyJpeg =
                conversionError?.message?.includes(
                  'Image is already browser readable: image/jpeg'
                )

              if (!alreadyJpeg) {
                throw conversionError
              }

              // Original content is already JPEG; no conversion needed.
              uploadFile = new File(
                [file],
                `${file.name.replace(/\.(heic|heif)$/i, '')}.jpg`,
                {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                }
              )
            }
          }
          const previewUrl = URL.createObjectURL(uploadFile)

          createdUrls.push(previewUrl)
          previewUrls.current.add(previewUrl)

          return {
            id: crypto.randomUUID(),
            file: uploadFile,
            previewUrl,
          }
        })
      )

      setPhotos((prev) => [...prev, ...newPhotos])
    } catch (error) {
      console.error('Photo preview conversion error:', {
        name: error?.name,
        message: error?.message,
        code: error?.code,
        stack: error?.stack,
      })

      createdUrls.forEach((url) => {
        URL.revokeObjectURL(url)
        previewUrls.current.delete(url)
      })

      alert('Unable to preview this photo. Please try another image.')
    } finally {
      setIsProcessingPhoto(false)
      input.value = ''
    }
  }


  // Remove selected photo
  const handleRemovePhoto = (photoId) => {
    const photoToRemove = photos.find(
      (photo) => photo.id === photoId
    )

    if (!photoToRemove) return

    URL.revokeObjectURL(photoToRemove.previewUrl)

    previewUrls.current.delete(photoToRemove.previewUrl)

    setPhotos((prev) =>
      prev.filter((photo) => photo.id !== photoId)
    )
  }

  return (
    <main className="min-h-screen bg-background px-6 py-12 md:px-16">
      <div className="max-w-3xl mx-auto">

        <p className="text-primary font-semibold text-sm">
          PERSONALIZE YOUR GIFT
        </p>

        <h1 className="text-3xl md:text-4xl font-bold mt-2">
          Make it truly yours.
        </h1>

        <p className="mt-3 text-muted-text">
          Add your personal touch to make this gift special.
        </p>


        <div className="bg-surface border border-border rounded-2xl p-6 md:p-8 mt-10">

          <p className="text-sm text-muted-text mb-6">
            Gift ID: {id}
          </p>

          {templateLoading ? (
            <p className="text-muted-text mb-6">
              Loading template details...
            </p>
          ) : giftTemplate ? (
            <div className="mb-8 p-4 bg-background rounded-xl border border-border">
              <img
                src={giftTemplate.thumbnail}
                alt={giftTemplate.title}
                className="w-full h-52 object-cover rounded-xl"
              />

              <h2 className="text-xl font-bold text-secondary mt-4">
                {giftTemplate.title}
              </h2>

              <p className="text-sm text-muted-text mt-1">
                {giftTemplate.category}
              </p>

              <p className="text-lg font-bold text-primary mt-2">
                ₹{giftTemplate.price}
              </p>
              {/* Guest Email Field */}
              {!authLoading && !user && (
                <div className="mb-6 mt-6 rounded-2xl border-2 border-primary/40 bg-primary/5 p-5 shadow-sm">
                  <label className="block font-bold text-gray-900 mb-3">
                    Your Email Address <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Enter your email address"
                    maxLength={254}
                    autoComplete="email"
                    required
                    className="w-full border-2 border-primary/30 rounded-xl px-4 py-3 outline-none bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                  />

                  <p className="text-sm font-semibold text-primary mt-3">
                    <span className="mr-1">ⓘ</span>
                    Please enter your email to continue creating your gift.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-red-500 mb-6">
              Template details not found.
            </p>
          )}

          {(!isSpecialTemplate || isBirthdaySurpriseTemplate) && (
            <>
              {/* Your Name */}
              <div className="mb-6">
                <label className="block font-medium mb-2">
                  Your Name
                </label>

                <input
                  type="text"
                  value={yourName}
                  onChange={(e) => setYourName(e.target.value)}
                  placeholder="Enter your name"
                  maxLength={100}
                  className="w-full border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              {/* Recipient Name */}
              <div className="mb-6">
                <label className="block font-medium mb-2">
                  Recipient's Name
                </label>

                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Enter recipient's name"
                  maxLength={100}
                  className="w-full border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
                />
              </div>
            </>

          )}

          {/* Sorry Please Customization */}
          {isSorryTemplate && (
            <div className="mb-8">
              <SorryCustomizeFields
                value={customData}
                onChange={setCustomData}
              />
            </div>
          )}

          {/* Sorry Garden Customization */}
          {isSorryGarden && (
            <div className="mb-8">
              <SorryGardenCustomizeFields
                value={customData}
                onChange={setCustomData}
              />
            </div>
          )}

          {/* Miss You Customization */}
          {isMissYouTemplate && (
            <div className="mb-8">
              <MissYouCustomizeFields
                data={customData}
                onChange={setCustomData}
              />
            </div>
          )}

          {/* Ek Sawaal Customization */}
          {isProposalTemplate && (
            <div className="mb-8">
              <EkSawaalCustomizeFields
                data={customData}
                onChange={(key, value) =>
                  setCustomData((prev) => ({
                    ...prev,
                    [key]: value,
                  }))
                }
              />
            </div>
          )}

          {/* Panda Miss You Customization */}
          {isPandaMissYouTemplate && customData.pandaMissYou && (
            <div className="mb-8">
              <PandaMissYouCustomizeFields
                data={customData.pandaMissYou}
                onChange={(updatedPandaData) =>
                  setCustomData((prev) => ({
                    ...prev,
                    pandaMissYou: updatedPandaData,
                  }))
                }
              />
            </div>
          )}

          {/* Love Letter Customization */}
          {isLoveLetterTemplate && customData.loveLetter && (
            <div className="mb-8">
              <LoveLetterCustomizeFields
                data={customData.loveLetter}
                onChange={(updatedLoveLetterData) =>
                  setCustomData((prev) => ({
                    ...prev,
                    loveLetter:
                      typeof updatedLoveLetterData === "function"
                        ? updatedLoveLetterData(prev.loveLetter)
                        : updatedLoveLetterData,
                  }))
                }
                onPhotoSelect={handleLoveLetterPhotoSelect}
                photoPreview={loveLetterPhotoPreview}
              />
            </div>
          )}

          {/* Birthday Surprise Customization */}
          {isBirthdaySurpriseTemplate && customData.birthdaySurprise && (
            <div className="bd-panel mb-8">
              <BirthdayCustomizeFields
                data={customData.birthdaySurprise}
                onChange={(updatedData) =>
                  setCustomData((prev) => ({
                    ...prev,
                    birthdaySurprise: updatedData,
                  }))
                }
                onPhotoSelect={handleBirthdayPhotoSelect}
                photoPreviews={birthdayPhotoPreviews}
              />
            </div>
          )}

          {/* Birthday Special Customization - separate from Birthday Surprise */}
          {isBirthdaySpecialTemplate && customData.birthdaySpecial && (
            <div className="mb-8">
              <BirthdaySpecialCustomizeFields
                data={customData.birthdaySpecial}
                onChange={(updatedData) =>
                  setCustomData((prev) => ({ ...prev, birthdaySpecial: updatedData }))
                }
                onPhotoSelect={handleBirthdaySpecialPhotoSelect}
                photoPreviews={birthdaySpecialPhotoPreviews}
              />
            </div>
          )}

          {/* Personal Message - Normal Templates Only */}
          {!isSpecialTemplate && (
            <div className="mb-6">
              <label className="block font-medium mb-2">
                Personal Message
              </label>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write something special..."
                rows={5}
                maxLength={2000}
                className="w-full border border-border rounded-xl px-4 py-3 outline-none focus:border-primary resize-none"
              />
            </div>
          )}

          {/* Birthday Date Section - Normal Templates */}
          {!isSpecialTemplate &&
            giftTemplate?.occasion?.showDate && (
              <div className="mb-8">

                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-soft-rose flex items-center justify-center">
                    <span className="text-xl">
                      {giftTemplate?.occasion?.icon || '🎁'}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-semibold text-secondary">
                      {giftTemplate?.occasion?.title || 'Special Occasion'}
                    </h3>

                    <p className="text-xs text-muted-text">
                      {giftTemplate?.occasion?.description ||
                        'Make this day memorable.'}
                    </p>
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="date"
                    value={birthdayDate}
                    onChange={(e) => setBirthdayDate(e.target.value)}
                    className="w-full appearance-none bg-background border border-[#F1DCE2] rounded-2xl px-5 py-4 text-secondary font-medium outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 hover:border-primary/50 cursor-pointer"
                  />
                </div>

                <p className="text-xs text-muted-text mt-2 ml-1">
                  ✨ We'll make this date extra special.
                </p>

              </div>
            )}

          {/* Photo Upload - Normal Templates */}
          {(!isSpecialTemplate || isProposalTemplate) && (
            <div className="mb-6">

              <label className="block font-medium mb-2">
                Upload Photos (Maximum 4)
              </label>

              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                disabled={photos.length >= 4}
                className="w-full border border-border rounded-xl p-3"
              />

              {/* Photo Preview */}
              {photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">

                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative group rounded-xl overflow-hidden border border-border"
                    >
                      <img
                        src={photo.previewUrl}
                        alt="Uploaded photo"
                        className="w-full h-32 object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-red-600 transition"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                </div>
              )}

              <p className="text-sm text-muted-text mt-2">
                You can upload {4 - photos.length} more photo(s).
              </p>

            </div>
          )}

          {/* Continue Button */}
          <button
            onClick={handleContinue}
            disabled={
              authLoading ||
              isSubmitting ||
              isProcessingPhoto ||
              templateLoading ||
              !giftTemplate
            }
            className="w-full bg-secondary text-white py-3 rounded-full hover:bg-primary transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessingPhoto
              ? 'Uploading Photo...'
              : isSubmitting
                ? 'Creating Your Gift...'
                : 'Continue →'}
          </button>

        </div>
      </div>
    </main >
  )
}

export default CustomizeGift
