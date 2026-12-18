
import {
  CheckCircle2,
  Calculator,
  ExternalLink,
} from "lucide-react";

const principles = [
  {
    title: "Published provider pricing",
    description:
      "Calculations use a versioned catalog of published input, output, cache, and batch token rates.",
  },
  {
    title: "Task-specific model eligibility",
    description:
      "Alternative models are evaluated against task type, quality requirements, and context limits.",
  },
  {
    title: "No double-counted savings",
    description:
      "Each optimization is evaluated against the preceding cost, with provider-specific discount compatibility.",
  },
  {
    title: "Explicit assumptions",
    description:
      "Cache hit rates, routing splits, and hypothetical capacity discounts are disclosed rather than treated as guarantees.",
  },
  {
    title: "Deterministic financial calculations",
    description:
      "AI assists with workload extraction. Financial calculations and recommendations are produced by application code.",
  },
];

export function Methodology() {
  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="section-padding"
    >
      <div className="container-app grid items-start gap-12 lg:grid-cols-2">

        <div>
          <p className="text-sm font-semibold text-success">
            BUILT ON TRANSPARENCY
          </p>

          <h2
            id="methodology-heading"
            className="mt-3 text-3xl font-bold tracking-tight md:text-4xl"
          >
            Real calculations.
            <br />
            Not AI-generated guesses.
          </h2>

          <p className="mt-4 leading-relaxed text-muted-foreground">
            Every estimated dollar of savings is backed
            by explicit pricing data, workload assumptions,
            and reproducible financial calculations.
          </p>

          <div className="mt-8 space-y-5">
            {principles.map((principle) => (
              <div
                key={principle.title}
                className="flex items-start gap-3"
              >
                <CheckCircle2
                  className="mt-0.5 size-5 shrink-0 text-success"
                  aria-hidden="true"
                />

                <div>
                  <h3 className="text-sm font-semibold">
                    {principle.title}
                  </h3>

                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {principle.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <Calculator
              className="size-5 text-success"
              aria-hidden="true"
            />

            <h3 className="font-semibold">
              Calculation methodology
            </h3>
          </div>

          <div className="mt-6 rounded-xl border bg-surface p-4">
            <p className="mb-3 text-xs text-muted-foreground">
              Baseline monthly cost
            </p>

            <div className="space-y-2 break-words font-mono text-xs leading-relaxed sm:text-sm">
              <p>requests × (input tokens × input rate</p>
              <p>+ output tokens × output rate)</p>
              <p className="text-success">÷ 1,000,000</p>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Rates are expressed in USD per million tokens.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            {[
              "Calculate baseline monthly cost",
              "Select eligible model alternatives",
              "Apply prompt caching",
              "Apply compatible batch discounts",
              "Calculate primary optimized cost",
            ].map((step, index) => (
              <div
                key={step}
                className="
                  flex items-center gap-3 rounded-lg
                  border border-border p-3
                "
              >
                <span
                  className="
                    flex size-7 shrink-0 items-center
                    justify-center rounded-md
                    bg-primary/10 font-mono
                    text-xs font-semibold text-success
                  "
                >
                  {index + 1}
                </span>

                <span className="text-sm">{step}</span>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Routing and committed-capacity alternatives
            are evaluated separately to avoid unsupported
            assumptions about discount compatibility.
          </p>

          <a
            href="https://github.com/Manmohan-Shukla/meterwise/blob/main/PRICING_SOURCES.md"
            target="_blank"
            rel="noopener noreferrer"
            className="
              mt-6 inline-flex items-center gap-2
              text-sm font-medium text-success
              hover:underline
            "
          >
            View pricing sources
            <ExternalLink
              className="size-3.5"
              aria-hidden="true"
            />
            <span className="sr-only">
              (opens in a new tab)
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
