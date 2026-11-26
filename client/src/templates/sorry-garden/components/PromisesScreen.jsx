
import { useEffect, useRef, useState } from 'react'

const HOLD_DURATION = 12000

const PromisesScreen = ({ data, theme, onComplete }) => {
  const [progress, setProgress] = useState(0)
  const [completed, setCompleted] = useState(false)

  const intervalRef = useRef(null)
  const progressRef = useRef(0)
  const completedRef = useRef(false)

  const accent = theme?.accent || '#f2680c'

  const promises = (data?.pro || [])
    .filter(Boolean)
    .slice(0, 5)

  const stopHolding = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  const startHolding = () => {
    if (completedRef.current || intervalRef.current) return

    intervalRef.current = setInterval(() => {
      const nextProgress = Math.min(
        progressRef.current + (50 / HOLD_DURATION) * 100,
        100
      )

      progressRef.current = nextProgress
      setProgress(nextProgress)

      if (nextProgress >= 100) {
        stopHolding()

        completedRef.current = true
        setCompleted(true)
      }
    }, 50)
  }

  const handleNext = () => {
    if (!completedRef.current) return

    stopHolding()
    onComplete?.()
  }

  useEffect(() => {
    return () => {
      stopHolding()
    }
  }, [])

  const circumference = 2 * Math.PI * 46

  return (
    <div
      className="flex w-full max-w-md flex-col items-center gap-5 px-3 text-center sm:gap-6"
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
        Mere promises
      </h2>

      <p className="max-w-sm text-sm opacity-85 sm:text-lg">
        Ring ko pakad kar rakho aur mere saare promises suno ❤️
      </p>

      {/* Hold Ring */}
      <button
        type="button"
        onPointerDown={(event) => {
          event.preventDefault()

          if (completedRef.current) return

          event.currentTarget.setPointerCapture(
            event.pointerId
          )

          startHolding()
        }}
        onPointerUp={stopHolding}
        onPointerCancel={stopHolding}
        onLostPointerCapture={stopHolding}
        disabled={completed}
        aria-label="Press and hold the ring to reveal promises"
        className="relative flex h-32 w-32 shrink-0 touch-none select-none items-center justify-center rounded-full transition-transform active:scale-95 disabled:cursor-default sm:h-36 sm:w-36"
        style={{
          background: `radial-gradient(circle, #fff8df 48%, ${accent} 50%, #e6a52d 62%, #fff0c4 65%)`,
          boxShadow: `0 0 30px ${accent}55`,
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        <span className="text-5xl sm:text-6xl" aria-hidden="true">
          💍
        </span>

        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full -rotate-90"
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="rgba(255,255,255,.45)"
            strokeWidth="3"
          />

          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={accent}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={
              circumference * (1 - progress / 100)
            }
          />
        </svg>
      </button>

      {/* Status */}
      <p
        className="text-sm font-semibold sm:text-base"
        style={{ color: accent }}
      >
        {completed
          ? 'Promises complete! ❤️'
          : progress > 0
            ? 'Hold karo... promises reveal ho rahe hain 💗'
            : 'Ring ko press karke hold karo'}
      </p>

      {/* Progress */}
      <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-white/60">
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{
            width: `${progress}%`,
            background: accent,
          }}
        />
      </div>

      <p className="text-xs opacity-60">
        {Math.round(progress)}% completed
      </p>

      {/* Promise List */}
      <div
        className="w-full rounded-2xl p-4 text-left sm:p-5"
        style={{
          maxWidth: 360,
          background: 'rgba(255,255,255,.65)',
          border: '1px solid rgba(242,104,12,.18)',
        }}
      >
        <h3
          className="mb-4 text-center text-lg font-bold sm:text-xl"
          style={{
            fontFamily: "'Baloo 2', sans-serif",
          }}
        >
          Main promise karta/karti hoon...
        </h3>

        <div className="space-y-4">
          {promises.map((promise, index) => {
            const revealAt =
              ((index + 1) / Math.max(promises.length, 1)) * 100

            const isVisible =
              completed || progress >= revealAt

            return (
              <div
                key={`${index}-${promise}`}
                className="flex items-start gap-3 transition-all duration-500"
                style={{
                  opacity: isVisible ? 1 : 0.35,
                  transform: isVisible
                    ? 'translateY(0)'
                    : 'translateY(4px)',
                }}
              >
                <span className="shrink-0">
                  {isVisible ? '💗' : '🔒'}
                </span>

                <span
                  className="wrap-break-word"
                  style={{
                    fontFamily: "'Caveat', cursive",
                    fontSize: '1.2rem',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {isVisible
                    ? promise
                    : 'A promise waiting to bloom...'}
                </span>
              </div>
            )
          })}

          {promises.length === 0 && (
            <p className="text-center text-sm opacity-70">
              No promises added.
            </p>
          )}
        </div>
      </div>

      {/* Manual Next Button */}
      {completed && (
        <button
          type="button"
          onClick={handleNext}
          className="w-full max-w-xs rounded-full px-6 py-3.5 text-base font-bold text-white shadow-lg transition hover:scale-105 active:scale-95 sm:text-lg"
          style={{
            background: accent,
            boxShadow: `0 5px 18px ${accent}55`,
          }}
        >
          Next ❤️
        </button>
      )}
    </div>
  )
}

export default PromisesScreen
