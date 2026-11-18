
import { motion } from 'motion/react'

function LoveLetter({
    yourName = 'Your Love',
    recipientName = 'My Favourite Person',
    message = 'Every moment with you becomes a memory I want to keep forever. Thank you for being my happiness.',
    onNext,
}) {
    return (
        <div className="min-h-screen flex items-center justify-center px-5 py-12 bg-[radial-gradient(ellipse_at_top,#673044,#351927_55%,#1c1019)]">

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9 }}
                className="w-full max-w-lg"
            >
                <p className="text-center text-xs tracking-[4px] uppercase text-[#e9bd9a] mb-5">
                    A Letter From The Heart
                </p>

                <div className="bg-[#fff0dc] text-[#713d4a] rounded-sm shadow-2xl p-7 md:p-10 relative">

                    <div className="absolute inset-3 border border-[#d8b8a0] pointer-events-none" />

                    <div className="relative text-center">

                        <p className="text-sm mb-5">
                            Dear {recipientName},
                        </p>

                        <h2 className="text-3xl md:text-4xl mb-6">
                            My Dearest Love
                        </h2>

                        <div className="text-3xl mb-6">🌹</div>

                        <p className="text-sm leading-8">
                            {message}
                        </p>

                        <p className="mt-8 text-sm italic">
                            Forever yours,
                        </p>

                        <h3 className="text-2xl mt-2">
                            {yourName} ♡
                        </h3>

                    </div>
                </div>

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onNext}
                    className="block mx-auto mt-9 px-8 py-3 rounded-full bg-[#d6a47e] text-[#351927] text-xs font-semibold tracking-wider"
                >
                    OUR MEMORIES →
                </motion.button>

            </motion.div>
        </div>
    )
}

export default LoveLetter
