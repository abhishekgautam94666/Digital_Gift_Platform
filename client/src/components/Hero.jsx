
function Hero() {
  return (
    <section className="px-6 md:px-16 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">

      {/* Left Content */}
      <div>
        <span className="inline-block bg-soft-rose text-primary-dark px-4 py-2 rounded-full text-xs font-semibold mb-7">
          ✨ GIFTS MADE PERSONAL
        </span>

        <h2 className="text-5xl md:text-7xl font-semibold leading-[1.1] tracking-tight">
          Make them feel
          <span className="block text-primary italic">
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

      {/* Right Visual */}
      <div className="hero-visual rounded-4xl min-h-100 md:min-h-122.5 flex items-center justify-center relative overflow-hidden">

        <div className="absolute top-10 left-10 text-4xl animate-bounce">
          ♡
        </div>

        <div className="absolute bottom-14 right-10 text-3xl">
          ✦
        </div>

        <div className="gift-card bg-surface p-5 rounded-2xl shadow-xl w-64 -rotate-3">

          <div className="rounded-xl bg-soft-rose h-60 flex items-center justify-center flex-col">
            <span className="text-7xl">💐</span>

            <p className="text-primary-dark italic text-xl mt-4">
              For someone special
            </p>
          </div>

          <p className="text-center font-semibold mt-4">
            A little surprise ♡
          </p>

        </div>
      </div>

    </section>
  )
}

export default Hero
