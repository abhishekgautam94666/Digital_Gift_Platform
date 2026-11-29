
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

function CustomizeGift() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [yourName, setYourName] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [message, setMessage] = useState('')
  const [photos, setPhotos] = useState([])
  const [birthdayDate, setBirthdayDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false)
  const [customData, setCustomData] = useState({})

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

  // Identify Ek Sawaal proposal template
  const isProposalTemplate =
    giftTemplate?.templateId === 'proposal'

  // Identify all special templates
  const isSpecialTemplate =
    isSpecialSorryTemplate || isMissYouTemplate || isProposalTemplate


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


  // Create gift and continue to checkout
  const handleContinue = async () => {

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
      // Create gift
      const giftResponse = await api.post('/api/gifts', {
        // Map sender name according to the selected template
        yourName: isSorryGarden || isProposalTemplate
          ? customData.me.trim()
          : isMissYouTemplate
            ? customData.senderName.trim()
            : yourName.trim(),

        // Map recipient name according to the selected template
        recipientName: isSorryGarden || isProposalTemplate
          ? customData.name.trim()
          : isMissYouTemplate
            ? customData.recipientName.trim()
            : recipientName.trim(),

        // Miss You letter is saved in the existing message field
        message: isMissYouTemplate
          ? customData.letter.trim()
          : isSpecialSorryTemplate || isProposalTemplate
            ? ''
            : message.trim(),

        birthdayDate: isSpecialTemplate
          ? null
          : birthdayDate || null,

        templateId: giftTemplate.templateId,
        photos: uploadedPhotos,

        // Save customization data for all special templates
        customData: isSpecialTemplate ? customData : {},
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
          yourName: isSorryGarden || isProposalTemplate
            ? customData.me.trim()
            : isMissYouTemplate
              ? customData.senderName.trim()
              : yourName.trim(),

          // Pass recipient name to checkout
          recipientName: isSorryGarden || isProposalTemplate
            ? customData.name.trim()
            : isMissYouTemplate
              ? customData.recipientName.trim()
              : recipientName.trim(),

          message: isMissYouTemplate
            ? customData.letter.trim()
            : isSpecialSorryTemplate || isProposalTemplate
              ? ''
              : message.trim(),

          birthdayDate: isSpecialTemplate
            ? ''
            : birthdayDate,

          photos: isProposalTemplate || !isSpecialTemplate
            ? photos.map((photo) => photo.file)
            : [],

          customData: isSpecialTemplate ? customData : {},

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
      '.jpg',
      '.jpeg',
      '.png',
      '.webp',
      '.heic',
      '.heif',
      '.avif',
      '.bmp',
      '.tif',
      '.tiff',
    ]

    const validPhotos = selectedFiles.filter((file) => {
      const extension = file.name
        .slice(file.name.lastIndexOf('.'))
        .toLowerCase()

      if (
        !validTypes.includes(file.type) &&
        !validExtensions.includes(extension)
      ) {
        alert(`${file.name}: Unsupported image format`)
        return false
      }

      if (file.size > 3 * 1024 * 1024) {
        alert(`${file.name}: Maximum photo size is 3 MB`)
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

    try {
      const newPhotos = await Promise.all(
        validPhotos.map(async (file) => {
          let previewFile = file

          const extension = file.name
            .slice(file.name.lastIndexOf('.'))
            .toLowerCase()

          const isHeic =
            ['.heic', '.heif'].includes(extension) ||
            ['image/heic', 'image/heif'].includes(file.type)

          // Convert HEIC to JPEG for preview only
          if (isHeic) {
            const { default: heic2any } = await import('heic2any')

            const convertedBlob = await heic2any({
              blob: file,
              toType: 'image/jpeg',
              quality: 0.85,
            })

            previewFile = Array.isArray(convertedBlob)
              ? convertedBlob[0]
              : convertedBlob
          }

          const previewUrl = URL.createObjectURL(previewFile)

          previewUrls.current.add(previewUrl)

          return {
            id: crypto.randomUUID(),
            file,
            previewUrl,
          }
        })
      )

      setPhotos((prev) => [...prev, ...newPhotos])
    } catch (error) {
      console.error('Photo preview conversion error:', error)

      alert(
        'Unable to preview this photo. Please try another image.'
      )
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
            </div>
          ) : (
            <p className="text-red-500 mb-6">
              Template details not found.
            </p>
          )}

          {!isSpecialTemplate && (
            <>
              {/* Your Name */}
              < div className="mb-6">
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
