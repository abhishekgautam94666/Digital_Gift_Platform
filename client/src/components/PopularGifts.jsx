
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function PopularGifts({ search = '', selectedCategory = 'All', setSelectedCategory, }) {
  const navigate = useNavigate()

  const [gifts, setGifts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchTemplates = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axios.get(
          `${API_URL}/api/templates`,
          { signal: controller.signal }
        )

        setGifts(response.data?.templates || [])
      } catch (err) {
        if (err.code === 'ERR_CANCELED') return

        console.error('Templates fetch error:', err)
        setError('Unable to load gift templates.')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchTemplates()

    return () => controller.abort()
  }, [])

  const filteredGifts = gifts.filter((gift) => {
    const searchText = search.trim().toLowerCase()

    const title = gift.title?.toLowerCase() || ''
    const description = gift.description?.toLowerCase() || ''
    const category = gift.category?.toLowerCase() || ''

    const matchesSearch =
      !searchText ||
      title.includes(searchText) ||
      description.includes(searchText) ||
      category.includes(searchText)

    const matchesCategory =
      selectedCategory === 'All' ||
      category === selectedCategory.toLowerCase()

    return matchesSearch && matchesCategory
  })

  return (
    <section id="popular" className="px-6 md:px-16 py-16">

      <div className="flex flex-wrap justify-between items-end mb-10 gap-4">
        <div>
          <p className="text-primary text-sm font-semibold">
            OUR GIFT COLLECTION
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold mt-2">
            Made to make them smile.
          </h2>

          <p className="text-sm text-muted-text mt-3">
            {loading
              ? 'Loading gifts...'
              : `Showing ${filteredGifts.length} of ${gifts.length} gifts`}
          </p>
        </div>

        {(search || selectedCategory !== 'All') && (
          <button
            onClick={() => setSelectedCategory('All')}
            className="text-primary-dark font-semibold text-sm"
          >
            Back to all gifts ↑
          </button>
        )}
      </div>

      {loading && (
        <p className="text-center text-muted-text py-10">
          Loading gift templates...
        </p>
      )}

      {!loading && error && (
        <p className="text-center text-red-500 py-10">
          {error}
        </p>
      )}

      {!loading && !error && filteredGifts.length === 0 && (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🔍</p>

          <h3 className="text-xl font-semibold text-secondary">
            No gifts found
          </h3>

          <p className="text-muted-text mt-2">
            Try another search or select a different category.
          </p>
        </div>
      )}

     

{!loading && !error && filteredGifts.length > 0 && (
  <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
    {filteredGifts.map((gift) => (
      <div
        key={gift._id}
        className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-lg hover:border-primary/40 transition-all duration-300"
      >
        {/* Image Section */}
        <div className="relative h-32 sm:h-48 bg-[#FFF5F3] overflow-hidden">
          <img
            src={gift.thumbnail}
            alt={gift.title}
            loading="lazy"
            className="w-full h-full object-contain p-0.5 sm:p-2 group-hover:scale-105 transition-transform duration-300"
          />

          <span className="absolute top-2 left-2 bg-white/95 text-primary-dark text-[9px] sm:text-xs font-bold px-2 py-1 rounded-full shadow-sm max-w-[85%] truncate">
            {gift.category}
          </span>
        </div>

        {/* Card Details */}
        <div className="p-2.5 sm:p-5">
          <h3 className="text-sm sm:text-lg font-bold text-secondary line-clamp-1">
            {gift.title}
          </h3>

          <p className="text-[10px] sm:text-sm text-muted-text mt-1 leading-4 sm:leading-5 line-clamp-2">
            {gift.description}
          </p>

          {/* Price */}
          <div className="flex items-center justify-between gap-1 mt-2 sm:mt-4">
            <span className="text-base sm:text-xl font-extrabold text-primary">
              ₹{gift.price}
            </span>

          </div>

          {/* Button */}
          <button
            onClick={() =>
              navigate(`/gift/${gift.templateId}`)
            }
            className="w-full mt-2.5 sm:mt-4 bg-secondary text-white rounded-lg sm:rounded-xl py-2 sm:py-3 text-[11px] sm:text-sm font-semibold hover:bg-primarytransition-colors duration-300"
          >
            View Gift →
          </button>
        </div>
      </div>
    ))}
  </div>
)}


    </section>
  )
}

export default PopularGifts
