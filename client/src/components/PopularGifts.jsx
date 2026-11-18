
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function PopularGifts({ search = '', selectedCategory = 'All' }) {
  const navigate = useNavigate()

  const [gifts, setGifts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  console.log('Search value:', search)
  console.log('Selected category:', selectedCategory)
  console.log('Total gifts:', gifts.length)


  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axios.get(`${API_URL}/api/templates`)

        setGifts(response.data.templates || [])
      } catch (err) {
        console.error('Templates fetch error:', err)
        setError('Unable to load gift templates.')
      } finally {
        setLoading(false)
      }
    }

    fetchTemplates()
  }, [])

  // Search and category filtering

  const filteredGifts = gifts.filter((gift) => {
    const searchText = search.trim().toLowerCase()

    const title = gift.title?.toLowerCase() || ''
    const description = gift.description?.toLowerCase() || ''
    const category = gift.category?.toLowerCase() || ''

    // Search by title, description or category
    const matchesSearch =
      !searchText ||
      title.includes(searchText) ||
      description.includes(searchText) ||
      category.includes(searchText)

    // Filter by selected category
    const matchesCategory =
      selectedCategory === 'All' ||
      category === selectedCategory.toLowerCase()

    return matchesSearch && matchesCategory
  })


  return (
    <section id="popular" className="px-6 md:px-16 py-16">

      {/* Section Heading */}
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
            onClick={() => navigate('/')}
            className="text-primary-dark font-semibold text-sm"
          >
            Back to all gifts ↑
          </button>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <p className="text-center text-muted-text py-10">
          Loading gift templates...
        </p>
      )}

      {/* Error */}
      {!loading && error && (
        <p className="text-center text-red-500 py-10">
          {error}
        </p>
      )}

      {/* Empty State */}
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

      {/* Gift Cards */}
      {!loading && !error && filteredGifts.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredGifts.map((gift) => (
            <div
              key={gift._id}
              className="gift-item bg-surface rounded-2xl overflow-hidden border border-border"
            >
              <div className="h-64 bg-soft-rose flex items-center justify-center overflow-hidden">
                <img
                  src={gift.thumbnail}
                  alt={gift.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="p-5">
                <p className="text-xs text-primary font-semibold">
                  {gift.category}
                </p>

                <h3 className="text-xl font-semibold mt-2">
                  {gift.title}
                </h3>

                <p className="text-sm text-muted-text mt-2">
                  {gift.description}
                </p>

                <div className="flex justify-between items-center mt-5">
                  <span className="font-bold">
                    ₹{gift.price}
                  </span>

                  <button
                    onClick={() =>
                      navigate(`/gift/${gift.templateId}`)
                    }
                    className="bg-secondary text-white px-5 py-2.5 rounded-full text-sm hover:bg-primary transition"
                  >
                    View Details →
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
