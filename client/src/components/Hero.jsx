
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

      {/* Right Visual - Premium Smartphone Showcase */}
      <div className="hero-visual relative min-h-[580px] md:min-h-[640px] rounded-[36px] overflow-hidden flex items-center justify-center">

        {/* Background Glow */}
        <div className="absolute w-80 h-80 bg-white/50 rounded-full blur-3xl" />
        <div className="absolute top-10 right-10 w-40 h-40 bg-[#E9B6C1]/40 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-5 w-48 h-48 bg-[#F5D9CA]/60 rounded-full blur-3xl" />

        {/* Decorative Elements */}
        <span className="absolute top-14 left-12 text-4xl text-primary animate-pulse">♡</span>
        <span className="absolute top-32 right-12 text-3xl animate-bounce">✨</span>
        <span className="absolute bottom-20 right-12 text-4xl text-primary">✦</span>
        <span className="absolute bottom-32 left-12 text-2xl">♡</span>

        {/* Main Smartphone */}
        <div className="relative z-10 w-[275px] h-[510px] bg-[#241D25] rounded-[42px] p-[9px] shadow-[0_35px_80px_rgba(56,43,53,0.35)] rotate-[-5deg] hover:rotate-0 hover:scale-[1.03] transition-all duration-700">

          {/* Phone Frame */}
          <div className="relative h-full w-full bg-[#FFFAF6] rounded-[34px] overflow-hidden">

            {/* Dynamic Island */}
            <div className="absolute z-30 top-2 left-1/2 -translate-x-1/2 w-[85px] h-[23px] bg-[#241D25] rounded-full" />

            {/* Status Bar */}
            <div className="flex justify-between px-5 pt-3 text-[9px] font-bold text-secondary">
              <span>9:41</span>
              <span>● ● ●</span>
            </div>

            {/* Website Navbar */}
            <div className="px-4 pt-7 pb-3 flex items-center justify-between border-b border-[#F1E8E2]">
              <h3 className="text-[15px] font-extrabold text-secondary">
                made<span className="text-primary">withlove.</span>
              </h3>
              <span className="text-primary text-xl">♡</span>
            </div>

            {/* Main Screen */}
            <div className="px-4 pt-5">

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-bold tracking-widest text-primary uppercase">
                    Made for your loved ones
                  </p>
                  <h3 className="text-[22px] leading-7 font-bold text-secondary mt-1">
                    Every gift tells
                    <span className="block text-primary italic">a story ♡</span>
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-soft-rose flex items-center justify-center text-xl">
                  🎀
                </div>
              </div>

              {/* Featured Template */}
              <div className="relative mt-4 rounded-2xl overflow-hidden h-[145px] bg-gradient-to-br from-[#EABBC5] via-[#F8DDE0] to-[#F5D9CA] p-3">
                <div className="absolute right-2 top-1 text-7xl opacity-90">💐</div>

                <div className="relative z-10 w-[65%]">
                  <span className="bg-white/70 text-primary-dark text-[8px] px-2 py-1 rounded-full font-bold">
                    FEATURED GIFT
                  </span>
                  <h4 className="text-[17px] font-bold text-secondary leading-5 mt-3">
                    A beautiful surprise
                  </h4>
                  <p className="text-[9px] text-secondary/70 mt-1">
                    Made with your memories
                  </p>
                  <div className="mt-3 inline-block bg-white text-primary text-[9px] font-bold px-3 py-1.5 rounded-full">
                    Explore Now →
                  </div>
                </div>
                <span className="absolute bottom-2 right-4 text-xl">♡</span>
              </div>

              {/* Templates Heading */}
              <div className="flex justify-between items-center mt-5 mb-3">
                <h4 className="text-[12px] font-bold text-secondary">
                  Choose Your Surprise
                </h4>
                <span className="text-[9px] text-primary font-semibold">See all →</span>
              </div>

              {/* Template Cards */}
              <div className="grid grid-cols-2 gap-3">

                <div className="bg-white rounded-xl p-2 shadow-sm border border-[#F1E8E2]">
                  <div className="h-[75px] rounded-lg bg-[#FCE5E8] flex items-center justify-center relative overflow-hidden">
                    <span className="text-4xl">🎂</span>
                    <span className="absolute top-1 right-2 text-xs">♡</span>
                  </div>
                  <p className="text-[10px] font-bold text-secondary mt-2">Birthday</p>
                  <p className="text-[8px] text-muted-text">Make them smile</p>
                </div>

                <div className="bg-white rounded-xl p-2 shadow-sm border border-[#F1E8E2]">
                  <div className="h-[75px] rounded-lg bg-[#F8E9E1] flex items-center justify-center relative overflow-hidden">
                    <span className="text-4xl">💑</span>
                    <span className="absolute top-1 right-2 text-xs">♡</span>
                  </div>
                  <p className="text-[10px] font-bold text-secondary mt-2">Anniversary</p>
                  <p className="text-[8px] text-muted-text">Celebrate love</p>
                </div>

                <div className="bg-white rounded-xl p-2 shadow-sm border border-[#F1E8E2]">
                  <div className="h-[75px] rounded-lg bg-[#F5E7F1] flex items-center justify-center">
                    <span className="text-4xl">💌</span>
                  </div>
                  <p className="text-[10px] font-bold text-secondary mt-2">Love Letter</p>
                  <p className="text-[8px] text-muted-text">Say it with love</p>
                </div>

                <div className="bg-white rounded-xl p-2 shadow-sm border border-[#F1E8E2]">
                  <div className="h-[75px] rounded-lg bg-[#EDE9F8] flex items-center justify-center">
                    <span className="text-4xl">📸</span>
                  </div>
                  <p className="text-[10px] font-bold text-secondary mt-2">Memory Book</p>
                  <p className="text-[8px] text-muted-text">Keep memories alive</p>
                </div>
              </div>

            </div>

            {/* Bottom Navigation */}
            <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-[#F1E8E2] px-5 py-3 flex justify-between text-[9px] text-muted-text">
              <span className="text-primary font-bold">⌂ Home</span>
              <span>♡ Gifts</span>
              <span>▢ Orders</span>
              <span>◉ Profile</span>
            </div>
          </div>
        </div>

        {/* Floating Left Card */}
        <div className="absolute z-20 bottom-12 left-3 md:left-8 bg-white rounded-2xl p-3 shadow-xl w-[135px] rotate-[8deg] hover:rotate-0 transition duration-500">
          <div className="h-[85px] rounded-xl bg-gradient-to-br from-[#F7DDE2] to-[#F5D9CA] flex items-center justify-center text-5xl">
            🎁
          </div>
          <p className="text-[10px] font-bold text-secondary mt-2">Made with love</p>
          <p className="text-[9px] text-muted-text">A gift from the heart ♡</p>
        </div>

        {/* Floating Notification */}
        <div className="absolute z-20 top-24 left-3 md:left-7 bg-white/95 backdrop-blur rounded-2xl shadow-xl p-3 flex items-center gap-2 rotate-[-5deg]">
          <div className="w-9 h-9 bg-soft-rose rounded-full flex items-center justify-center text-lg">
            💗
          </div>
          <div>
            <p className="text-[10px] font-bold text-secondary">A little happiness!</p>
            <p className="text-[9px] text-muted-text">Created just for you</p>
          </div>
        </div>

        {/* Floating Badge */}
        <div className="absolute z-20 bottom-24 right-3 md:right-7 bg-white rounded-full shadow-lg px-4 py-3 rotate-6">
          <p className="text-[10px] font-bold text-primary-dark">✦ Made with love</p>
        </div>

      </div>

    </section>
  )
}

export default Hero
