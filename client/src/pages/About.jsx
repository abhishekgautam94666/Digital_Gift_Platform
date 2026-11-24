
import { Link } from "react-router-dom";
import {
  Heart,
  Gift,
  Sparkles,
  Camera,
  Palette,
  Clock,
  ArrowRight,
  MessageCircleHeart,
  WandSparkles,
  Star,
} from "lucide-react";

function About() {
  const features = [
    {
      icon: Heart,
      title: "Made with Love",
      description:
        "Every gift is designed to express emotions and make your loved ones feel special.",
    },
    {
      icon: Palette,
      title: "Personalized for You",
      description:
        "Add your own photos, names and heartfelt messages to create something unique.",
    },
    {
      icon: Sparkles,
      title: "Beautiful Experiences",
      description:
        "Enjoy creative digital gifts designed to turn ordinary moments into special memories.",
    },
    {
      icon: Clock,
      title: "Easy & Convenient",
      description:
        "Create your personalized gift online and share it with someone special.",
    },
  ];

  const steps = [
    {
      number: "01",
      icon: Gift,
      title: "Choose Your Gift",
      description:
        "Explore our collection and select a gift template for your special occasion.",
    },
    {
      number: "02",
      icon: Camera,
      title: "Make It Personal",
      description:
        "Add photos, names and personal messages to make your gift truly yours.",
    },
    {
      number: "03",
      icon: Heart,
      title: "Share the Love",
      description:
        "Complete your purchase and share your personalized digital gift.",
    },
  ];

  return (
    <main className="min-h-screen bg-background overflow-hidden">

      {/* Hero Section */}
      <section className="relative px-6 py-20 md:py-28">
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-soft-rose/60 blur-3xl" />
        <div className="absolute bottom-0 -left-20 h-64 w-64 rounded-full bg-accent/30 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">

          <div className="mx-auto flex w-fit items-center gap-2 rounded-full bg-soft-rose px-5 py-2 text-sm font-semibold text-primary">
            <Heart size={16} fill="currentColor" />
            OUR STORY
          </div>

          <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-bold leading-tight text-secondary sm:text-5xl md:text-6xl">
            Some Feelings Are Too Special
            <span className="block text-primary">
              For Ordinary Gifts.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-muted-text md:text-lg">
            Every relationship has a story. Every memory has a feeling.
            At MadeWithLove, we help you turn those beautiful feelings
            into personalized digital gifts that make people smile.
          </p>

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to="/gifts"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary-dark"
            >
              Explore Gifts
              <ArrowRight size={18} />
            </Link>

            <a
              href="#our-story"
              className="inline-flex items-center justify-center rounded-full border border-border bg-surface px-8 py-4 font-semibold text-secondary transition hover:bg-soft-rose"
            >
              Discover Our Story
            </a>
          </div>

          <div className="mx-auto mt-16 flex max-w-2xl items-center justify-center gap-3 rounded-3xl border border-border bg-surface p-6 shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-soft-rose text-primary">
              <MessageCircleHeart size={25} />
            </div>

            <p className="text-left text-sm leading-6 text-muted-text sm:text-base">
              Because the most beautiful gifts are not always the
              biggest ones. Sometimes, they are the ones that come
              straight from the heart.
            </p>
          </div>

        </div>
      </section>

      {/* Our Story */}
      <section
        id="our-story"
        className="bg-surface px-6 py-20 md:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">

          <div>
            <p className="font-semibold tracking-[0.2em] text-primary">
              WHY WE EXIST
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-secondary md:text-4xl">
              A Little Creativity.
              <span className="block text-primary">
                A Lot of Emotions.
              </span>
            </h2>

            <p className="mt-6 leading-8 text-muted-text">
              We believe gifting should be more than just buying
              something. It should be about remembering someone,
              expressing your feelings and creating moments
              worth remembering.
            </p>

            <p className="mt-4 leading-8 text-muted-text">
              That's why MadeWithLove brings together creativity
              and personalization to help you create digital gifts
              for birthdays, anniversaries, celebrations and
              all the little moments that matter.
            </p>

            <p className="mt-4 leading-8 text-muted-text">
              Whether it's a sweet surprise for your partner,
              a birthday wish for your best friend or a heartfelt
              message for someone special, we want to help you
              make it memorable.
            </p>
          </div>

          <div className="relative">
            <div className="rounded-[2rem] bg-soft-rose p-8 md:p-12">
              <div className="rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-soft-rose text-primary">
                  <Gift size={38} />
                </div>

                <h3 className="mt-7 text-2xl font-bold text-secondary">
                  Made With Love
                </h3>

                <p className="mt-3 leading-7 text-muted-text">
                  A thoughtful gift. A personal touch.
                  A memory that lasts.
                </p>

                <div className="mt-7 flex justify-center gap-3 text-primary">
                  <Heart size={20} fill="currentColor" />
                  <Sparkles size={20} />
                  <Heart size={20} fill="currentColor" />
                </div>

              </div>
            </div>

            <div className="absolute -bottom-5 -right-3 rounded-2xl bg-surface px-5 py-3 shadow-lg">
              <p className="flex items-center gap-2 text-sm font-semibold text-secondary">
                <Heart size={17} className="text-primary" fill="currentColor" />
                Little surprises. Big feelings.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* What Makes Us Special */}
      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">

          <div className="mx-auto max-w-2xl text-center">
            <p className="font-semibold tracking-[0.2em] text-primary">
              THE MADEWITHLOVE DIFFERENCE
            </p>

            <h2 className="mt-4 text-3xl font-bold text-secondary md:text-4xl">
              More Than Just a Gift
            </h2>

            <p className="mt-4 leading-7 text-muted-text">
              We focus on making gifting personal, meaningful
              and easy for everyone.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={index}
                  className="group rounded-3xl border border-border bg-surface p-7 transition duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-rose text-primary transition group-hover:bg-primary group-hover:text-white">
                    <Icon size={27} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-secondary">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-muted-text">
                    {feature.description}
                  </p>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-surface px-6 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">

          <div className="mx-auto max-w-2xl text-center">
            <p className="font-semibold tracking-[0.2em] text-primary">
              SIMPLE & SPECIAL
            </p>

            <h2 className="mt-4 text-3xl font-bold text-secondary md:text-4xl">
              Create a Gift in 3 Easy Steps
            </h2>

            <p className="mt-4 leading-7 text-muted-text">
              A beautiful surprise is just a few steps away.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">

            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="relative rounded-3xl border border-border bg-background p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-bold text-primary/25">
                      {step.number}
                    </span>

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-rose text-primary">
                      <Icon size={27} />
                    </div>
                  </div>

                  <h3 className="mt-7 text-xl font-bold text-secondary">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-muted-text">
                    {step.description}
                  </p>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-secondary px-7 py-14 text-center sm:px-12">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-primary">
            <WandSparkles size={30} />
          </div>

          <p className="mt-7 font-semibold tracking-[0.2em] text-primary">
            MAKE SOMEONE SMILE
          </p>

          <h2 className="mt-4 text-3xl font-bold text-white md:text-5xl">
            Your Next Gift Could
            <span className="block text-primary">
              Become Their Favourite Memory.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl leading-8 text-white/65">
            Create something personal, thoughtful and full of love.
            Make your next special moment unforgettable.
          </p>

          <Link
            to="/gifts"
            className="mt-9 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-semibold text-white transition hover:bg-primary-dark"
          >
            Create Your Gift
            <ArrowRight size={18} />
          </Link>

          <div className="mt-9 flex items-center justify-center gap-2 text-sm text-white/50">
            <Star size={15} fill="currentColor" />
            <span>Little surprises. Big feelings. Made with love.</span>
            <Star size={15} fill="currentColor" />
          </div>

        </div>
      </section>

    </main>
  );
}

export default About;
