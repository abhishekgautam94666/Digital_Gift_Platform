
import { useRef, useState } from 'react'

const HeartScreen = ({ theme, onComplete }) => {
  const [position, setPosition] = useState({ x: 20, y: 190 })
  const [dragging, setDragging] = useState(false)
  const [completed, setCompleted] = useState(false)

  const containerRef = useRef(null)
  const pieceRef = useRef(null)
  const dragOffset = useRef({ x: 0, y: 0 })

  const accent = theme?.accent || '#f2680c'

  const handlePointerDown = (event) => {
    if (completed) return

    event.preventDefault()

    event.currentTarget.setPointerCapture(event.pointerId)

    const rect = event.currentTarget.getBoundingClientRect()

    dragOffset.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    }

    setDragging(true)
  }

  const handlePointerMove = (event) => {
    if (
      !dragging ||
      completed ||
      !containerRef.current
    ) {
      return
    }

    const container = containerRef.current.getBoundingClientRect()

    const pieceWidth = pieceRef.current?.offsetWidth || 76
    const pieceHeight = pieceRef.current?.offsetHeight || 76

    const x =
      event.clientX -
      container.left -
      dragOffset.current.x

    const y =
      event.clientY -
      container.top -
      dragOffset.current.y

    setPosition({
      x: Math.max(
        0,
        Math.min(x, container.width - pieceWidth)
      ),
      y: Math.max(
        0,
        Math.min(y, container.height - pieceHeight)
      ),
    })
  }

  const handlePointerUp = () => {
    if (!dragging || completed) {
      setDragging(false)
      return
    }

    setDragging(false)

    if (!pieceRef.current || !containerRef.current) return

    const piece = pieceRef.current.getBoundingClientRect()

    const target = containerRef.current.querySelector(
      '[data-heart-target]'
    )?.getBoundingClientRect()

    if (!target) return

    const pieceCenterX = piece.left + piece.width / 2
    const pieceCenterY = piece.top + piece.height / 2

    const targetCenterX = target.left + target.width / 2
    const targetCenterY = target.top + target.height / 2

    const distance = Math.hypot(
      pieceCenterX - targetCenterX,
      pieceCenterY - targetCenterY
    )

    if (distance < 65) {
      setCompleted(true)
    }
  }

  const handleNext = () => {
    if (!completed) return

    onComplete?.()
  }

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
        Jodo mera dil
      </h2>

      <p className="max-w-sm text-base opacity-85 sm:text-lg">
        Mere dil ka tukda wapas jod do ❤️
      </p>

      {/* Heart Game Area */}
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-3xl"
        style={{
          maxWidth: 340,
          height: 300,
          background: 'rgba(255,255,255,.45)',
          border: `2px dashed ${accent}55`,
          touchAction: 'none',
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Broken Heart Target */}
        <div
          data-heart-target
          className="absolute flex items-center justify-center"
          style={{
            width: 110,
            height: 110,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <svg viewBox="0 0 100 100" width="110" height="110">
            <path
              d="M50 88 C35 72 8 54 8 31 C8 12 31 3 45 20 L50 29 L55 20 C69 3 92 12 92 31 C92 54 65 72 50 88Z"
              fill="#ffb2b2"
              opacity=".5"
              stroke={accent}
              strokeWidth="2"
              strokeDasharray="5 4"
            />

            {!completed && (
              <path
                d="M50 29 L43 44 L54 51 L45 65 L52 78"
                fill="none"
                stroke={accent}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
        </div>

        {/* Draggable Heart Piece */}
        {!completed && (
          <div
            ref={pieceRef}
            onPointerDown={handlePointerDown}
            className="absolute flex h-19 w-19 cursor-grab items-center justify-center active:cursor-grabbing"
            style={{
              left: position.x,
              top: position.y,
              touchAction: 'none',
              userSelect: 'none',
              zIndex: 2,
            }}
          >
            <span
              className="text-6xl"
              style={{
                filter: 'drop-shadow(0 5px 5px rgba(0,0,0,.15))',
              }}
            >
              ❤️
            </span>
          </div>
        )}

        {/* Completed Screen */}
        {completed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <span className="text-7xl">❤️</span>

            <strong
              className="text-2xl"
              style={{
                color: accent,
                fontFamily: "'Pacifico', cursive",
              }}
            >
              Dil jud gaya!
            </strong>
          </div>
        )}
      </div>

      {/* Status Message */}
      <p
        className="text-sm font-semibold"
        style={{ color: accent }}
      >
        {completed
          ? 'Thank you for fixing my heart ❤️'
          : 'Heart ke tukde ko drag karke center mein lao'}
      </p>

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

export default HeartScreen
