
import { useEffect, useRef, useState } from 'react'

const MIN_SPINS = 3
const MAX_SPINS = 4
const SPIN_DURATION = 4500

const WheelScreen = ({ data, theme, onComplete }) => {
    const [rotation, setRotation] = useState(0)
    const [spinning, setSpinning] = useState(false)
    const [selectedOption, setSelectedOption] = useState(null)
    const [spinCount, setSpinCount] = useState(0)

    const spinTimerRef = useRef(null)
    const rotationRef = useRef(0)
    const spinCountRef = useRef(0)

    const accent = theme?.accent || '#f2680c'

    const options = (data?.opt || [])
        .filter((option) => option?.name?.trim())
        .slice(0, 6)

    const colors = [
        '#ffcf70',
        '#ff9b78',
        '#b8e6c8',
        '#f7b7cb',
        '#b9d7f5',
        '#e8c4f5',
    ]



    const spinWheel = () => {
        if (
            spinning ||
            !options.length ||
            spinCountRef.current >= MAX_SPINS
        ) {
            return
        }

        setSpinning(true)
        setSelectedOption(null)

        const segmentAngle = 360 / options.length

        // Pehle actual result select karo
        const selectedIndex = Math.floor(
            Math.random() * options.length
        )

        // Selected segment ka center angle
        const selectedCenter =
            selectedIndex * segmentAngle + segmentAngle / 2

        // Current wheel rotation ko normalize karo
        const currentRotation = rotationRef.current
        const currentNormalized =
            ((currentRotation % 360) + 360) % 360

        // Selected segment ke center ko top pointer par lao
        const targetRotation = (360 - selectedCenter) % 360

        // Current position se required clockwise rotation
        const additionalRotation =
            (targetRotation - currentNormalized + 360) % 360

        // 5 full rounds + exact target
        const finalRotation =
            currentRotation + (360 * 5) + additionalRotation

        rotationRef.current = finalRotation
        setRotation(finalRotation)

        spinTimerRef.current = setTimeout(() => {
            setSelectedOption(options[selectedIndex])

            spinCountRef.current += 1
            setSpinCount(spinCountRef.current)

            setSpinning(false)
            spinTimerRef.current = null
        }, SPIN_DURATION)
    }


    const handleContinue = () => {
        if (!selectedOption || spinning) return

        setSelectedOption(null)
    }

    const handleNext = () => {
        if (
            spinning ||
            spinCountRef.current < MIN_SPINS
        ) {
            return
        }

        if (spinTimerRef.current) {
            clearTimeout(spinTimerRef.current)
            spinTimerRef.current = null
        }

        onComplete?.()
    }

    useEffect(() => {
        return () => {
            if (spinTimerRef.current) {
                clearTimeout(spinTimerRef.current)
            }
        }
    }, [])

    const wheelBackground = options.length
        ? `conic-gradient(${options
            .map((_, index) => {
                const start = (index / options.length) * 100
                const end = ((index + 1) / options.length) * 100

                return `${colors[index % colors.length]} ${start}% ${end}%`
            })
            .join(', ')})`
        : '#ffe9a8'

    const canContinue = spinCount >= MIN_SPINS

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
                Ek baar spin karo!
            </h2>

            <p className="max-w-sm text-base opacity-85 sm:text-lg">
                Dekhte hain tumhare liye kya special message aata hai ❤️
            </p>

            {/* Spin Counter */}
            <div
                className="rounded-full px-5 py-2 text-sm font-bold"
                style={{
                    background: `${accent}18`,
                    color: accent,
                }}
            >
                Spins: {spinCount}/{MAX_SPINS}
                <span className="ml-2">
                    {canContinue ? '🎉 Minimum completed!' : '💗'}
                </span>
            </div>

            {/* Wheel */}
            <div className="relative flex items-center justify-center py-4">
                {/* Pointer */}
                <div
                    className="absolute top-0 z-20"
                    style={{
                        width: 0,
                        height: 0,
                        borderLeft: '15px solid transparent',
                        borderRight: '15px solid transparent',
                        borderTop: `28px solid ${accent}`,
                        filter: 'drop-shadow(0 3px 2px rgba(0,0,0,.2))',
                    }}
                />

                {/* Wheel Circle */}
                <div
                    className="relative h-70 w-70 overflow-hidden rounded-full border-[9px] shadow-xl sm:h-80 sm:w-80"
                    style={{
                        borderColor: '#fff5d9',
                        background: wheelBackground,
                        transform: `rotate(${rotation}deg)`,
                        transition: spinning
                            ? `transform ${SPIN_DURATION}ms cubic-bezier(.12,.75,.18,1)`
                            : 'none',
                    }}
                >
                    {options.map((option, index) => {

                        const angle =
                            (360 / options.length) * index +
                            180 / options.length - 90

                        return (
                            <div
                                key={`${index}-${option.name}`}
                                className="absolute left-1/2 top-1/2 flex w-1/2 origin-left items-center"
                                style={{
                                    transform: `rotate(${angle}deg)`,
                                }}
                            >
                                <div
                                    className="flex w-full items-center justify-center gap-1 pr-2 text-center"
                                    style={{
                                        fontSize: options.length > 4 ? '12px' : '14px',
                                        fontWeight: 800,
                                        color: '#3b2411',
                                    }}
                                >
                                    <span>{option.emoji || '❤️'}</span>

                                    <span className="max-w-18.5 truncate">
                                        {option.name}
                                    </span>
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* Center Spin Button */}
                <button
                    type="button"
                    onClick={spinWheel}
                    disabled={
                        spinning ||
                        !options.length ||
                        spinCount >= MAX_SPINS
                    }
                    className="absolute z-10 flex h-16 w-16 items-center justify-center rounded-full border-4 text-lg font-extrabold shadow-lg disabled:opacity-70"
                    style={{
                        background: '#fff',
                        borderColor: accent,
                        color: accent,
                    }}
                >
                    {spinning ? '...' : 'SPIN'}
                </button>
            </div>

            {/* Selected Result */}
            {selectedOption && (
                <div
                    className="w-full rounded-2xl p-5 shadow-md"
                    style={{
                        maxWidth: 350,
                        background: '#fff7df',
                        border: `2px solid ${accent}55`,
                    }}
                >
                    <div className="mb-2 text-4xl">
                        {selectedOption.emoji || '❤️'}
                    </div>

                    <h3
                        className="text-2xl font-bold"
                        style={{
                            color: accent,
                            fontFamily: "'Baloo 2', sans-serif",
                        }}
                    >
                        {selectedOption.name}
                    </h3>

                    <p
                        className="mt-2 text-lg"
                        style={{ fontFamily: "'Caveat', cursive" }}
                    >
                        {selectedOption.message}
                    </p>

                    <button
                        type="button"
                        onClick={handleContinue}
                        className="mt-4 rounded-full px-7 py-3 font-bold text-white"
                        style={{ background: accent }}
                    >
                        {spinCount < MAX_SPINS
                            ? 'Spin Again ❤️'
                            : 'See Result ❤️'}
                    </button>
                </div>
            )}

            {/* Instructions */}
            {!selectedOption && !spinning && spinCount < MAX_SPINS && (
                <p
                    className="text-sm font-semibold"
                    style={{ color: accent }}
                >
                    {spinCount === 0
                        ? 'Spin button dabao! ❤️'
                        : `${MIN_SPINS - spinCount > 0
                            ? `${MIN_SPINS - spinCount} more spin(s) required`
                            : 'You can spin one more time or continue!'} 💗`}
                </p>
            )}

            {/* Manual Next Button */}
            {canContinue && !selectedOption && !spinning && (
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

export default WheelScreen
