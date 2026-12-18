
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";

export function CTA() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="section-padding"
    >
      <div className="container-app">
        <div
          className="
            relative isolate overflow-hidden
            rounded-3xl border border-primary/20
            bg-card px-6 py-16 text-center
            md:px-12 md:py-20
          "
        >
          <div
            aria-hidden="true"
            className="
              hero-grid pointer-events-none
              absolute inset-0 -z-10 opacity-20
            "
          />

          <div
            aria-hidden="true"
            className="
              hero-glow pointer-events-none
              absolute inset-0 -z-10
            "
          />

          <div
            className="
              mx-auto mb-6 flex size-14
              items-center justify-center rounded-2xl
              bg-primary/10 text-success
            "
          >
            <Zap
              className="size-7"
              aria-hidden="true"
            />
          </div>

          <h2
            id="cta-heading"
            className="
              text-balance text-3xl font-bold
              tracking-tight md:text-5xl
            "
          >
            Your AI budget deserves better.
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted-foreground">
            Find out where your AI spending can be
            optimized. Make informed decisions with
            transparent pricing and actionable
            recommendations.
          </p>

          <Link
            href="/optimizer"
            className="
              mt-8 inline-flex h-12 items-center
              justify-center gap-2 rounded-xl
              bg-primary px-6 text-sm font-semibold
              text-primary-foreground
              transition-colors hover:bg-primary/90
            "
          >
            Calculate my savings

            <ArrowRight
              className="size-4"
              aria-hidden="true"
            />
          </Link>

          <p className="mt-5 text-xs text-muted-foreground">
            Free calculator · No account required
          </p>
        </div>
      </div>
    </section>
  );
}
