import axios from 'axios'
import { useState, useEffect, useRef } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import confetti from 'canvas-confetti'
const API_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:8000'

function BirthdaySurprise() {
    const [isOpened, setIsOpened] = useState(false)
    const [isCandlesBlown, setIsCandlesBlown] = useState(false)
    const [blownCandles, setBlownCandles] = useState([])
    const [isMessageOpen, setIsMessageOpen] = useState(false)
    const messageSectionRef = useRef(null)
    const location = useLocation()
    const shareUrl = location.state?.shareUrl || ''
    const { shareToken } = useParams()

    const [fetchedGift, setFetchedGift] = useState(null)
    const [isGiftLoading, setIsGiftLoading] = useState(false)
    const [giftError, setGiftError] = useState('')

    useEffect(() => {
        if (!shareToken) return

        const fetchGift = async () => {
            try {
                setIsGiftLoading(true)
                setGiftError('')

                const response = await axios.get(
                    `${API_URL}/api/gifts/${shareToken}`
                )

                setFetchedGift(response.data.gift)
            } catch (error) {
                setGiftError(
                    error.response?.data?.message || 'Gift not found'
                )
            } finally {
                setIsGiftLoading(false)
            }
        }

        fetchGift()
    }, [shareToken])


    const handleMessageOpen = () => {
        setIsMessageOpen(true)

        setTimeout(() => {
            messageSectionRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            })
        }, 300)
    }

    const gift = fetchedGift ?? location.state?.gift

    const yourName =
        gift?.yourName ?? location.state?.yourName ?? ''

    const recipientName =
        gift?.recipientName ?? location.state?.recipientName ?? 'Priya'

    const message =
        gift?.message ?? location.state?.message ?? ''

    const rawBirthdayDate =
        location.state?.birthdayDate ||
        gift?.birthdayDate || ''

    // Always keep date in YYYY-MM-DD format
    const birthdayDate = String(rawBirthdayDate).slice(0, 10)

    const [photoPreviews, setPhotoPreviews] = useState([])

    const [countdown, setCountdown] = useState(null)



    useEffect(() => {
        setCountdown(null)

        if (!birthdayDate) return

        if (!/^\d{4}-\d{2}-\d{2}$/.test(birthdayDate)) {
            return
        }

        const [year, month, day] = birthdayDate.split('-').map(Number)

        const targetDate = new Date(year, month - 1, day)

        if (
            targetDate.getFullYear() !== year ||
            targetDate.getMonth() !== month - 1 ||
            targetDate.getDate() !== day
        ) {
            return
        }

        const updateCountdown = () => {
            const difference = targetDate.getTime() - Date.now()
            console.log("Birthday Date:", targetDate)
            console.log("Current Time:", new Date())
            console.log("Remaining Hours:", difference / (1000 * 60 * 60))

            if (difference <= 0) {
                setCountdown(null)
                return
            }

            // Convert remaining time into total seconds
            const totalSeconds = Math.floor(difference / 1000)

            const days = Math.floor(totalSeconds / 86400)

            const hours = Math.floor(totalSeconds / 3600)

            const minutes = Math.floor((totalSeconds % 3600) / 60)

            const seconds = totalSeconds % 60

            setCountdown({
                days,
                hours,
                minutes,
                seconds,
            })
        }

        updateCountdown()

        const timer = setInterval(updateCountdown, 1000)

        return () => clearInterval(timer)

    }, [birthdayDate])


    useEffect(() => {
        const savedPhotos = gift?.photos

        // First priority: MongoDB photos (Cloudinary URLs)
        if (savedPhotos?.length > 0) {
            setPhotoPreviews(
                savedPhotos.map((photo) => photo.url)
            )
            return
        }

        // Fallback: Local uploaded files
        const selectedPhotos = location.state?.photos ?? []

        const objectUrls = []

        const urls = selectedPhotos.map((file) => {
            const url = URL.createObjectURL(file)
            objectUrls.push(url)
            return url
        })

        setPhotoPreviews(urls)

        return () => {
            objectUrls.forEach((url) => {
                URL.revokeObjectURL(url)
            })
        }
    }, [gift, location.state?.photos])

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

    const birthdayDateObject = (() => {
        if (!birthdayDate) return null

        const [year, month, day] = birthdayDate.split('-').map(Number)

        const date = new Date(year, month - 1, day)

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null
        }

        return date
    })()


    if (shareToken && isGiftLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FFF0F5]">
                <p className="text-lg text-gray-600">
                    Loading your gift...
                </p>
            </div>
        )
    }

    if (shareToken && giftError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FFF0F5]">
                <p className="text-lg text-red-500">
                    {giftError}
                </p>
            </div>
        )
    }

    return (
        <main className="relative bg-[#FFF0F5] text-center">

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

            <motion.section
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8 }}
                className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-6 md:px-12 py-16 md:py-20 overflow-hidden"
            >
                {/* Decorative Background */}
                <div className="absolute top-[18%] left-[12%] text-4xl opacity-30">💗</div>
                <div className="absolute top-[25%] right-[12%] text-4xl opacity-30">✨</div>
                <div className="absolute bottom-[18%] left-[14%] text-3xl opacity-30">🌸</div>
                <div className="absolute bottom-[15%] right-[12%] text-4xl opacity-30">💕</div>

                {/* Floating Balloons */}
                <div className="flex items-center justify-center gap-7 md:gap-10 mb-7">
                    {['🎈', '🎈', '🎈'].map((balloon, index) => (
                        <motion.div
                            key={index}
                            animate={{
                                y: [0, -12, 0],
                                rotate: [0, 6, -6, 0],
                            }}
                            transition={{
                                duration: 2.5 + index * 0.5,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: index * 0.3,
                            }}
                            className="text-4xl md:text-5xl"
                        >
                            {balloon}
                        </motion.div>
                    ))}
                </div>

                {/* Welcome Content */}
                <div className="relative z-10 w-full max-w-3xl mx-auto text-center">

                    <motion.p
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="text-pink-600 font-semibold tracking-[0.3em] uppercase text-xs md:text-sm mb-4"
                    >
                        Today Is Your Special Day
                    </motion.p>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="text-3xl md:text-5xl font-medium text-secondary mb-5"
                    >
                        A Day Made Just For You
                    </motion.h2>

                    <motion.h1
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-secondary leading-tight mt-6"
                    >
                        Happy Birthday,
                        <span className="block text-pink-600 mt-2">
                            {recipientName}! ❤️
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                        className="text-sm md:text-lg text-muted-text mt-6 max-w-xl mx-auto leading-7"
                    >
                        A little celebration, a lot of love, and countless reasons to smile.
                    </motion.p>

                    {/* Bottom Decoration */}
                    <motion.div
                        animate={{ y: [0, 6, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        className="mt-8 text-2xl text-pink-400"
                    >
                        ✦ ♥ ✦
                    </motion.div>
                </div>
            </motion.section>





            {/* Premium Birthday Date Card */}
            {birthdayDateObject && (

                <motion.section
                    initial={{ opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.8 }}
                    className="relative z-10 min-h-70 w-full flex items-center justify-center px-6 md:px-12 py-16 md:py-20 overflow-hidden"
                >
                    {/* Decorative Elements */}
                    <div className="absolute top-[18%] left-[12%] text-5xl opacity-40">💗</div>
                    <div className="absolute top-[25%] right-[12%] text-4xl opacity-40">✨</div>
                    <div className="absolute bottom-[18%] left-[15%] text-3xl opacity-40">✦</div>
                    <div className="absolute bottom-[15%] right-[15%] text-4xl opacity-40">🌸</div>

                    {/* Main Date Card */}
                    <div className="relative w-full max-w-2xl mx-auto overflow-hidden rounded-[30px] border border-[#EBCBD5] bg-linear-to-br from-[#FCEBF0] via-[#FBE8ED] to-[#F8DDE6] px-6 py-9 md:px-10 md:py-11 shadow-[0_20px_60px_rgba(190,100,130,0.14)] text-center">

                        {/* Card Decorations */}
                        <div className="absolute top-5 left-6 text-2xl text-pink-300">✦</div>
                        <div className="absolute top-5 right-6 text-2xl text-pink-300">✧</div>
                        <div className="absolute bottom-6 left-6 text-xl text-pink-300">✧</div>
                        <div className="absolute bottom-6 right-6 text-2xl text-pink-300">✦</div>

                        <p className="text-xs md:text-sm tracking-[0.4em] uppercase text-[#A65C72] font-semibold">
                            A Special Day For
                        </p>

                        <h2 className="mt-3 text-3xl md:text-4xl font-serif text-[#713D50]">
                            {recipientName}
                        </h2>

                        <div className="mt-6">
                            <p className="text-sm md:text-base tracking-[0.4em] uppercase text-[#A65C72] font-medium">
                                {birthdayDateObject.toLocaleDateString('en-US', {
                                    month: 'long'
                                })}
                            </p>

                            <h1 className="font-serif text-[100px] md:text-[150px] leading-none text-[#713D50]">
                                {birthdayDateObject.getDate()}
                            </h1>

                            <p className="text-lg md:text-xl mt-3 tracking-[0.4em] text-[#A65C72]">
                                {birthdayDateObject.getFullYear()}
                            </p>
                        </div>

                        <div className="w-16 h-px bg-[#D9A9B8] mx-auto my-7" />

                        <p className="text-xs md:text-sm tracking-[0.3em] uppercase text-[#A65C72] font-semibold mb-5">
                            Birthday Countdown
                        </p>

                        {countdown ? (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
                                {[
                                    { value: countdown.days, label: 'Days' },
                                    { value: countdown.hours, label: 'Hours' },
                                    { value: countdown.minutes, label: 'Minutes' },
                                    { value: countdown.seconds, label: 'Seconds' }
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-xl bg-white/80 border border-white px-3 py-4 shadow-sm"
                                    >
                                        <p className="text-3xl md:text-4xl font-serif text-[#713D50] tabular-nums">
                                            {String(item.value).padStart(2, '0')}
                                        </p>

                                        <p className="text-xs uppercase tracking-wider text-[#A65C72] mt-2">
                                            {item.label}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <h3 className="text-2xl md:text-3xl font-serif text-[#713D50]">
                                It's Your Special Day! 🎂
                            </h3>
                        )}

                        <p className="text-sm md:text-base text-[#A65C72] mt-7 italic">
                            ✦ A beautiful day made just for you ✦
                        </p>
                    </div>
                </motion.section>

            )}




            {/* Birthday Wishes Section */}
            <motion.section
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8 }}
                className="relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-6 py-16 overflow-hidden"
            >
                {/* Decorative background */}
                <div className="absolute top-20 left-[12%] text-5xl opacity-30">💗</div>
                <div className="absolute bottom-24 right-[12%] text-5xl opacity-30">✨</div>
                <div className="absolute top-1/2 right-[8%] text-3xl opacity-30">🌸</div>
                <div className="absolute bottom-20 left-[10%] text-3xl opacity-30">💕</div>

                <div className="relative z-10 text-center mb-12">
                    <p className="text-pink-500 uppercase tracking-[0.35em] text-xs md:text-sm font-semibold mb-4">
                        Made With Love
                    </p>

                    <h2 className="text-4xl md:text-5xl font-bold text-secondary">
                        Special Wishes
                        <span className="text-pink-600"> For You ❤️</span>
                    </h2>

                    <p className="text-muted-text mt-5 text-base md:text-lg max-w-xl mx-auto leading-7">
                        A few little wishes to make your special day even more beautiful.
                    </p>
                </div>

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-7 w-full max-w-5xl">
                    {[
                        {
                            icon: '🌸',
                            title: 'Endless Happiness',
                            text: 'May every day bring a reason to smile.',
                            number: '01'
                        },
                        {
                            icon: '💖',
                            title: 'Lots of Love',
                            text: 'May you always be surrounded by love.',
                            number: '02'
                        },
                        {
                            icon: '✨',
                            title: 'Beautiful Dreams',
                            text: 'May all your dreams come true.',
                            number: '03'
                        }
                    ].map((wish, index) => (
                        <motion.div
                            key={wish.title}
                            initial={{ opacity: 0, y: 35 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.15, duration: 0.6 }}
                            whileHover={{ y: -10, scale: 1.025 }}
                            className="relative min-h-72.5 flex flex-col items-center justify-center text-center rounded-3xl border border-pink-100 bg-white/80 backdrop-blur-md px-7 py-10 shadow-[0_15px_40px_rgba(190,100,130,0.12)]"
                        >
                            <span className="absolute top-5 right-6 text-xs tracking-widest text-pink-300 font-semibold">
                                {wish.number}
                            </span>

                            <div className="w-20 h-20 rounded-full bg-[#FCE8EF] flex items-center justify-center text-4xl mb-6">
                                {wish.icon}
                            </div>

                            <h3 className="font-bold text-secondary text-xl mb-4">
                                {wish.title}
                            </h3>

                            <p className="text-muted-text leading-7">
                                {wish.text}
                            </p>

                            <div className="w-12 h-1 rounded-full bg-pink-200 mt-7" />
                        </motion.div>
                    ))}
                </div>

                <p className="relative z-10 text-pink-500 text-sm mt-12 tracking-wide">
                    You deserve all the happiness in the world 💕
                </p>
            </motion.section>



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


                                    {/* Polaroid Memory Gallery */}
                                    {photoPreviews.length > 0 && (
                                        <section className="relative z-10 mt-20 mb-16 w-full max-w-5xl px-4">

                                            <motion.div
                                                initial={{ opacity: 0, y: 25 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.7 }}
                                                className="text-center mb-12"
                                            >
                                                <p className="text-pink-500 tracking-[0.25em] uppercase text-sm font-semibold mb-3">
                                                    Captured Moments
                                                </p>

                                                <h2 className="text-3xl md:text-5xl font-bold text-secondary">
                                                    Our Beautiful Memories ❤️
                                                </h2>

                                                <p className="text-muted-text mt-4">
                                                    Every picture holds a beautiful story.
                                                </p>
                                            </motion.div>

                                            <div className="flex flex-wrap justify-center gap-8 md:gap-10">

                                                {photoPreviews.map((url, index) => (
                                                    <motion.div
                                                        key={url}
                                                        initial={{ opacity: 0, y: 40, rotate: 0 }}
                                                        animate={{
                                                            opacity: 1,
                                                            y: 0,
                                                            rotate: index % 2 === 0 ? -3 : 3
                                                        }}
                                                        transition={{
                                                            delay: index * 0.2,
                                                            duration: 0.6
                                                        }}
                                                        whileHover={{
                                                            scale: 1.08,
                                                            rotate: 0,
                                                            y: -10,
                                                            zIndex: 10
                                                        }}
                                                        className="w-64 bg-white p-3 pb-5 rounded-sm shadow-xl cursor-pointer"
                                                    >
                                                        <div className="overflow-hidden">
                                                            <img
                                                                src={url}
                                                                alt={`Beautiful Memory ${index + 1}`}
                                                                className="w-full h-60 object-cover"
                                                            />
                                                        </div>

                                                        <p className="text-center mt-5 text-secondary font-semibold text-lg">
                                                            Beautiful Memory ❤️
                                                        </p>

                                                        <p className="text-center text-xs text-muted-text mt-1">
                                                            A moment to remember
                                                        </p>
                                                    </motion.div>
                                                ))}

                                            </div>
                                        </section>
                                    )}


                                </section>
                            )}

                            {/* Personal Birthday Message */}
                            {/* Tap to Open Birthday Message */}

                            <div className="mt-26 mb-12 flex flex-col items-center">

                                <motion.button
                                    onClick={handleMessageOpen}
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
                                            ref={messageSectionRef}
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
