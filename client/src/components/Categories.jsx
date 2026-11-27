
import { useEffect, useMemo } from 'react'

function Categories({
  templates = [],
  search = '',
  setSearch,
  selectedCategory = 'All',
  setSelectedCategory,
}) {
  // MongoDB templates se unique categories aur unke icons nikalna
  const categories = useMemo(() => {
    const categoryMap = new Map()

    templates
      .filter((template) => template.isActive !== false)
      .forEach((template) => {
        const categoryName = template.category?.trim()

        if (!categoryName) return

        const categoryKey = categoryName.toLowerCase()

        if (!categoryMap.has(categoryKey)) {
          categoryMap.set(categoryKey, {
            name: categoryName,
            icon: template.occasion?.icon || '🎁',
          })
        }
      })

    return Array.from(categoryMap.values())
  }, [templates])

  // Smoothly scroll to gift results
  const scrollToGifts = () => {
    document.getElementById('popular')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  // Search complete hone ke baad results tak scroll
  useEffect(() => {
    if (!search.trim()) return

    const timer = setTimeout(() => {
      scrollToGifts()
    }, 500)

    return () => clearTimeout(timer)
  }, [search])

  const handleSearchChange = (e) => {
    setSearch(e.target.value)

    // Search karte waqt category filter reset
    setSelectedCategory('All')
  }
  const handleViewAll = () => {
    setSelectedCategory('All')

    setTimeout(() => {
      scrollToGifts()
    }, 100)
  }

  const handleCategoryClick = (categoryName) => {
    setSearch('')

    setSelectedCategory(
      selectedCategory === categoryName ? 'All' : categoryName
    )

    setTimeout(() => {
      scrollToGifts()
    }, 100)
  }

  return (
    <section
      id="categories"
      className="px-5 py-14 md:px-16 bg-background"
    >
      <div className="max-w-7xl mx-auto">

        {/* Heading */}
        <div className="text-center mb-8">
          <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">
            Find Your Perfect Surprise
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-secondary">
            Explore Categories
          </h2>

          <p className="text-muted-text mt-3 text-sm md:text-base">
            Choose a category and find a special gift for your loved ones.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-xl mx-auto mb-10">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-text">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </span>

            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search gifts..."
              className="w-full pl-12 pr-12 py-3.5 rounded-full border border-border bg-white text-secondary placeholder:text-muted-text focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-text hover:text-primary transition"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Categories */}
        {categories.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5">
            {categories.map((category) => {
              const isSelected =
                selectedCategory === category.name

              return (
                <button
                  type="button"
                  key={category.name}
                  onClick={() => handleCategoryClick(category.name)}
                  className={`group flex flex-col items-center justify-center gap-3 p-5 md:p-7 rounded-2xl border transition-all duration-300 ${isSelected
                    ? 'bg-soft-rose border-primary shadow-md'
                    : 'bg-white border-border hover:border-primary hover:shadow-md hover:-translate-y-1'
                    }`}
                >
                  <span className="text-4xl md:text-5xl transition-transform duration-300 group-hover:scale-110">
                    {category.icon}
                  </span>

                  <h3
                    className={`font-semibold text-sm md:text-base ${isSelected
                      ? 'text-primary'
                      : 'text-secondary'
                      }`}
                  >
                    {category.name}
                  </h3>
                </button>
              )
            })}
          </div>
        ) : (
          <p className="text-center text-muted-text py-8">
            No categories available.
          </p>
        )}



        {/* View All Gifts */}
        <div className="text-center mt-9">
          <button
            type="button"
            onClick={handleViewAll}
            className={`inline-flex items-center gap-2 px-7 py-3 rounded-full font-semibold transition-all duration-300 ${selectedCategory === 'All'
              ? 'bg-primary text-white shadow-md'
              : 'bg-white border border-primary text-primary hover:bg-primary hover:text-white'
              }`}
          >
            View All Gifts

            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>

      </div>
    </section>
  )
}

export default Categories
