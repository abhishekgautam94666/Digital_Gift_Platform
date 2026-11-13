
import { useNavigate } from 'react-router-dom'


const gifts = [
  {
    id: 1,
    title: 'A Birthday Surprise',
    category: 'Birthday',
    price: 199,
    emoji: '🎂',
    bg: '#FCE5DC',
  },
  {
    id: 2,
    title: 'Our Love Story',
    category: 'Anniversary',
    price: 249,
    emoji: '💌',
    bg: '#F4E3E9',
  },
  {
    id: 3,
    title: 'Reasons I Love You',
    category: 'Love',
    price: 149,
    emoji: '💗',
    bg: '#F9E9DF',
  },
]

function PopularGifts() {
  const navigate = useNavigate()
  return (
    <section id="popular" className="px-6 md:px-16 py-20">

      {/* Section Heading */}
      <div className="flex flex-wrap justify-between items-end mb-10 gap-4">
        <div>
          <p className="text-primary text-sm font-semibold">
            CUSTOMER FAVOURITES
          </p>

          <h2 className="text-3xl md:text-4xl font-semibold mt-2">
            Made to make them smile.
          </h2>
        </div>

        <a href="#categories" className="text-primary-dark font-semibold text-sm">
          Explore all gifts →
        </a>
      </div>

      {/* Gift Cards */}
      <div className="grid md:grid-cols-3 gap-7">
        {gifts.map((gift) => (
          <div
            key={gift.id}
            className="gift-item bg-surface rounded-2xl overflow-hidden border border-border"
          >

            <div
              className="h-64 flex items-center justify-center"
              style={{ backgroundColor: gift.bg }}
            >
              <span className="text-8xl">{gift.emoji}</span>
            </div>

            <div className="p-5">
              <p className="text-xs text-primary font-semibold">
                {gift.category}
              </p>

              <h3 className="text-xl font-semibold mt-2">
                {gift.title}
              </h3>

              <div className="flex justify-between items-center mt-5">
                <span className="font-bold">
                  ₹{gift.price}
                </span>

                <button onClick={() => navigate(`/gift/${gift.id}`)} className="bg-secondary text-white px-5 py-2.5 rounded-full text-sm hover:bg-primary transition">
                  Customize →
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

    </section>
  )
}

export default PopularGifts
