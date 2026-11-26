
import { useState, useRef } from "react"
import { useTypewriter } from "./MissYouEffects"

export default function LetterScreen({
    data = {},
    onComplete,
    burstRef,
}) {
    const [isOpen, setIsOpen] = useState(false)
    const completedRef = useRef(false)

    const recipientName = data.recipientName || "Jaan"
    const senderName = data.senderName || "Main"
    const letter = String(data.letter || "")

    const typedLetter = useTypewriter(letter, 32, true)

    const handleOpen = (event) => {
        if (isOpen) return

        setIsOpen(true)

        burstRef?.current?.burst(
            event.currentTarget,
            35,
            false
        )
    }

    const handleContinue = (event) => {
        if (!isOpen || completedRef.current) return

        completedRef.current = true

        burstRef?.current?.burst(
            event.currentTarget,
            35,
            false
        )

        onComplete?.()
    }

    return (
        <>
            {/* Screen heading */}
            <p className="my-eyebrow">
                1 / 7 · CHITTHI
            </p>

            <h1 className="my-title">
                Tumhare liye ek chitthi
            </h1>

            <p className="my-sub">
                {isOpen
                    ? "Dil se likhe kuch alfaaz tumhare liye..."
                    : "Laal mohar par tap karo aur kholo"}
            </p>

            {/* Envelope */}
            {!isOpen && (
                <div className="my-envelope">
                    <div className="my-env-back" />

                    <div className="my-env-paper" />

                    <div className="my-env-front" />

                    <div className="my-env-flap" />

                    <button
                        type="button"
                        className="my-seal"
                        onClick={handleOpen}
                        aria-label="Open your letter"
                    >
                        ♥
                    </button>
                </div>
            )}

            {/* Opened letter */}
            {isOpen && (
                <div className="my-paper">
                    <div>
                        Mere {recipientName},
                    </div>

                    <div style={{ marginTop: 8 }}>
                        {typedLetter}
                    </div>

                    {typedLetter.length < letter.length && (
                        <span aria-hidden="true">|</span>
                    )}

                    {typedLetter.length >= letter.length && (
                        <div style={{ marginTop: 12 }}>
                            Bahut saara pyaar,
                            <br />
                            <strong>{senderName} ❤️</strong>
                        </div>
                    )}
                </div>
            )}

            {/* Continue button */}
            {isOpen && (
                <button
                    type="button"
                    className="my-btn"
                    onClick={handleContinue}
                >
                    Aage →
                </button>
            )}

            {!isOpen && (
                <p className="my-sub">
                    Ek chhota sa surprise tumhara intezaar kar raha hai ❤️
                </p>
            )}
        </>
    )
}
