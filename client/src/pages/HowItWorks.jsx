
const steps = [
  {
    number: '01',
    icon: '🎁',
    title: 'Choose Your Gift',
    description:
      'Choose a beautiful gift template for birthdays, anniversaries and special occasions.',
  },
  {
    number: '02',
    icon: '💝',
    title: 'Personalize Your Gift',
    description:
      'Add your name, recipient name, personal message and up to 4 photos.',
  },
  {
    number: '03',
    icon: '💳',
    title: 'Complete Payment',
    description:
      'Review your personalized gift and complete the payment.',
  },
  {
    number: '04',
    icon: '💌',
    title: 'Share Happiness',
    description:
      'Get your gift link and share it with your loved ones.',
  },
]

function HowItWorks() {
  return (
    <main className="min-h-screen bg-background px-6 py-16 sm:px-10">
      <div className="mx-auto max-w-5xl">

        <div className="text-center">
          <p className="font-semibold tracking-widest text-primary">
            SIMPLE PROCESS
          </p>

          <h1 className="mt-3 text-4xl font-bold text-secondary sm:text-5xl">
            How It Works
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-muted-text">
            Create a meaningful digital gift in just a few simple steps.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-border bg-surface p-7 transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-4xl">{step.icon}</span>
                <span className="text-2xl font-bold text-primary/40">
                  {step.number}
                </span>
              </div>

              <h2 className="mt-6 text-xl font-bold text-secondary">
                {step.title}
              </h2>

              <p className="mt-3 leading-7 text-muted-text">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-3xl bg-soft-rose px-6 py-12 text-center">
          <h2 className="text-2xl font-bold text-secondary sm:text-3xl">
            Ready to Create Something Special?
          </h2>

          <p className="mt-3 text-muted-text">
            Make someone's day unforgettable with a personal gift.
          </p>

          <a
            href="/gifts"
            className="mt-7 inline-block rounded-full bg-primary px-8 py-3 font-semibold text-white transition hover:bg-primary-dark"
          >
            Explore Gifts →
          </a>
        </div>

      </div>
    </main>
  )
}

export default HowItWorks
