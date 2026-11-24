
import { Link } from "react-router-dom";
import {
  Gift,
  Camera,
  CreditCard,
  Link as LinkIcon,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ImagePlus,
  MessageCircleHeart,
  ShieldCheck,
  Clock,
  Share2,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Gift,
    title: "Choose Your Gift",
    description:
      "Explore our collection of beautiful digital gift templates for birthdays, anniversaries, love and other special occasions.",
    details: [
      "Browse different gift categories.",
      "Choose your favourite design.",
      "Open the template to see its details.",
    ],
    color: "bg-soft-rose",
  },
  {
    number: "02",
    icon: Camera,
    title: "Personalize Your Gift",
    description:
      "Make your gift truly personal by adding names, heartfelt messages and your favourite memories.",
    details: [
      "Enter your name and recipient's name.",
      "Write a personal message.",
      "Upload up to 4 photos.",
    ],
    color: "bg-accent/40",
  },
  {
    number: "03",
    icon: CreditCard,
    title: "Review & Make Payment",
    description:
      "Check your customized gift carefully and complete your purchase using our secure payment process.",
    details: [
      "Review names, photos and messages.",
      "Check your selected gift and price.",
      "Complete payment through Razorpay.",
    ],
    color: "bg-soft-rose",
  },
  {
    number: "04",
    icon: Share2,
    title: "Receive & Share Happiness",
    description:
      "After successful payment, your personalized digital gift becomes available through a shareable gift link.",
    details: [
      "Get your personalized gift link.",
      "Share it with your loved ones.",
      "Let them enjoy your special surprise.",
    ],
    color: "bg-accent/40",
  },
];

function HowItWorks() {
  return (
    <main className="min-h-screen bg-background overflow-hidden">

      {/* Hero Section */}
      <section className="relative px-6 py-20 md:py-28">
        <div className="absolute -top-20 right-0 h-72 w-72 rounded-full bg-soft-rose/70 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">

          <div className="mx-auto flex w-fit items-center gap-2 rounded-full bg-soft-rose px-5 py-2 text-sm font-semibold text-primary">
            <Sparkles size={16} />
            SIMPLE PROCESS
          </div>

          <h1 className="mt-7 text-4xl font-bold leading-tight text-secondary sm:text-5xl md:text-6xl">
            From Your Heart
            <span className="block text-primary">
              To Their Happiness.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted-text md:text-lg">
            Creating a personalized digital gift is easy.
            Choose a design, add your memories, complete your
            payment and surprise someone special.
          </p>

          <Link
            to="/gifts"
            className="mt-9 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary-dark"
          >
            Start Creating Your Gift
            <ArrowRight size={19} />
          </Link>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-text">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-primary" />
              Easy Customization
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-primary" />
              Secure Payment
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-primary" />
              Digital Gift Link
            </span>
          </div>

        </div>
      </section>

      {/* Process Steps */}
      <section className="bg-surface px-6 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">

          <div className="mx-auto max-w-2xl text-center">
            <p className="font-semibold tracking-[0.2em] text-primary">
              HOW IT WORKS
            </p>

            <h2 className="mt-4 text-3xl font-bold text-secondary md:text-4xl">
              Create Your Gift in 4 Simple Steps
            </h2>

            <p className="mt-4 leading-7 text-muted-text">
              Follow these simple steps to turn your feelings
              into a personalized digital surprise.
            </p>
          </div>

          <div className="relative mt-16">

            {/* Desktop connecting line */}
            <div className="absolute left-[12%] right-[12%] top-10 hidden h-0.5 border-t-2 border-dashed border-primary/30 lg:block" />

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <div key={step.number} className="relative">

                    <div className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-surface bg-soft-rose text-primary shadow-md">
                      <Icon size={32} />
                    </div>

                    <div className="mt-7 rounded-3xl border border-border bg-background p-7 transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-primary/5">

                      <span className="text-sm font-bold tracking-widest text-primary">
                        STEP {step.number}
                      </span>

                      <h3 className="mt-3 text-xl font-bold text-secondary">
                        {step.title}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-muted-text">
                        {step.description}
                      </p>

                      <ul className="mt-6 space-y-3">
                        {step.details.map((detail, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-sm text-muted-text"
                          >
                            <CheckCircle2
                              size={17}
                              className="mt-0.5 shrink-0 text-primary"
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>

                    </div>
                  </div>
                );
              })}

            </div>
          </div>
        </div>
      </section>

     
      {/* Payment and Delivery */}
      <section className="bg-surface px-6 py-20">
        <div className="mx-auto max-w-5xl">

          <div className="mx-auto max-w-2xl text-center">
            <p className="font-semibold tracking-[0.2em] text-primary">
              AFTER CUSTOMIZATION
            </p>

            <h2 className="mt-4 text-3xl font-bold text-secondary md:text-4xl">
              Payment to Happiness
            </h2>

            <p className="mt-4 leading-7 text-muted-text">
              Once your gift is ready, complete your purchase
              and share your surprise.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">

            <div className="rounded-3xl border border-border bg-background p-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-rose text-primary">
                <ShieldCheck size={29} />
              </div>

              <h3 className="mt-6 text-xl font-bold text-secondary">
                Secure Payment
              </h3>

              <p className="mt-3 text-sm leading-7 text-muted-text">
                Complete your purchase through Razorpay's
                payment gateway. Your order is activated
                after successful payment confirmation.
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-background p-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-rose text-primary">
                <LinkIcon size={29} />
              </div>

              <h3 className="mt-6 text-xl font-bold text-secondary">
                Your Digital Gift Link
              </h3>

              <p className="mt-3 text-sm leading-7 text-muted-text">
                After successful payment and gift activation,
                receive a shareable link to send your personalized
                surprise to your loved ones.
              </p>
            </div>

          </div>

          <div className="mt-6 flex items-start gap-4 rounded-3xl border border-border bg-soft-rose p-6">
            <Clock size={24} className="mt-1 shrink-0 text-primary" />
            <div>
              <h3 className="font-semibold text-secondary">
                Important: Gift Link Validity
              </h3>
              <p className="mt-2 text-sm leading-7 text-muted-text">
                Your paid digital gift link remains active for
                30 days from successful payment. Please share
                and enjoy your gift within this period.
              </p>
            </div>
          </div>

        </div>
      </section>

    </main>
  );
}

export default HowItWorks;
