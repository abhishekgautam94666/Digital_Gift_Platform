
const steps = [
  {
    icon: '🎁',
    title: 'Choose a gift',
    desc: 'Find a beautiful template for your occasion.',
  },
  {
    icon: '✍️',
    title: 'Make it yours',
    desc: 'Add names, photos and heartfelt messages.',
  },
  {
    icon: '💌',
    title: 'Share the magic',
    desc: 'Complete payment and share your gift link.',
  },
]

function HowItWorks() {
  return (
    <section
      id="how"
      className="bg-soft-rose px-6 md:px-16 py-20 text-center"
    >
      <p className="text-primary-dark text-sm font-semibold">
        SIMPLE AS 1, 2, 3
      </p>

      <h2 className="text-3xl md:text-4xl font-semibold mt-3">
        Your love, three little steps.
      </h2>

      <div className="grid md:grid-cols-3 gap-10 mt-14">
        {steps.map((step, index) => (
          <div key={step.title}>
            <div className="text-5xl mb-5">
              {step.icon}
            </div>

            <p className="text-primary text-xs font-bold">
              STEP 0{index + 1}
            </p>

            <h3 className="text-xl font-semibold mt-2">
              {step.title}
            </h3>

            <p className="text-muted-text text-sm mt-3">
              {step.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HowItWorks
