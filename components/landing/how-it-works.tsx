
import {
  ClipboardList,
  Cpu,
  ChartNoAxesCombined,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Describe your workload",
    description:
      "Enter your models, request volumes, token usage, and quality requirements manually or in plain English.",
  },
  {
    number: "02",
    icon: Cpu,
    title: "Analyze opportunities",
    description:
      "Our deterministic engine evaluates eligible models, caching, batching, routing, and potential capacity discounts.",
  },
  {
    number: "03",
    icon: ChartNoAxesCombined,
    title: "Review your savings",
    description:
      "Receive a detailed cost breakdown, model comparisons, and actionable recommendations with explicit assumptions.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="section-padding border-y border-border bg-card/30"
    >
      <div className="container-app">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-sm font-semibold text-success">
            HOW IT WORKS
          </p>

          <h2
            id="how-heading"
            className="mt-3 text-3xl font-bold tracking-tight md:text-4xl"
          >
            From workload to savings in three steps.
          </h2>

          <p className="mt-4 text-muted-foreground">
            No complicated setup. No API keys required
            from you. Just your workload estimates.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="relative rounded-xl border bg-card p-6"
              >
                <span
                  aria-hidden="true"
                  className="
                    absolute right-5 top-4
                    text-4xl font-bold text-muted-foreground/20
                  "
                >
                  {step.number}
                </span>

                <div
                  className="
                    mb-5 flex size-12 items-center
                    justify-center rounded-xl
                    bg-primary/10 text-success
                  "
                >
                  <Icon
                    className="size-6"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="text-lg font-semibold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
