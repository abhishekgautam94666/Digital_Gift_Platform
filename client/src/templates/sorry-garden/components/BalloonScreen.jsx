
import { useState } from 'react'

const BalloonScreen = ({ data, theme, onComplete }) => {
  const accent = theme?.accent || '#f2680c'

  const phrase = (data?.ph || 'MAAF KAR DO')
    .toUpperCase()
    .slice(0, 14)

  const letters = phrase
    .split('')
    .filter((letter) => letter !== ' ')

  const [popped, setPopped] = useState([])
  const [completed, setCompleted] = useState(false)

  const isComplete = popped.length === letters.length

  const popBalloon = (index) => {
    if (popped.includes(index) || completed) return

    const updated = [...popped, index]
    setPopped(updated)

    if (updated.length === letters.length) {
      setCompleted(true)
    }
  }

  const handleNext = () => {
    if (!completed) return

    onComplete?.()
  }

  const balloonColors = [
    '#ff8b8b',
    '#ffbd69',
    '#a8dfb0',
    '#b9c9ff',
    '#e7a9d5',
    '#ffe17d',
  ]

  return (
    <div
      className="flex w-full flex-col items-center gap-5 px-3 text-center"
      style={{ color: '#3b2411' }}
    >
      {/* Heading */}
      <h2
        className="text-3xl sm:text-4xl"
        style={{
          fontFamily: "'Pacifico', cursive",
          color: accent,
        }}
      >
        Balloons phodo!
      </h2>

      <p className="max-w-sm text-base opacity-85 sm:text-lg">
        Har balloon ke andar ek secret letter chhupa hai ❤️
      </p>

      {/* Hidden Phrase */}
      <div
        className="flex min-h-14 flex-wrap items-center justify-center gap-2 rounded-2xl px-4 py-3"
        style={{
          background: 'rgba(255,255,255,.6)',
          border: `1px solid ${accent}55`,
        }}
      >
        {letters.map((letter, index) => (
          <span
            key={index}
            className="flex h-9 w-8 items-center justify-center rounded-lg text-xl font-extrabold"
            style={{
              color: popped.includes(index) ? accent : '#b9a58c',
              background: popped.includes(index)
                ? '#fff0ce'
                : '#f5ead9',
            }}
          >
            {popped.includes(index) ? letter : '?'}
          </span>
        ))}
      </div>

      {/* Balloons */}
      <div
        className="grid w-full grid-cols-3 gap-5 py-4 sm:grid-cols-4"
        style={{ maxWidth: 340 }}
      >
        {letters.map((letter, index) => {
          const isPopped = popped.includes(index)

          return (
            <button
              key={index}
              type="button"
              onClick={() => popBalloon(index)}
              disabled={isPopped || completed}
              aria-label={`Pop balloon ${index + 1}`}
              className="relative flex h-24 items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-90"
            >
              {isPopped ? (
                <span
                  className="animate-ping text-3xl"
                  style={{ color: accent }}
                >
                  ✨
                </span>
              ) : (
                <span
                  className="relative flex h-19 w-14.5 items-center justify-center rounded-[50%] text-2xl shadow-md"
                  style={{
                    background: `linear-gradient(135deg, white 0%, ${balloonColors[index % balloonColors.length]} 35%, ${balloonColors[index % balloonColors.length]} 100%)`,
                    animation: `balloonFloat ${2 + (index % 3) * 0.4}s ease-in-out infinite`,
                  }}
                >
                  🎈

                  <span
                    className="absolute bottom-3 left-1/2 h-4 w-px"
                    style={{ background: '#9c8065' }}
                  />
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Progress */}
      <p
        className="text-sm font-semibold"
        style={{ color: accent }}
      >
        {isComplete
          ? 'Secret message mil gaya! ❤️'
          : `${popped.length} / ${letters.length} balloons popped`}
      </p>

      {/* Revealed Message */}
      {isComplete && (
        <div
          className="rounded-2xl px-6 py-4 text-xl font-bold"
          style={{
            background: '#fff0ce',
            color: accent,
            fontFamily: "'Pacifico', cursive",
          }}
        >
          {phrase} ❤️
        </div>
      )}

      {/* Manual Next Button */}
      {completed && (
        <button
          type="button"
          onClick={handleNext}
          className="w-full max-w-xs rounded-full px-6 py-3.5 text-base font-bold text-white shadow-lg transition hover:scale-105 active:scale-95"
          style={{
            background: accent,
            boxShadow: `0 5px 18px ${accent}55`,
          }}
        >
          Next ❤️
        </button>
      )}

      <style>{`
        @keyframes balloonFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }
      `}</style>
    </div>
  )
}

export default BalloonScreen
