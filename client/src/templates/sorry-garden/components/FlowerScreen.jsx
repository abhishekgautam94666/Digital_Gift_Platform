import { useEffect, useRef, useState } from 'react'

const FlowerScreen = ({
  data,
  theme,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0)
  const [bloomed, setBloomed] = useState(false)

  const intervalRef = useRef(null)
  const completedRef = useRef(false)

  const accent = theme?.accent || '#f2680c'

  const stopWatering = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  const startWatering = (event) => {
    event.preventDefault()

    if (bloomed || completedRef.current || intervalRef.current) {
      return
    }

    intervalRef.current = setInterval(() => {
      setProgress((previous) => {
        const next = Math.min(previous + 1.6, 100)

        if (next >= 100) {
          stopWatering()

          if (!completedRef.current) {
            completedRef.current = true
            setBloomed(true)
            onComplete?.()
          }
        }

        return next
      })
    }, 40)
  }

  useEffect(() => {
    return () => stopWatering()
  }, [])

  return (
    <div
      className="flex w-full flex-col items-center gap-5 text-center"
      style={{ color: '#3b2411' }}
    >
      <h1
        className="text-3xl font-normal sm:text-4xl"
        style={{
          fontFamily: "'Pacifico', cursive",
          color: accent,
        }}
      >
        Sorry, {data?.name || 'Jaan'}
      </h1>

      <p className="max-w-sm text-base opacity-85 sm:text-lg">
        {bloomed
          ? data?.bm || 'Phool khil gaya! ❤️'
          : 'Phool murjha gaya hai. Paani do, wo khil jayega.'}
      </p>

      {/* Flower illustration */}
      <div className="relative flex h-64 w-64 items-center justify-center">
        <svg
          viewBox="0 0 200 240"
          className="h-full w-full overflow-visible"
        >
          {/* Pot */}
          <path
            d="M62 198 L138 198 L127 238 L73 238 Z"
            fill="#c9733a"
          />

          <rect
            x="56"
            y="190"
            width="88"
            height="13"
            rx="5"
            fill="#e08a4a"
          />

          {/* Stem */}
          <g
            style={{
              transformOrigin: '100px 195px',
              transform: `rotate(${(1 - progress / 100) * 38}deg)`,
              transition: 'transform 0.15s linear',
            }}
          >
            <path
              d="M100 195 L100 95"
              stroke="#3aa655"
              strokeWidth="7"
              strokeLinecap="round"
            />

            {/* Leaves */}
            <ellipse
              cx="82"
              cy="155"
              rx="17"
              ry="7"
              fill="#4cbf68"
              transform="rotate(-28 82 155)"
            />

            <ellipse
              cx="119"
              cy="138"
              rx="17"
              ry="7"
              fill="#4cbf68"
              transform="rotate(28 119 138)"
            />

            {/* Flower petals */}
            <g
              style={{
                transformOrigin: '100px 90px',
                transform: `rotate(${(1 - progress / 100) * 55}deg) scale(${0.6 + (progress / 100) * 0.5})`,
                filter: `saturate(${0.1 + (progress / 100) * 0.9})`,
                transition: 'all 0.15s linear',
              }}
            >
              {Array.from({ length: 8 }).map((_, index) => {
                const angle = index * 45

                return (
                  <ellipse
                    key={angle}
                    cx="100"
                    cy="64"
                    rx="11"
                    ry="23"
                    fill={index % 2 === 0 ? '#ff9a1f' : '#ffc21a'}
                    transform={`rotate(${angle} 100 90)`}
                  />
                )
              })}

              <circle
                cx="100"
                cy="90"
                r="15"
                fill="#8a4b14"
              />
            </g>
          </g>
        </svg>

        {/* Water droplets */}
        {!bloomed && progress > 0 && (
          <div className="pointer-events-none absolute inset-0">
            {[0, 1, 2].map((item) => (
              <span
                key={item}
                className="absolute animate-bounce text-xl"
                style={{
                  left: `${35 + item * 15}%`,
                  top: `${20 + item * 8}%`,
                  animationDelay: `${item * 0.2}s`,
                }}
              >
                💧
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="w-full max-w-xs">
        <div
          className="h-3 overflow-hidden rounded-full"
          style={{ background: 'rgba(59,36,17,0.15)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-100"
            style={{
              width: `${progress}%`,
              background: accent,
            }}
          />
        </div>

        <p className="mt-2 text-sm font-bold">
          {Math.round(progress)}%
        </p>
      </div>

      {/* Water button */}
      <button
        type="button"
        onPointerDown={startWatering}
        onPointerUp={stopWatering}
        onPointerLeave={stopWatering}
        onPointerCancel={stopWatering}
        disabled={bloomed}
        className="rounded-full px-7 py-3 text-lg font-bold text-white shadow-lg transition active:scale-95 disabled:cursor-default disabled:opacity-70"
        style={{
          background: accent,
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        {bloomed ? 'Phool khil gaya ✔' : 'Paani do 🌱'}
      </button>
    </div>
  )
}

export default FlowerScreen