
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import api from '../services/api'

function GiftDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const {
    data: gift = null,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ['template', id],
    queryFn: async () => {
      const response = await api.get(`/api/templates/${id}`)
      return response.data.template
    },
    enabled: Boolean(id),
  })

  // Meta Pixel: Track gift details view
  useEffect(() => {
    if (!gift) return
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'ViewContent', {
        content_name: gift.title,
        content_category: gift.category,
        content_ids: [String(gift.templateId || id)],
        content_type: 'product',
        value: Number(gift.price) || 0,
        currency: 'INR',
      })
    }
  }, [gift, id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-text text-lg">
          Loading gift details...
        </p>
      </div>
    )
  }

  if (error || !gift) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <h1 className="text-2xl font-bold">
          {error?.response?.data?.message || 'Gift not found!'}
        </h1>

        <button
          onClick={() => navigate('/gifts')}
          className="bg-secondary text-white px-6 py-3 rounded-full"
        >
          Explore Gifts
        </button>
      </div>
    )
  }

  return (
    <section className="min-h-screen bg-background px-6 md:px-16 py-16">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">

        {/* Gift Image */}
        <div className="w-full aspect-square rounded-3xl overflow-hidden bg-soft-rose flex items-center justify-center">
          <img
            src={gift.thumbnail}
            alt={gift.title}
            className="w-full h-full object-contain"
            loading="lazy"
          />
        </div>

        {/* Gift Details */}
        <div>
          <p className="text-primary font-semibold">
            {gift.category}
          </p>

          <h1 className="text-4xl font-bold mt-3 text-secondary">
            {gift.title}
          </h1>

          <p className="text-muted-text mt-5 leading-7">
            {gift.description}
          </p>

          <p className="text-2xl font-bold mt-6 text-secondary">
            ₹{gift.price}
          </p>

          <button
            onClick={() => navigate(`/customize/${gift.templateId}`)}
            className="mt-7 bg-secondary text-white px-8 py-3 rounded-full hover:bg-primary transition"
          >
            Customize This Gift →
          </button>
        </div>

      </div>
    </section>
  )
}

export default GiftDetails
