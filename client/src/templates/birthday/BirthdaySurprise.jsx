
import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import confetti from 'canvas-confetti'

function BirthdaySurprise() {
    const [isOpened, setIsOpened] = useState(false)
    const [isCandlesBlown, setIsCandlesBlown] = useState(false)
    const [blownCandles, setBlownCandles] = useState([])
    const [isMessageOpen, setIsMessageOpen] = useState(false)
    const location = useLocation()

    const {
        yourName = '',
        recipientName = 'Priya',
        message = '',
    } = location.state || {}

    const [photoPreviews, setPhotoPreviews] = useState([])

    useEffect(() => {
        const selectedPhotos = location.state?.photos ?? []

        const urls = selectedPhotos.map((file) =>
            URL.createObjectURL(file)
        )

        setPhotoPreviews(urls)

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url))
        }
    }, [location.state])


    // open gift box
    const handleOpen = () => {
        if (isOpened) return

        setIsOpened(true)

        confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
            colors: ['#ff69b4', '#ffb6c1', '#ffd700', '#ffffff'],
        })
    }

    //candle blow
    const handleBlowCandles = () => {
        if (isCandlesBlown) return

            ;[1, 2, 3].forEach((candle, index) => {
                setTimeout(() => {
                    setBlownCandles((prev) => [...prev, candle])

                    if (candle === 3) {
                        setIsCandlesBlown(true)

                        confetti({
                            particleCount: 150,
                            spread: 100,
                            origin: { y: 0.6 },
                        })
                    }
                }, (index + 1) * 700)
            })
    }


    return (
        <main className="relative overflow-hidden min-h-screen bg-[#FFF0F5] flex flex-col items-center justify-center text-center px-6">

            {/* Floating Hearts and Sparkles yahan paste karo */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">

                {/* Left Heart */}
                <motion.div
                    className="absolute left-[10%] top-[35%] text-4xl"
                    animate={{
                        y: [0, -35, 0],
                        rotate: [0, 15, -15, 0],
                        opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                >
                    💗
                </motion.div>

                {/* Right Heart */}
                <motion.div
                    className="absolute right-[12%] top-[45%] text-3xl"
                    animate={{
                        y: [0, -45, 0],
                        x: [0, 12, 0],
                        opacity: [0.4, 1, 0.4],
                    }}
                    transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                >
                    💕
                </motion.div>

                {/* Left Sparkle */}
                <motion.div
                    className="absolute left-[25%] top-[65%] text-3xl"
                    animate={{
                        scale: [0.7, 1.3, 0.7],
                        rotate: [0, 90, 180],
                        opacity: [0.3, 1, 0.3],
                    }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                    }}
                >
                    ✨
                </motion.div>

                {/* Right Sparkle */}
                <motion.div
                    className="absolute right-[25%] top-[25%] text-3xl"
                    animate={{
                        scale: [1, 1.4, 1],
                        opacity: [0.4, 1, 0.4],
                    }}
                    transition={{
                        duration: 3.5,
                        repeat: Infinity,
                    }}
                >
                    ⭐
                </motion.div>

            </div>


            {/* Birthday Welcome Section */}

            <section className="relative z-10 mt-12 flex flex-col items-center">

                {/* Floating Balloons */}

                <div className="flex items-center justify-center gap-10 mb-6">

                    {['🎈', '🎈', '🎈'].map((balloon, index) => (
                        <motion.div
                            key={index}
                            animate={{
                                y: [0, -18, 0],
                                rotate: [0, 8, -8, 0],
                            }}
                            transition={{
                                duration: 2.5 + index * 0.5,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: index * 0.3,
                            }}
                            className="text-5xl"
                        >
                            {balloon}
                        </motion.div>
                    ))}

                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1 }}
                    className="text-5xl mb-5"
                >
                    A Day Made Just For You
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 1 }}
                    className="text-pink-600 font-semibold tracking-[0.3em] uppercase text-sm"
                >
                    Today is your special day
                </motion.p>

                <motion.h1
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.7, duration: 0.8 }}
                    className="text-5xl md:text-7xl font-bold text-secondary mt-5"
                >
                    Happy Birthday,
                    <span className="block text-pink-600 mt-2">
                        {recipientName}! ❤️
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.1, duration: 0.8 }}
                    className="text-lg text-muted-text mt-6 max-w-xl leading-8"
                >
                    A little celebration, a lot of love, and countless reasons to smile.
                </motion.p>

            </section>

            <AnimatePresence mode="wait">
                {!isOpened && (
                    <motion.div
                        key="gift"
                        onClick={handleOpen}
                        initial={{ scale: 0, rotate: -20, opacity: 0 }}
                        animate={{
                            scale: 1,
                            rotate: 0,
                            opacity: 1,
                            y: [0, -12, 0],
                        }}
                        exit={{
                            scale: 0,
                            rotate: 30,
                            opacity: 0,
                        }}
                        transition={{
                            duration: 0.5,
                            y: {
                                duration: 2,
                                repeat: Infinity,
                                ease: 'easeInOut',
                            },
                        }}
                        whileHover={{
                            scale: 1.15,
                            rotateY: 12,
                            rotateX: -8,
                        }}
                        whileTap={{
                            scale: 0.9,
                        }}
                        style={{
                            transformStyle: 'preserve-3d',
                            perspective: 1000,
                        }}
                        className="relative mt-12 text-9xl cursor-pointer drop-shadow-[0_12px_18px_rgba(214,107,131,0.35)]"
                    >
                        {/* Soft glow behind gift */}
                        <motion.div
                            className="absolute inset-0 -z-10 rounded-full bg-pink-300/40 blur-3xl"
                            animate={{
                                scale: [0.8, 1.2, 0.8],
                                opacity: [0.3, 0.7, 0.3],
                            }}
                            transition={{
                                duration: 2.5,
                                repeat: Infinity,
                                ease: 'easeInOut',
                            }}
                        />

                        🎁
                    </motion.div>
                )}
            </AnimatePresence>



            {!isOpened ? (
                <>
                    <p className="text-pink-600 font-medium mt-5">
                        A little surprise is waiting for you!
                    </p>

                    <button
                        onClick={handleOpen}

                        className="mt-8 bg-pink-600 text-white px-8 py-3 rounded-full hover:bg-pink-700 transition"
                    >
                        Open Your Surprise →
                    </button>
                </>
            ) : (

                <AnimatePresence>
                    {isOpened && (
                        <motion.div
                            key="birthday-cake"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                                duration: 0.8,
                                ease: 'easeOut',
                            }}
                            className="mt-8 flex flex-col items-center"
                        >
                            <h2 className="text-3xl md:text-4xl font-bold text-pink-600">
                                Make a Wish! ✨
                            </h2>

                            {/* Birthday Cake */}
                            <div className="relative mt-12 w-80 h-64">

                                {/* Candles */}
                                {!isCandlesBlown && (
                                    <div className="absolute bottom-36 left-1/2 -translate-x-1/2 flex gap-7 z-20">
                                        {[1, 2, 3].map((candle) => (
                                            <div key={candle} className="relative flex flex-col items-center">

                                                {/* Flame */}
                                                <AnimatePresence>
                                                    {!blownCandles.includes(candle) && (
                                                        <motion.div
                                                            initial={{ opacity: 1, scale: 1 }}
                                                            exit={{ opacity: 0, scale: 0, y: -15 }}
                                                            transition={{ duration: 0.35 }}
                                                            animate={{
                                                                scale: [1, 1.2, 0.9, 1],
                                                                rotate: [-5, 5, -5],
                                                            }}
                                                            className="w-3 h-5 rounded-full bg-linear-to-t from-orange-500 via-yellow-300 to-yellow-100 shadow-lg shadow-yellow-400/70"
                                                        />
                                                    )}
                                                </AnimatePresence>

                                                {/* Smoke */}
                                                {blownCandles.includes(candle) && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 5, scale: 0.5 }}
                                                        animate={{ opacity: [0, 0.7, 0], y: -30, scale: 1.5 }}
                                                        transition={{ duration: 1 }}
                                                        className="absolute -top-6 text-gray-400 text-xl"
                                                    >
                                                        〰
                                                    </motion.div>
                                                )}

                                                {/* Candle */}
                                                <div
                                                    className={`w-3 h-10 rounded-sm ${candle === 1
                                                        ? 'bg-pink-400'
                                                        : candle === 2
                                                            ? 'bg-purple-400'
                                                            : 'bg-yellow-400'
                                                        }`}
                                                />

                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Cake Layers */}
                                <motion.div
                                    animate={isCandlesBlown ? { scale: 1 } : { y: 0 }}
                                    transition={{
                                        duration: 0.8,
                                        ease: 'easeIn',
                                    }}
                                    className="absolute bottom-7 left-1/2 -translate-x-1/2 w-full h-40"
                                >

                                    {/* Top Layer */}
                                    <div className="absolute bottom-26.25 left-1/2 -translate-x-1/2 w-36 h-14 rounded-t-2xl rounded-b-lg bg-linear-to-b from-pink-200 to-pink-400 shadow-md">
                                        <div className="h-3 bg-white/80 rounded-t-2xl" />
                                        <div className="absolute bottom-3 left-5 w-3 h-3 rounded-full bg-pink-100" />
                                        <div className="absolute bottom-3 right-5 w-3 h-3 rounded-full bg-pink-100" />
                                    </div>

                                    {/* Middle Layer */}
                                    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-52 h-16 rounded-xl bg-linear-to-b from-purple-200 to-purple-400 shadow-md">
                                        <div className="h-4 bg-white/80 rounded-t-xl" />
                                        <div className="absolute bottom-3 left-8 w-3 h-3 rounded-full bg-purple-100" />
                                        <div className="absolute bottom-3 right-8 w-3 h-3 rounded-full bg-purple-100" />
                                    </div>

                                    {/* Bottom Layer */}
                                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-72 h-14 rounded-xl bg-linear-to-b from-pink-300 to-pink-500 shadow-xl">
                                        <div className="h-4 bg-white/80 rounded-t-xl" />
                                        <div className="absolute bottom-3 left-12 w-3 h-3 rounded-full bg-pink-100" />
                                        <div className="absolute bottom-3 right-12 w-3 h-3 rounded-full bg-pink-100" />
                                    </div>

                                </motion.div>

                                {/* Cake Stand */}
                                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-80 h-4 rounded-full bg-linear-to-b from-gray-100 to-gray-300 shadow-lg" />

                            </div>

                            {/* Blow Candles Section */}
                            {!isCandlesBlown ? (
                                <>
                                    <p className="mt-5 text-muted-text">
                                        Close your eyes and make a wish!
                                    </p>

                                    <button
                                        onClick={handleBlowCandles}
                                        className="mt-6 bg-pink-600 text-white px-8 py-3 rounded-full hover:bg-pink-700 transition"
                                    >
                                        Blow Candles 💨
                                    </button>
                                </>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-6"
                                >
                                    <h3 className="text-2xl font-bold text-pink-600">
                                        Your Wish is on its Way! 💖
                                    </h3>

                                    <p className="mt-3 text-muted-text">
                                        May all your dreams come true!
                                    </p>
                                </motion.div>
                            )}

                            {/* Personal Photo Gallery */}
                            {photoPreviews.length > 0 && (
                                <section className="mt-16 mb-12 w-full max-w-4xl">

                                    <h2 className="text-3xl font-bold text-pink-600 mb-3">
                                        Our Beautiful Memories ❤️
                                    </h2>

                                    <p className="text-muted-text mb-8">
                                        Some special moments captured forever.
                                    </p>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {photoPreviews.map((url, index) => (
                                            <motion.div
                                                key={url}
                                                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                transition={{ delay: index * 0.15 }}
                                                className="overflow-hidden rounded-2xl shadow-lg"
                                            >
                                                <img
                                                    src={url}
                                                    alt={`Memory ${index + 1}`}
                                                    className="w-full h-48 object-cover hover:scale-110 transition duration-500"
                                                />
                                            </motion.div>
                                        ))}
                                    </div>

                                </section>
                            )}

                            {/* Personal Birthday Message */}
                            {/* Tap to Open Birthday Message */}

                            <div className="mt-26 mb-12 flex flex-col items-center">

                                <motion.button
                                    onClick={() => setIsMessageOpen(true)}
                                    whileHover={{ scale: 1.1, rotate: 5 }}
                                    whileTap={{ scale: 0.9 }}
                                    animate={{ y: [0, -8, 0] }}
                                    transition={{
                                        y: {
                                            duration: 2,
                                            repeat: Infinity,
                                            ease: 'easeInOut',
                                        },
                                    }}
                                    className="text-7xl cursor-pointer"
                                >
                                    💌
                                </motion.button>

                                <p className="mt-4 text-lg font-semibold text-pink-600">
                                    A Special Message For You
                                </p>

                                <p className="mt-2 text-sm text-gray-500">
                                    Tap the envelope to open your message ❤️
                                </p>

                                <AnimatePresence>
                                    {isMessageOpen && (
                                        <motion.section
                                            initial={{ opacity: 0, y: 40, scale: 0.8 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 20, scale: 0.9 }}
                                            transition={{ duration: 0.7, ease: 'easeOut' }}
                                            className="mt-8 w-full max-w-xl rounded-3xl bg-white p-8 shadow-xl"
                                        >
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ delay: 0.3, type: 'spring' }}
                                                className="text-4xl mb-4"
                                            >
                                                ❤️
                                            </motion.div>

                                            <h2 className="mb-4 text-3xl font-bold text-pink-600">
                                                A Special Message For {recipientName}
                                            </h2>

                                            <p className="text-lg leading-8 text-gray-600">
                                                {message}
                                            </p>
                                            <p className="mt-6 text-xl font-semibold text-pink-500">
                                                With lots of love! {yourName} 💕
                                            </p>
                                        </motion.section>
                                    )}
                                </AnimatePresence>

                            </div>

                        </motion.div>
                    )}
                </AnimatePresence>

            )}

        </main>
    )
}

export default BirthdaySurprise
