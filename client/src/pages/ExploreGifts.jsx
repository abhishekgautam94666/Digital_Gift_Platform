
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function ExploreGifts() {
  const [templates, setTemplates] = useState([])
  const [categories, setCategories] = useState(['All'])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchTemplates = async () => {
    try {
      setLoading(true)
      setError('')

      const { data } = await api.get('/api/templates')

      const allTemplates = data.templates || []
      setTemplates(allTemplates)

      const uniqueCategories = [
        ...new Set(
          allTemplates
            .map((template) => template.category)
            .filter(Boolean)
        ),
      ]

      setCategories(['All', ...uniqueCategories])
    } catch (error) {
      console.error('Fetch templates error:', error)
      setError(
        error.response?.data?.message ||
        'Unable to load gift templates.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTemplates()
  }, [])

  const filteredTemplates = templates.filter((template) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      template.category?.toLowerCase() === selectedCategory.toLowerCase()

    const matchesSearch =
      template.title?.toLowerCase().includes(search.toLowerCase()) ||
      template.category?.toLowerCase().includes(search.toLowerCase())

    return matchesCategory && matchesSearch
  })

  return (
    <main className="min-h-screen bg-background px-4 py-12 sm:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="text-center">
          <p className="text-sm font-semibold tracking-widest text-primary">
            OUR COLLECTION
          </p>

          <h1 className="mt-3 text-3xl font-bold text-secondary sm:text-5xl">
            Find the Perfect Gift
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-muted-text">
            Discover beautiful personalized digital gifts
            for every special moment.
          </p>
        </div>

        {/* Search */}
        <div className="mx-auto mt-10 max-w-xl">
          <div className="flex items-center gap-3 rounded-full border border-border bg-surface px-5 py-3 focus-within:border-primary">
            <span>🔍</span>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gifts..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${selectedCategory === category
                ? 'bg-primary text-white'
                : 'border border-border bg-surface text-secondary hover:border-primary hover:text-primary'
                }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center text-muted-text">
            Loading beautiful gifts...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-20 text-center">
            <p className="text-red-500">{error}</p>

            <button
              onClick={fetchTemplates}
              className="mt-5 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Gift Templates */}
        {!loading && !error && (
          <>
            <div className="mb-6 mt-12 flex items-center justify-between">
              <h2 className="text-xl font-bold text-secondary">
                {selectedCategory === 'All'
                  ? 'All Gifts'
                  : selectedCategory}
              </h2>

              <p className="text-sm text-muted-text">
                {filteredTemplates.length} gifts found
              </p>
            </div>

            {filteredTemplates.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface py-16 text-center">
                <p className="text-4xl">🎁</p>

                <h3 className="mt-4 text-xl font-semibold text-secondary">
                  No gifts found
                </h3>

                <p className="mt-2 text-sm text-muted-text">
                  Try another search or category.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTemplates.map((template) => (
                  <div
                    key={template.templateId}
                    className="group overflow-hidden rounded-2xl border border-border bg-surface transition hover:-translate-y-1 hover:shadow-lg"
                  >


                    <Link to={`/gift/${template.templateId}`}>
                      <div className="h-72 bg-soft-rose flex items-center justify-center overflow-hidden p-2">
                        <img
                          src={template.thumbnail}
                          alt={template.title}
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                      </div>
                    </Link>



                    <div className="p-5">
                      <p className="text-xs font-medium uppercase tracking-wide text-primary">
                        {template.category}
                      </p>

                      <h3 className="mt-2 text-lg font-semibold text-secondary">
                        {template.title}
                      </h3>

                      <div className="mt-4 flex items-center justify-between">
                        <p className="text-lg font-bold text-primary">
                          ₹{template.price}
                        </p>

                        <Link
                          to={`/gift/${template.templateId}`}
                          className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

      </div>
    </main>
  )
}

export default ExploreGifts
