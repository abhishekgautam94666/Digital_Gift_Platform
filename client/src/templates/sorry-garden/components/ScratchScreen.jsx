
import { useCallback, useEffect, useRef, useState } from 'react'

const ScratchScreen = ({ data, theme, onComplete }) => {
  const canvasRef = useRef(null)
  const isDrawingRef = useRef(false)
  const completedRef = useRef(false)
  const lastCheckRef = useRef(0)

  const [progress, setProgress] = useState(0)
  const [revealed, setRevealed] = useState(false)

  const accent = theme?.accent || '#f2680c'

  const mistakes = (data?.mis || [])
    .filter(Boolean)
    .slice(0, 4)

  // Scratch coating initialize karo
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const gradient = ctx.createLinearGradient(0, 0, 300, 200)

    gradient.addColorStop(0, '#ffb300')
    gradient.addColorStop(0.5, '#ffe27a')
    gradient.addColorStop(1, '#ff8c1a')

    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 300, 200)

    ctx.fillStyle = 'rgba(120,60,0,.3)'
    ctx.font = '700 20px "Baloo 2", sans-serif'
    ctx.textAlign = 'center'

    for (let y = 40; y < 200; y += 46) {
      ctx.fillText('✦ SCRATCH KARO ✦', 150, y)
    }
  }, [])

  // Scratch progress calculate karo
  const checkScratchProgress = useCallback(() => {
    const canvas = canvasRef.current

    if (!canvas || completedRef.current) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    ).data

    let transparentPixels = 0
    let totalPixels = 0

    for (let i = 3; i < imageData.length; i += 64) {
      totalPixels++

      if (imageData[i] < 30) {
        transparentPixels++
      }
    }

    const percentage = totalPixels
      ? Math.round((transparentPixels / totalPixels) * 100)
      : 0

    const actualProgress = Math.min(
      100,
      Math.round(percentage * 1.7)
    )

    setProgress(actualProgress)

    if (percentage >= 45) {
      completedRef.current = true
      isDrawingRef.current = false

      setRevealed(true)
      setProgress(100)
    }
  }, [])

  // Scratch action
  const scratch = (event) => {
    const canvas = canvasRef.current

    if (!canvas || completedRef.current) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()

    const x =
      ((event.clientX - rect.left) / rect.width) * canvas.width

    const y =
      ((event.clientY - rect.top) / rect.height) * canvas.height

    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, 22, 0, Math.PI * 2)
    ctx.fill()

    const now = Date.now()

    if (now - lastCheckRef.current > 150) {
      lastCheckRef.current = now
      checkScratchProgress()
    }
  }

  const handlePointerDown = (event) => {
    if (completedRef.current) return

    event.preventDefault()

    isDrawingRef.current = true

    event.currentTarget.setPointerCapture(event.pointerId)

    scratch(event)
  }

  const handlePointerMove = (event) => {
    if (!isDrawingRef.current || completedRef.current) return

    event.preventDefault()
    scratch(event)
  }

  const handlePointerUp = (event) => {
    isDrawingRef.current = false

    if (
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    checkScratchProgress()
  }

  // Manual Next button
  const handleNext = () => {
    if (!completedRef.current) return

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
        Meri galti
      </h2>

      <p className="max-w-sm text-base opacity-85 sm:text-lg">
        Ungli se kheench ke scratch karo ❤️
      </p>

      {/* Scratch Card */}
      <div
        className="relative w-full overflow-hidden rounded-[18px] shadow-xl"
        style={{
          maxWidth: 310,
          aspectRatio: '3 / 2',
        }}
      >
        {/* Hidden Content */}
        <div
          className="absolute inset-0 flex flex-col justify-center gap-2 overflow-y-auto p-4 text-left"
          style={{
            background: '#fff3c4',
            fontFamily: "'Caveat', cursive",
            fontSize: '1.25rem',
            lineHeight: 1.35,
          }}
        >
          <strong
            className="text-center text-2xl"
            style={{
              color: accent,
              fontFamily: "'Baloo 2', sans-serif",
            }}
          >
            Meri galtiyan
          </strong>

          {mistakes.map((mistake, index) => (
            <div key={`${index}-${mistake}`}>
              ✖ {mistake}
            </div>
          ))}

          <strong className="mt-1 text-center text-green-700">
            Maine seekh liya ✔
          </strong>
        </div>

        {/* Scratch Layer */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            width={300}
            height={200}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="absolute inset-0 h-full w-full cursor-crosshair"
            style={{ touchAction: 'none' }}
          />
        )}
      </div>

      {/* Progress */}
    

      {/* Manual Next Button */}
      {revealed && (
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
    </div>
  )
}

export default ScratchScreen
