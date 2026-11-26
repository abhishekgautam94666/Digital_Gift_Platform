
import { useState } from 'react'
import confetti from 'canvas-confetti'

const FinalScreen = ({ data, theme, onReplay }) => {
    const [forgiven, setForgiven] = useState(false)

    const [noPosition, setNoPosition] = useState({
        x: 0,
        y: 0,
    })

    const accent = theme?.accent || '#f2680c'

    const noMessages = [
        'Pakka nahi? 🥺',
        'Please maan jao!',
        'Ek chance aur? ❤️',
        'Aise mat karo 😭',
        'Soch lo na!',
    ]

    const [noMessageIndex, setNoMessageIndex] = useState(0)

    // No button mouse hover ya touch par move hoga
    const moveNoButton = () => {
        const newX = Math.floor(Math.random() * 180) - 90
        const newY = Math.floor(Math.random() * 100) - 50

        setNoPosition({
            x: newX,
            y: newY,
        })

        setNoMessageIndex(
            (previous) => (previous + 1) % noMessages.length
        )
    }

    const handleForgive = () => {
        setForgiven(true)

        confetti({
            particleCount: 180,
            spread: 100,
            origin: { y: 0.65 },
            colors: [
                accent,
                '#ffcf70',
                '#ff9b78',
                '#f7b7cb',
                '#ffffff',
            ],
        })
    }

    const handleReplay = () => {
        setCurrentStage(0)
        setReplayKey((previous) => previous + 1)
    }

    return (
        <div
            className="flex min-h-107.5 w-full flex-col items-center justify-center gap-6 px-4 py-8 text-center"
            style={{ color: '#3b2411' }}
        >
            {!forgiven ? (
                <>
                    <div className="text-7xl">🥺❤️</div>

                    <h2
                        className="max-w-md text-3xl sm:text-4xl"
                        style={{
                            fontFamily: "'Pacifico', cursive",
                            color: accent,
                        }}
                    >
                        {data?.q || 'Maaf kar do na?'}
                    </h2>

                    <p
                        className="max-w-sm text-lg"
                        style={{ fontFamily: "'Caveat', cursive" }}
                    >
                        Tum mere liye bahut special ho. Ek baar phir se muskura do na! ❤️
                    </p>

                    <div
                        className="relative flex min-h-37.5 w-full items-center justify-center gap-5"
                        style={{ maxWidth: 340 }}
                    >
                        {/* Yes Button */}
                        <button
                            type="button"
                            onClick={handleForgive}
                            className="z-10 rounded-full px-9 py-3 text-lg font-extrabold text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
                            style={{ background: accent }}
                        >
                            Yes! ❤️
                        </button>

                        {/* No Button - Hover par move hoga */}
                        <button
                            type="button"
                            onMouseEnter={moveNoButton}
                            onTouchStart={(event) => {
                                event.preventDefault()
                                moveNoButton()
                            }}
                            onClick={(event) => {
                                event.preventDefault()
                                moveNoButton()
                            }}
                            className="absolute rounded-full border-2 px-8 py-3 text-lg font-bold shadow-sm transition-all duration-200"
                            style={{
                                background: '#fff',
                                borderColor: accent,
                                color: accent,
                                left: '50%',
                                top: '50%',
                                transform: `translate(calc(-50% + ${noPosition.x}px), calc(-50% + ${noPosition.y}px))`,
                                transition: 'transform 180ms ease',
                                zIndex: 20,
                            }}
                        >
                            No 🙈
                        </button>
                    </div>

                    <p
                        className="min-h-7 text-base font-semibold"
                        style={{ color: accent }}
                    >
                        {noMessages[noMessageIndex]}
                    </p>
                </>
            ) : (
                <>
                    <div className="animate-bounce text-8xl">🥰</div>

                    <h2
                        className="text-3xl sm:text-4xl"
                        style={{
                            fontFamily: "'Pacifico', cursive",
                            color: accent,
                        }}
                    >
                        Thank You! ❤️
                    </h2>

                    <p
                        className="max-w-md whitespace-pre-wrap text-2xl"
                        style={{
                            fontFamily: "'Caveat', cursive",
                        }}
                    >
                        {data?.ty || 'Ab kabhi nahi rulaunga/rulaungi. Promise. ❤️'}
                    </p>

                    <div className="text-4xl">
                        💐 💗 🧸 💖 🌸
                    </div>

                    <p
                        className="text-lg font-semibold"
                        style={{ color: accent }}
                    >
                        You made my day special! ❤️
                    </p>

                    {/* Replay Button */}
                    <button
                        type="button"
                        onClick={() => {
                            console.log('Replay clicked')
                            onReplay?.()
                        }}
                        className="mt-3 rounded-full px-9 py-3.5 text-lg font-extrabold text-white shadow-lg"
                        style={{ background: accent }}
                    >
                        ↻ Replay Garden ❤️
                    </button>
                </>
            )}
        </div>
    )
}

export default FinalScreen
