
import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function CustomizeGift() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [yourName, setYourName] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [message, setMessage] = useState('')
  const [photos, setPhotos] = useState([])

  const previewUrls = useRef(new Set())

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => {
        URL.revokeObjectURL(url)
      })
      previewUrls.current.clear()
    }
  }, [])


  const handleContinue = () => {
    if (!yourName.trim() || !recipientName.trim() || !message.trim()) {
      alert('Please fill all the fields')
      return
    }

    navigate('/birthday-preview', {
      state: {
        yourName,
        recipientName,
        message,
        photos: photos.map((photo) => photo.file),
      },
    })
  }

  //photo upload
  const handlePhotoUpload = (e) => {
    const selectedFiles = Array.from(e.target.files)

    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    const validPhotos = selectedFiles.filter((file) => {
      if (!validTypes.includes(file.type)) {
        alert(`${file.name}: Only JPG, PNG and WebP allowed`)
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
      e.target.value = ''
      return
    }

    const newPhotos = validPhotos.map((file) => {
      const previewUrl = URL.createObjectURL(file)

      previewUrls.current.add(previewUrl)

      return {
        id: crypto.randomUUID(),
        file,
        previewUrl,
      }
    })

    setPhotos((prev) => [...prev, ...newPhotos])
    e.target.value = ''
  }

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
            className="w-full bg-secondary text-white py-3 rounded-full hover:bg-primary transition"
          >
            Continue →
          </button>

        </div>
      </div>
    </main>
  )
}

export default CustomizeGift
