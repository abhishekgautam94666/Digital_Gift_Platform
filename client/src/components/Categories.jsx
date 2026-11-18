
const categories = [
  {
    icon: '🎂',
    name: 'Birthday',
    desc: 'Make their day special',
  },
  {
    icon: '💑',
    name: 'Anniversary',
    desc: 'Celebrate your love',
  },
  {
    icon: '❤️',
    name: 'Love',
    desc: 'Say it from the heart',
  },
  {
    icon: '🫶',
    name: 'Friendship',
    desc: 'For your special people',
  },
]
function Categories({
  search,
  setSearch,
  selectedCategory,
  setSelectedCategory,
}) {
  return (
    <section
      id="categories"
      className="px-5 md:px-16 py-14 bg-background"
    >
      <div className="text-center mb-7">
        <p className="text-primary text-sm font-semibold">
          FIND THE PERFECT GIFT
        </p>

        <h2 className="text-3xl md:text-4xl font-semibold mt-3 text-secondary">
          Every moment deserves a surprise.
        </h2>

        <p className="text-muted-text mt-2">
          Choose an occasion or search for your perfect gift.
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-xl mx-auto mb-8">
        <div className="flex items-center gap-3 bg-white border border-border rounded-full px-5 py-3 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
          <span className="text-xl">🔍</span>

          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setSelectedCategory('All')
            }}
            placeholder="Search birthday, love, anniversary gifts..."
            className="w-full outline-none bg-transparent text-secondary placeholder:text-muted-text"
          />

          {search && (
            <button
              onClick={() => setSearch('')}
              className="text-muted-text hover:text-primary"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-5">
        {categories.map((item) => (
          <button
            key={item.name}
            onClick={() =>
              setSelectedCategory(
                selectedCategory === item.name
                  ? 'All'
                  : item.name
              )
            }
            className={`category-card rounded-xl p-4 md:p-5 text-center cursor-pointer transition-all duration-300 border ${selectedCategory === item.name
              ? 'border-primary bg-soft-rose shadow-md'
              : 'border-transparent hover:border-primary/30'
              }`}
          >
            <div className="text-3xl md:text-4xl mb-2">
              {item.icon}
            </div>

            <h3 className="font-semibold text-sm md:text-base text-secondary">
              {item.name}
            </h3>

            <p className="text-xs text-muted-text mt-1">
              {item.desc}
            </p>
          </button>
        ))}
      </div>

      {/* All Categories Button */}
      <div className="text-center mt-5">
        <button
          onClick={() => setSelectedCategory('All')}
          className="text-sm text-primary font-semibold hover:underline"
        >
          View All Gifts
        </button>
      </div>
    </section>
  )
}

export default Categories
