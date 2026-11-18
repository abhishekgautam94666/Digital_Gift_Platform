
import { useState } from 'react'
import { motion } from 'motion/react'

function AnniversaryEnvelope({ onNext }) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-5 text-center bg-[radial-gradient(ellipse_at_top,#673044,#351927_55%,#1c1019)]">

            <p className="text-xs tracking-[4px] text-[#e9bd9a] uppercase">
                A Little Something For You
            </p>

            <h1 className="text-4xl md:text-5xl text-[#ffe8d4] mt-6 mb-3">
                Our Love Story
            </h1>

            <p className="text-sm text-[#e8cfc4] max-w-sm">
                Some stories are written in books. Ours is written in every little moment we've shared.
            </p>

            <motion.div
                className="relative w-64 h-44 mt-16 cursor-pointer"
                whileHover={{ scale: 1.04 }}
                onClick={() => setIsOpen(!isOpen)}
            >
                {/* Envelope */}
                <div className="absolute inset-0 bg-[#c58e76] rounded-md shadow-2xl" />

                {/* Letter */}
                <motion.div
                    className="absolute left-4 right-4 top-3 h-36 bg-[#fff0dc] text-[#713d4a] rounded-sm flex flex-col items-center justify-center p-3"
                    animate={{ y: isOpen ? -100 : 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <p className="text-sm">To My Favourite Person</p>
                    <p className="text-2xl mt-3">With All My Love ♡</p>
                </motion.div>

                {/* Envelope flap */}
                <motion.div
                    className="absolute inset-0 bg-[#e0b69a]"
                    style={{
                        clipPath: 'polygon(0 0, 100% 0, 50% 65%)',
                        transformOrigin: 'top',
                    }}
                    animate={{ rotateX: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.7 }}
                />

                {/* Heart seal */}
                {!isOpen && (
                    <div className="absolute left-1/2 top-20 -translate-x-1/2 w-10 h-10 rounded-full bg-[#8c394c] text-[#f9d8b5] flex items-center justify-center text-xl">
                        ♥
                    </div>
                )}
            </motion.div>


            <p className="text-[#e9bd9a] text-sm mt-8">
                {isOpen ? 'Your letter is waiting for you ❤️' : 'Tap the envelope to open it'}
            </p>

            {isOpen && (
                <motion.button
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={onNext}
                    className="mt-8 px-8 py-3 rounded-full bg-[#d6a47e] text-[#351927] text-xs font-semibold tracking-wider"
                >
                    READ OUR LETTER →
                </motion.button>
            )}

        </div>
    )
}

export default AnniversaryEnvelope
