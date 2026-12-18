
import {
  Layers,
  Database,
  Clock,
  GitBranch,
  Wallet,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    icon: Layers,
    title: "Model optimization",
    description:
      "Discover lower-cost models that meet your workload's task-specific quality requirements.",
  },
  {
    icon: Database,
    title: "Prompt caching",
    description:
      "Estimate savings from repeated prompt prefixes using provider-specific cache pricing.",
  },
  {
    icon: Clock,
    title: "Batch processing",
    description:
      "Reduce costs by moving eligible, non-urgent requests to discounted batch processing.",
  },
  {
    icon: GitBranch,
    title: "Intelligent routing",
    description:
      "Explore conditional savings by routing simpler requests to smaller, less expensive models.",
  },
  {
    icon: Wallet,
    title: "Committed capacity",
    description:
      "Evaluate potential committed-capacity savings under an illustrative 20% list-price discount.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent calculations",
    description:
      "Understand every recommendation with explicit assumptions, pricing sources, and itemized savings.",
  },
];

export function Features() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="section-padding"
    >
      <div className="container-app">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-sm font-semibold text-success">
            OPTIMIZATION ENGINE
          </p>

          <h2
            id="features-heading"
            className="mt-3 text-3xl font-bold tracking-tight md:text-4xl"
          >
            Multiple ways to spend less on AI.
          </h2>

          <p className="mt-4 leading-relaxed text-muted-foreground">
            Go beyond simple model price comparisons.
            Discover savings opportunities across your
            entire AI workload.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="
                  group rounded-xl border border-border
                  bg-card p-6 transition-colors
                  hover:border-primary/40
                "
              >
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
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
