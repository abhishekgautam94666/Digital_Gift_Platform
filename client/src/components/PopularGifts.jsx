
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
    <section
      id="popular"
      className="scroll-mt-24 px-6 md:px-16 py-16"
    >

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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredGifts.map((gift) => (
            <div
              key={gift._id}
              className="group bg-white rounded-3xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
            >
              {/* Image Section */}
              <div className="relative h-72 bg-linear-to-br from-[#FFF0F2] via-[#FFF9F6] to-soft-rose p-4 flex items-center justify-center overflow-hidden">

                <img
                  src={gift.thumbnail}
                  alt={gift.title}
                  loading="lazy"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />

                {/* Category Badge */}
                <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-primary-dark text-xs font-bold px-4 py-2 rounded-full shadow-sm">
                  {gift.category}
                </span>

                {/* Decorative Badge */}
                <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm w-10 h-10 rounded-full flex items-center justify-center shadow-sm text-xl">
                  🎁
                </span>
              </div>

              {/* Card Content */}
              <div className="p-6">

                <h3 className="text-xl font-extrabold text-secondary group-hover:text-primary transition-colors">
                  {gift.title}
                </h3>

                <p className="text-sm text-muted-text leading-6 mt-3 min-h-12">
                  {gift.description}
                </p>

                {/* Price & Button */}
                <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t border-border">

                  <div>
                    <p className="text-xs text-muted-text mb-1">
                      Starting at
                    </p>
                    <p className="text-2xl font-extrabold text-primary">
                      ₹{gift.price}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      navigate(`/gift/${gift.templateId}`)
                    }
                    className="bg-secondary text-white px-5 py-3 rounded-full text-sm font-semibold hover:bg-primary transition-all duration-300 shadow-md hover:shadow-lg"
                  >
                    Explore Gift <span className="ml-1">→</span>
                  </button>

                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </section>
  )
}

export default PopularGifts
