
import { motion } from 'motion/react'

function LoveTimeline({ onNext }) {
    const moments = [
        {
            date: 'THE BEGINNING',
            title: 'When Our Paths Crossed',
            description:
                'The day we met, something beautiful started. A simple moment that became the beginning of our forever.',
            icon: '✨',
        },
        {
            date: 'A SPECIAL MEMORY',
            title: 'Our First Beautiful Moments',
            description:
                'The little conversations, endless smiles and memories that brought us closer.',
            icon: '❤️',
        },
        {
            date: 'TODAY & ALWAYS',
            title: 'Still Choosing Each Other',
            description:
                'Through every smile and every challenge, we continue to choose each other.',
            icon: '♾️',
        },
    ]

    return (
        <div className="min-h-screen px-5 py-16 bg-[radial-gradient(ellipse_at_top,#673044,#351927_55%,#1c1019)]">

            <div className="max-w-3xl mx-auto text-center">

                <p className="text-xs tracking-[4px] uppercase text-[#e9bd9a]">
                    Chapter Three · Our Journey
                </p>

                <motion.h2
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl text-[#ffe8d4] mt-5"
                >
                    Our Journey
                </motion.h2>

                <p className="text-sm text-[#e8cfc4] mt-4">
                    A thousand little moments. A lifetime of choosing each other.
                </p>

                <div className="relative mt-14 text-left">

                    {/* Timeline vertical line */}
                    <div className="absolute left-5 top-4 bottom-4 w-px bg-[#b78377]" />

                    <div className="space-y-10">

                        {moments.map((moment, index) => (
                            <motion.div
                                key={moment.title}
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.25, duration: 0.6 }}
                                className="relative pl-16"
                            >

                                {/* Timeline icon */}
                                <div className="absolute left-0 top-3 w-10 h-10 rounded-full bg-[#8c394c] border border-[#e9bd9a] flex items-center justify-center text-lg shadow-lg">
                                    {moment.icon}
                                </div>

                                {/* Timeline card */}
                                <div className="rounded-xl border border-[#9b6c65]/40 bg-[#ffffff0a] p-5 backdrop-blur-sm">

                                    <p className="text-[10px] tracking-[3px] text-[#e9bd9a]">
                                        {moment.date}
                                    </p>

                                    <h3 className="text-xl text-[#ffe8d4] mt-3">
                                        {moment.title}
                                    </h3>

                                    <p className="text-sm text-[#e8cfc4] mt-3 leading-7">
                                        {moment.description}
                                    </p>

                                </div>
                            </motion.div>
                        ))}

                    </div>
                </div>

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onNext}
                    className="mt-14 px-8 py-3 rounded-full bg-[#d6a47e] text-[#351927] text-xs font-semibold tracking-wider"
                >
                    A PROMISE FOREVER →
                </motion.button>

            </div>
        </div>
    )
}

export default LoveTimeline
