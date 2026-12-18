
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden"
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="
          hero-grid pointer-events-none absolute
          inset-0 -z-10 opacity-20
          [mask-image:linear-gradient(to_bottom,black,transparent)]
        "
      />

      <div
        aria-hidden="true"
        className="
          hero-glow pointer-events-none absolute
          inset-x-0 top-0 -z-10 h-[500px]
        "
      />

      <div className="container-app pb-12 pt-20 md:pt-28">
        <div className="mx-auto max-w-4xl text-center">

          {/* Product positioning */}
          <div
            className="
              mb-7 inline-flex items-center gap-2
              rounded-full border border-primary/25
              bg-primary/10 px-4 py-2
              text-xs font-medium text-success
              sm:text-sm
            "
          >
            <Sparkles
              className="size-4"
              aria-hidden="true"
            />
            Intelligent AI cost optimization
          </div>

          {/* Main headline */}
          <h1
            id="hero-heading"
            className="
              text-balance text-4xl font-bold
              leading-[1.1] tracking-tight
              sm:text-5xl md:text-6xl lg:text-7xl
            "
          >
            Stop overpaying for AI.

            <span className="mt-2 block text-gradient">
              Make every token count.
            </span>
          </h1>

          {/* Value proposition */}
          <p
            className="
              mx-auto mt-6 max-w-2xl
              text-balance text-base leading-relaxed
              text-muted-foreground md:text-lg
            "
          >
            Compare AI models, uncover hidden savings,
            and optimize your workloads using published
            provider pricing and transparent,
            deterministic calculations.
          </p>

          {/* Conversion actions */}
          <div
            className="
              mt-9 flex flex-col items-stretch
              justify-center gap-3
              sm:flex-row sm:items-center
            "
          >
            <Link
              href="/optimizer"
              className="
                inline-flex h-12 items-center
                justify-center gap-2 rounded-xl
                bg-primary px-6 text-sm font-semibold
                text-primary-foreground
                transition-colors hover:bg-primary/90
              "
            >
              <Calculator
                className="size-4"
                aria-hidden="true"
              />

              Calculate my savings

              <ArrowRight
                className="size-4"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="#how-it-works"
              className="
                inline-flex h-12 items-center
                justify-center gap-2 rounded-xl
                border border-border bg-card/50
                px-6 text-sm font-medium
                transition-colors hover:bg-accent
                hover:text-accent-foreground
              "
            >
              See how it works
            </Link>
          </div>

          {/* Trust indicators */}
          <div
            className="
              mt-7 flex flex-wrap items-center
              justify-center gap-x-6 gap-y-3
              text-xs text-muted-foreground
              sm:text-sm
            "
          >
            {[
              "No signup required",
              "Six AI providers",
              "Transparent calculations",
            ].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5"
              >
                <CheckCircle2
                  className="size-4 text-success"
                  aria-hidden="true"
                />

                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
