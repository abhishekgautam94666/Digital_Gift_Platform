
import { useEffect } from 'react'
import { motion } from 'motion/react'
import confetti from 'canvas-confetti'

function FinalSurprise({ yourName = 'Your Love', recipientName = 'My Favourite Person', onReplay }) {

  useEffect(() => {
    const timer = setTimeout(() => {
      confetti({
        particleCount: 120,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#e9bd9a', '#d6a47e', '#c58e76', '#8c394c'],
      })
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-12 text-center bg-[radial-gradient(ellipse_at_top,#673044,#351927_55%,#1c1019)] overflow-hidden">

      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="text-5xl mb-6">❤️</div>

        <p className="text-xs tracking-[4px] uppercase text-[#e9bd9a]">
          Our Story Continues
        </p>

        <h1 className="text-4xl md:text-6xl text-[#ffe8d4] mt-6">
          Happy Anniversary!
        </h1>

        <p className="text-lg text-[#e9bd9a] mt-5 italic">
          {yourName} & {recipientName}
        </p>

        <div className="text-4xl mt-8">🥂 ✨ 🌹</div>

        <p className="text-sm text-[#e8cfc4] max-w-md mt-8 leading-8 mx-auto">
          Here's to all the moments we've shared, all the memories we've created,
          and all the beautiful moments still waiting for us.
          May our love story continue forever.
        </p>

        <h2 className="text-3xl text-[#e9bd9a] mt-9 italic">
          Forever & Always ♡
        </h2>
      </motion.div>

      <motion.button
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.95 }}
        onClick={onReplay}
        className="mt-12 px-8 py-3 rounded-full bg-[#d6a47e] text-[#351927] text-xs font-semibold tracking-wider"
      >
        RELIVE OUR STORY ↻
      </motion.button>

    </div>
  )
}

export default FinalSurprise
