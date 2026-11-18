
import React from 'react'
import { motion } from 'motion/react'

function PhotoMemories({
    photos = [],
    onNext,
}) {
    const memories = [
        'Our first beautiful moment ❤️',
        'Little adventures together ✨',
        'My favourite place is with you 🌹',
        'A memory to cherish forever ♾️',
    ]

    return (
        <div className="min-h-screen px-5 py-16 bg-[radial-gradient(ellipse_at_top,#673044,#351927_55%,#1c1019)]">

            <div className="max-w-5xl mx-auto text-center">

                <p className="text-xs tracking-[4px] uppercase text-[#e9bd9a]">
                    Chapter Two · Our Memories
                </p>

                <motion.h2
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl text-[#ffe8d4] mt-5"
                >
                    Beautiful Moments
                </motion.h2>

                <p className="text-sm text-[#e8cfc4] mt-4">
                    Every picture holds a story. Tap a photo to discover its little secret.
                </p>

                {photos.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">

                        {photos.slice(0, 4).map((photo, index) => (
                            <MemoryCard
                                key={index}
                                photo={photo}
                                caption={memories[index]}
                                index={index}
                            />
                        ))}

                    </div>
                ) : (
                    <div className="mt-12 rounded-2xl border border-[#9b6c65] bg-[#ffffff0a] p-10">
                        <div className="text-5xl mb-4">📸</div>
                        <p className="text-[#e9bd9a]">
                            Your beautiful memories will appear here.
                        </p>
                    </div>
                )}

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onNext}
                    className="mt-12 px-8 py-3 rounded-full bg-[#d6a47e] text-[#351927] text-xs font-semibold tracking-wider"
                >
                    OUR JOURNEY →
                </motion.button>

            </div>
        </div>
    )
}

function MemoryCard({ photo, caption, index }) {
    const [isFlipped, setIsFlipped] = React.useState(false)

    const photoUrl = typeof photo === 'string' ? photo : photo.url

    return (
        <motion.div
            initial={{ opacity: 0, y: 35, rotate: index % 2 === 0 ? -4 : 4 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: index * 0.15 }}
            whileHover={{ y: -8 }}
            onClick={() => setIsFlipped(!isFlipped)}
            className="bg-[#fff0dc] p-3 pb-5 shadow-xl cursor-pointer"
        >
            <div className="h-44 md:h-52 overflow-hidden bg-[#e8cfc4]">
                {!isFlipped ? (
                    <img
                        src={photoUrl}
                        alt={`Our memory ${index + 1}`}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="h-full flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-3xl">❤️</span>
                        <p className="text-sm text-[#713d4a] mt-3">
                            {caption}
                        </p>
                    </div>
                )}
            </div>

            {!isFlipped && (
                <p className="text-center text-sm italic text-[#713d4a] mt-4">
                    Memory {index + 1} ♡
                </p>
            )}
        </motion.div>
    )
}

export default PhotoMemories
