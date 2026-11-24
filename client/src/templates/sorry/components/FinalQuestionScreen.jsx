
import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'

export default function FinalQuestionScreen({
  question,
  thankYou,
  forgiven,
  onForgive,
  accent = '#f2680c',
}) {
  const [noAttempts, setNoAttempts] = useState(0)
  const [noPosition, setNoPosition] = useState({
    left: '58%',
    top: '8px',
  })

  const moveNoButton = () => {
    setNoAttempts((previous) => previous + 1)

    setNoPosition({
      left: `${Math.floor(Math.random() * 65)}%`,
      top: `${Math.floor(Math.random() * 65)}px`,
    })
  }

  const yesScale = Math.min(1 + noAttempts * 0.12, 1.8)

  useEffect(() => {
    if (!forgiven) return

    const timer = setTimeout(() => {
      confetti({
        particleCount: 180,
        spread: 110,
        startVelocity: 45,
        origin: { y: 0.6 },
        colors: [accent, '#F9A8D4', '#FDE68A', '#FFFFFF'],
      })
    }, 150)

    return () => clearTimeout(timer)
  }, [forgiven, accent])

  if (forgiven) {
    return (
      <div className="relative overflow-hidden py-7 text-center">
        <div className="pointer-events-none absolute inset-0">
          {['💗', '✨', '💕', '🌸', '❤️'].map((item, index) => (
            <span
              key={index}
              className="absolute animate-bounce text-2xl"
              style={{
                left: `${8 + index * 19}%`,
                top: `${10 + (index % 2) * 20}%`,
                animationDelay: `${index * 0.2}s`,
              }}
            >
              {item}
            </span>
          ))}
        </div>

        <div
          className="relative z-10 mx-auto flex h-32 w-32 items-center justify-center rounded-full text-7xl"
          style={{
            backgroundColor: `${accent}15`,
            boxShadow: `0 0 45px ${accent}25`,
          }}
        >
          <span className="animate-bounce">🥰</span>
        </div>

        <h2
          className="relative z-10 mt-6 text-3xl font-extrabold"
          style={{ color: accent }}
        >
          Thank You! ❤️
        </h2>

        <p className="relative z-10 mx-auto mt-4 max-w-sm text-sm leading-7 text-gray-600">
          {thankYou}
        </p>

        <div
          className="relative z-10 mt-7 rounded-2xl border p-5"
          style={{
            backgroundColor: `${accent}10`,
            borderColor: `${accent}30`,
          }}
        >
          <div className="text-4xl">💐 ❤️ 🫂</div>

          <p
            className="mt-3 font-bold"
            style={{ color: accent }}
          >
            Ab sab theek hai! 🥹
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Sending you lots of love and happiness.
          </p>
        </div>

        <style>{`
          @media (prefers-reduced-motion: reduce) {
            .animate-bounce {
              animation: none !important;
            }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden py-6 text-center">
      <div className="pointer-events-none absolute inset-0">
        {['💕', '💗', '✨', '❤️'].map((item, index) => (
          <span
            key={index}
            className="absolute animate-pulse text-xl opacity-60"
            style={{
              left: `${10 + index * 25}%`,
              top: `${10 + (index % 2) * 30}%`,
              animationDelay: `${index * 0.4}s`,
            }}
          >
            {item}
          </span>
        ))}
      </div>

      <div
        className="relative z-10 mx-auto flex h-24 w-24 items-center justify-center rounded-full text-6xl"
        style={{ backgroundColor: `${accent}15` }}
      >
        <span className="animate-pulse">🥺</span>
      </div>

      <p
        className="relative z-10 mt-5 text-xs font-bold uppercase tracking-widest"
        style={{ color: accent }}
      >
        One Last Question
      </p>

      <h2 className="relative z-10 mx-auto mt-3 max-w-sm text-xl font-extrabold leading-relaxed text-gray-700 sm:text-2xl">
        {question || 'Maaf kar do na? ❤️'}
      </h2>

      <p className="relative z-10 mt-3 text-sm text-gray-500">
        Please ek baar dil se soch lo... 🥹
      </p>

      <div className="relative z-10 mx-auto mt-8 h-36 w-full max-w-sm overflow-hidden">
        <button
          type="button"
          onClick={onForgive}
          className="absolute left-[5%] top-2 rounded-full px-7 py-3.5 font-bold text-white shadow-lg transition-all duration-300 active:scale-95"
          style={{
            background: `linear-gradient(135deg, ${accent}, ${accent}CC)`,
            boxShadow: `0 8px 24px ${accent}35`,
            transform: `scale(${yesScale})`,
            transformOrigin: 'left center',
          }}
        >
          Haan ❤️
        </button>

        <button
          type="button"
          onPointerEnter={moveNoButton}
          onTouchStart={moveNoButton}
          onClick={moveNoButton}
          className="absolute rounded-full border border-gray-200 bg-white px-7 py-3.5 font-bold text-gray-500 shadow-md transition-all duration-300 hover:bg-gray-50"
          style={{
            left: noPosition.left,
            top: noPosition.top,
          }}
        >
          Nahi 🙈
        </button>
      </div>

      <p className="relative z-10 mt-2 text-xs text-gray-400">
        Hint: Haan button dabao na! 🥰
      </p>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  )
}
