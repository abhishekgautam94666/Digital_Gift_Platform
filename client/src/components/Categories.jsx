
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

function Categories() {
  return (
    <section
      id="categories"
      className="px-6 md:px-16 py-16 bg-surface"
    >
      <div className="text-center mb-10">
        <p className="text-primary text-sm font-semibold">
          FIND THE PERFECT GIFT
        </p>

        <h2 className="text-3xl md:text-4xl font-semibold mt-3">
          Every moment deserves a surprise.
        </h2>

        <p className="text-muted-text mt-3">
          Choose an occasion and make it unforgettable.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((item) => (
          <div
            key={item.name}
            className="category-card rounded-2xl p-6 text-center cursor-pointer"
          >
            <div className="text-5xl mb-5">
              {item.icon}
            </div>

            <h3 className="font-semibold text-lg">
              {item.name}
            </h3>

            <p className="text-xs text-muted-text mt-2">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Categories
