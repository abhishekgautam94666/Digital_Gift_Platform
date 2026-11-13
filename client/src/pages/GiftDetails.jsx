import { useParams, useNavigate } from 'react-router-dom'

const gifts = [
  {
    id: 1,
    title: 'A Birthday Surprise',
    category: 'Birthday',
    price: 199,
    emoji: '🎂',
    description: 'Make their birthday extra special with a personalized surprise.',
  },
  {
    id: 2,
    title: 'Our Love Story',
    category: 'Anniversary',
    price: 249,
    emoji: '💌',
    description: 'Celebrate your beautiful journey together.',
  },
  {
    id: 3,
    title: 'Reasons I Love You',
    category: 'Love',
    price: 149,
    emoji: '💗',
    description: 'Share all the little reasons why someone is special.',
  },
]

function GiftDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const gift = gifts.find((item) => item.id === Number(id))

  if (!gift) {
    return <h1 className="p-10 text-2xl">Gift not found!</h1>
  }

  return (
    <section className="min-h-screen bg-background px-6 md:px-16 py-16">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">

        <div
          className="h-96 rounded-3xl flex items-center justify-center"
          style={{ backgroundColor: '#FCE5DC' }}
        >
          <span className="text-9xl">{gift.emoji}</span>
        </div>

        <div>
          <p className="text-primary font-semibold">{gift.category}</p>

          <h1 className="text-4xl font-bold mt-3">
            {gift.title}
          </h1>

          <p className="text-muted-text mt-5 leading-7">
            {gift.description}
          </p>

          <p className="text-2xl font-bold mt-6">
            ₹{gift.price}
          </p>

          <button
            onClick={() => navigate(`/customize/${gift.id}`)}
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