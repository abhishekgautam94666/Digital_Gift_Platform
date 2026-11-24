
function Hero() {
    const templates = [
        { icon: '🎂', name: 'Birthday', color: 'bg-[#FCE5E8]' },
        { icon: '💑', name: 'Anniversary', color: 'bg-[#F9E8DF]' },
        { icon: '💌', name: 'Love Letter', color: 'bg-[#F6E8F3]' },
        { icon: '📸', name: 'Memory Book', color: 'bg-[#EDE9F8]' },
    ]

    return (
        <section className="px-6 md:px-16 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">

            {/* Left Content */}
            <div>
                <span className="inline-block bg-soft-rose text-primary-dark px-4 py-2 rounded-full text-xs font-semibold mb-7">
                    ✨ GIFTS MADE PERSONAL
                </span>

                <h2 className="text-5xl md:text-7xl font-semibold leading-[1.1] tracking-tight text-secondary">
                    Make them feel
                    <span className="block text-primary">
                        extra special.
                    </span>
                </h2>

                <p className="text-muted-text mt-6 text-base md:text-lg leading-8 max-w-md">
                    Turn your beautiful memories into unforgettable digital surprises.
                    Personalize, create and share a little happiness.
                </p>

                <div className="flex flex-wrap gap-4 mt-9">
                    <a
                        href="#categories"
                        className="bg-primary text-white px-7 py-4 rounded-full font-semibold hover:bg-primary-dark transition"
                    >
                        Explore Gifts →
                    </a>

                    <a
                        href="#how"
                        className="border border-border px-7 py-4 rounded-full font-semibold hover:bg-surface transition"
                    >
                        How it works
                    </a>
                </div>

                <p className="text-xs text-muted-text mt-8">
                    Made with love, just for your favourite people ♡
                </p>
            </div>

            {/* Right Visual - Smartphone Template Showcase */}
            <div className="hero-visual rounded-4xl min-135 md:min-h-150 flex items-center justify-center relative overflow-hidden">

                {/* Background Decorations */}
                <div className="absolute top-12 left-10 text-4xl text-primary animate-pulse">
                    ♡
                </div>

                <div className="absolute bottom-16 right-12 text-4xl text-primary">
                    ✦
                </div>

                <div className="absolute top-24 right-12 text-2xl animate-bounce">
                    ✨
                </div>

                <div className="absolute bottom-24 left-12 text-2xl">
                    ♡
                </div>

                {/* Floating Badge */}
                <div className="absolute top-16 right-6 md:right-12 z-20 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg px-4 py-3 rotate-6">
                    <p className="text-xs text-muted-text">Made just for you</p>
                    <p className="text-sm font-bold text-primary-dark">
                        ♡ Personalized Gifts
                    </p>
                </div>

                {/* Smartphone */}
                <div className="relative z-10 w-66.5 h-122.5 bg-[#302630] rounded-[38px] p-2 shadow-2xl -rotate-3 hover:rotate-0 transition-transform duration-500">

                    {/* Phone Screen */}
                    <div className="relative w-full h-full bg-background rounded-[31px] overflow-hidden">

                        {/* Notch */}
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-5 bg-[#302630] rounded-full z-20" />

                        {/* Status Bar */}
                        <div className="flex justify-between items-center px-5 pt-3 text-[9px] font-bold text-secondary">
                            <span>9:41</span>
                            <span>● ● ●</span>
                        </div>

                        {/* Website Header */}
                        <div className="flex items-center justify-between px-4 pt-7 pb-3 border-b border-border">
                            <h3 className="text-[15px] font-extrabold tracking-tight text-secondary">
                                madewith<span className="text-primary">love.</span>
                            </h3>
                            <span className="text-primary text-lg">♡</span>
                        </div>

                        {/* Screen Content */}
                        <div className="px-4 pt-5">

                            <p className="text-[10px] font-semibold text-primary uppercase tracking-widest">
                                A little happiness
                            </p>

                            <h3 className="text-[21px] leading-7 font-bold text-secondary mt-1">
                                Find the perfect
                                <span className="block text-primary italic">
                                    surprise ♡
                                </span>
                            </h3>

                            {/* Search Bar */}
                            <div className="mt-4 rounded-xl bg-white border border-border px-3 py-2.5 flex items-center gap-2">
                                <span className="text-muted-text">⌕</span>
                                <span className="text-[10px] text-muted-text">
                                    Search gift templates...
                                </span>
                            </div>

                            {/* Category Heading */}
                            <div className="flex items-center justify-between mt-5 mb-3">
                                <h4 className="text-xs font-bold text-secondary">
                                    Explore Templates
                                </h4>
                                <span className="text-[9px] text-primary font-semibold">
                                    View all →
                                </span>
                            </div>

                            {/* Template Grid */}
                            <div className="grid grid-cols-2 gap-3">
                                {templates.map((template) => (
                                    <div
                                        key={template.name}
                                        className="bg-white rounded-xl p-2 shadow-sm border border-border"
                                    >
                                        <div className={`${template.color} h-19 rounded-lg flex items-center justify-center`}>
                                            <span className="text-4xl">
                                                {template.icon}
                                            </span>
                                        </div>

                                        <p className="text-[10px] font-bold text-secondary mt-2">
                                            {template.name}
                                        </p>

                                        <p className="text-[8px] text-muted-text mt-0.5">
                                            Personalize yours
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Bottom Featured Card */}
                            <div className="mt-4 bg-soft-rose rounded-xl p-3 flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-2xl">
                                    🎁
                                </div>

                                <div>
                                    <p className="text-[10px] font-bold text-secondary">
                                        Made with love
                                    </p>
                                    <p className="text-[9px] text-muted-text">
                                        Create something special
                                    </p>
                                </div>

                                <span className="ml-auto text-primary text-lg">
                                    →
                                </span>
                            </div>
                        </div>

                        {/* Bottom Home Indicator */}
                        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-20 h-1 bg-secondary/70 rounded-full" />
                    </div>
                </div>

                {/* Floating Template Card */}
                <div className="absolute bottom-14 left-4 md:left-12 z-20 bg-white rounded-2xl shadow-xl p-3 w-33.7 rotate-6 animate-pulse">
                    <div className="h-20 bg-[#F9E4E8] rounded-xl flex items-center justify-center text-4xl">
                        💐
                    </div>
                    <p className="text-[10px] font-bold text-secondary mt-2">
                        Special Moments
                    </p>
                    <p className="text-[9px] text-muted-text">
                        Made with love ♡
                    </p>
                </div>

            </div>
        </section>
    )
}

export default Hero
