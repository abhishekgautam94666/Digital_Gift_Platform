
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

function PromiseSection({ onNext }) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-5 py-12 text-center bg-[radial-gradient(ellipse_at_top,#673044,#351927_55%,#1c1019)]">

            <p className="text-xs tracking-[4px] uppercase text-[#e9bd9a]">
                Chapter Four · A Promise
            </p>

            <h2 className="text-4xl md:text-5xl text-[#ffe8d4] mt-6">
                A Promise Forever
            </h2>

            <p className="text-sm text-[#e8cfc4] max-w-sm mt-4">
                Some promises are not spoken. They are felt in every moment we spend together.
            </p>

            {/* Gift Box */}
            <motion.div
                className="relative w-48 h-40 mt-20 cursor-pointer"
                whileHover={!isOpen ? { scale: 1.05 } : {}}
                onClick={() => setIsOpen(true)}
            >

                {/* Gift Body */}
                <div className="absolute bottom-0 w-full h-28 bg-linear-to-br from-[#a64d5c] to-[#713344] border border-[#e9bd9a] rounded-md shadow-2xl" />

                {/* Ribbon */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-7 h-28 bg-[#e9c49f] z-10" />

                {/* Gift Lid */}
                <motion.div
                    className="absolute top-3 -left-3 w-[calc(100%+24px)] h-9 rounded-md bg-[#d5a17e] border border-[#f0c9a8] z-20"
                    animate={{
                        y: isOpen ? -100 : 0,
                        rotate: isOpen ? -15 : 0,
                    }}
                    transition={{ duration: 0.7 }}
                />

                {!isOpen && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-4xl z-30">
                        🎀
                    </div>
                )}
            </motion.div>

            {/* Ring Reveal */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.2, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: -10 }}
                        transition={{ duration: 0.8, type: 'spring' }}
                        className="mt-5"
                    >
                        <div className="text-7xl">💍</div>

                        <h3 className="text-2xl text-[#ffe8d4] mt-5">
                            My Promise To You
                        </h3>

                        <p className="text-sm text-[#e8cfc4] max-w-sm mt-3 leading-7">
                            I promise to stand beside you, celebrate your happiness and choose you again, every single day.
                        </p>

                        <p className="text-[#e9bd9a] mt-5 italic">
                            Today, Tomorrow & Forever ♡
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>

            {!isOpen && (
                <p className="text-[#e9bd9a] text-sm mt-8">
                    Tap to open your special gift 🎁
                </p>
            )}

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onNext}
                disabled={!isOpen}
                className="mt-12 px-8 py-3 rounded-full bg-[#d6a47e] text-[#351927] text-xs font-semibold tracking-wider disabled:opacity-40 disabled:cursor-not-allowed"
            >
                FINAL SURPRISE →
            </motion.button>

        </div>
    )
}

export default PromiseSection
