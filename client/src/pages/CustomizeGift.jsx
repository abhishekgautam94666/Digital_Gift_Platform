
import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import heic2any from 'heic2any'
import api from '../services/api'


function CustomizeGift() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [yourName, setYourName] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [message, setMessage] = useState('')
  const [photos, setPhotos] = useState([])
  const [birthdayDate, setBirthdayDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [giftTemplate, setGiftTemplate] = useState(null)
  const [templateLoading, setTemplateLoading] = useState(true)
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false)

  const previewUrls = useRef(new Set())

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => {
        URL.revokeObjectURL(url)
      })
      previewUrls.current.clear()
    }
  }, [])

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        setTemplateLoading(true)

        const response = await api.get(`/api/templates/${id}`)

        setGiftTemplate(response.data.template)
      } catch (error) {
        console.error('Template fetch error:', error)
        setGiftTemplate(null)
      } finally {
        setTemplateLoading(false)
      }
    }

    fetchTemplate()
  }, [id])


  const handleContinue = async () => {
    if (
      !yourName ||
      !recipientName ||
      !message ||
      (giftTemplate?.occasion?.showDate && !birthdayDate)
    ) {
      alert('Please fill all required fields')
      return
    }

    if (photos.length < 1 || photos.length > 4) {
      alert('Please upload 1 to 4 photos')
      return
    }

    try {
      setIsSubmitting(true)

      // Upload photos
      const formData = new FormData()

      photos.forEach((photo) => {
        formData.append('photos', photo.file)
      })

      const uploadResponse = await api.post(
        '/api/upload/photos',
        formData
      )

      const uploadedPhotos = uploadResponse.data.photos

      // Create gift
      const giftResponse = await api.post(
        '/api/gifts',
        {
          yourName,
          recipientName,
          message,
          birthdayDate: birthdayDate || null,
          templateId: id,
          photos: uploadedPhotos,
        }
      )

      const giftData = giftResponse.data

      const previewPath = giftTemplate?.previewPath

      const shareUrl = `${window.location.origin}${previewPath}/${giftData.gift.shareToken}`

      // Navigate to preview
      navigate('/checkout', {
        state: {
          yourName,
          recipientName,
          message,
          birthdayDate,
          photos: photos.map((photo) => photo.file),
          gift: {
            ...giftData.gift,
            previewPath: giftTemplate?.previewPath,
            templateTitle: giftTemplate?.title,
            price: giftTemplate?.price,
            thumbnail: giftTemplate?.thumbnail,
          },
          occasion: giftTemplate?.occasion || {},
          shareUrl,
        },
      })

    } catch (error) {
      console.error('Gift Creation Error:', error)

      alert(
        error.response?.data?.message ||
        'Something went wrong'
      )

    } finally {
      setIsSubmitting(false)
    }
  }

  //photo upload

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
            file, // Original file uploaded to backend
            previewUrl, // JPEG preview for HEIC
          }
        })
      )

      setPhotos((prev) => [...prev, ...newPhotos])

    } catch (error) {
      console.error('Photo preview conversion error:', error)

      alert('Unable to preview this photo. Please try another image.')

    } finally {
      setIsProcessingPhoto(false)
      input.value = ''
    }
  }

  // const handlePhotoUpload = (e) => {
  //   const selectedFiles = Array.from(e.target.files)

  //   const validTypes = [
  //     'image/jpeg',
  //     'image/png',
  //     'image/webp',
  //     'image/heic',
  //     'image/heif',
  //     'image/avif',
  //     'image/bmp',
  //     'image/tiff',
  //   ]

  //   const validPhotos = selectedFiles.filter((file) => {
  //     if (!validTypes.includes(file.type)) {
  //       alert(`${file.name}: Unsupported image format`)
  //       return false
  //     }

  //     if (file.size > 3 * 1024 * 1024) {
  //       alert(`${file.name}: Maximum photo size is 3 MB`)
  //       return false
  //     }

  //     return true
  //   })

  //   if (photos.length + validPhotos.length > 4) {
  //     alert('You can upload maximum 4 photos')
  //     e.target.value = ''
  //     return
  //   }

  //   const newPhotos = validPhotos.map((file) => {
  //     const previewUrl = URL.createObjectURL(file)

  //     previewUrls.current.add(previewUrl)

  //     return {
  //       id: crypto.randomUUID(),
  //       file,
  //       previewUrl,
  //     }
  //   })

  //   setPhotos((prev) => [...prev, ...newPhotos])
  //   e.target.value = ''
  // }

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

          <div className="mb-6">
            <label className="block font-medium mb-2">
              Your Name
            </label>
            <input
              type="text"
              value={yourName}
              onChange={(e) => setYourName(e.target.value)}
              placeholder="Enter your name"
              className="w-full border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
            />
          </div>

          <div className="mb-6">
            <label className="block font-medium mb-2">
              Recipient's Name
            </label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Enter recipient's name"
              className="w-full border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
            />
          </div>

          <div className="mb-6">
            <label className="block font-medium mb-2">
              Personal Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write something special..."
              rows="5"
              className="w-full border border-border rounded-xl px-4 py-3 outline-none focus:border-primary resize-none"
            />
          </div>

          {/* Birthday Date Section */}
          {giftTemplate?.occasion?.showDate && (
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
                    {giftTemplate?.occasion?.description || 'Make this day memorable.'}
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
            </div>)}

          {/* Photo Upload */}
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

          <button
            onClick={handleContinue}
            disabled={isSubmitting || isProcessingPhoto}
            className="w-full bg-secondary text-white py-3 rounded-full hover:bg-primary transition"
          >
            {isProcessingPhoto
              ? 'Processing Photo...'
              : isSubmitting
                ? 'Creating Your Gift...'
                : 'Continue →'}
          </button>

        </div>
      </div>
    </main>
  )
}

export default CustomizeGift
