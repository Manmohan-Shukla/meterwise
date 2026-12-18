
import {
  ArrowDownRight,
  BarChart3,
  TrendingDown,
} from "lucide-react";

import {
  formatCurrency,
  formatPercentage,
} from "@/lib/formatters";

const demo = {
  currentMonthlyCost: 1750,
  optimizedMonthlyCost: 350,
};

const monthlySavings =
  demo.currentMonthlyCost - demo.optimizedMonthlyCost;

const annualSavings = monthlySavings * 12;

const savingsPercentage =
  (monthlySavings / demo.currentMonthlyCost) * 100;

const optimizedShare =
  (demo.optimizedMonthlyCost / demo.currentMonthlyCost) *
  100;

export function DemoPreview() {
  return (
    <section
      aria-labelledby="demo-heading"
      className="container-app pb-16 md:pb-24"
    >
      <div className="relative mx-auto max-w-5xl">

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute -inset-4
            -z-10 rounded-3xl bg-primary/10 blur-3xl
          "
        />

        <div
          className="
            overflow-hidden rounded-2xl border
            border-border bg-card shadow-2xl
          "
        >

          {/* Dashboard header */}
          <div
            className="
              flex flex-wrap items-center
              justify-between gap-3 border-b
              border-border px-5 py-4 sm:px-7
            "
          >
            <div className="flex items-center gap-3">
              <div
                className="
                  flex size-10 items-center
                  justify-center rounded-lg
                  bg-primary/10 text-success
                "
              >
                <BarChart3
                  className="size-5"
                  aria-hidden="true"
                />
              </div>

              <div>
                <h2
                  id="demo-heading"
                  className="text-sm font-semibold sm:text-base"
                >
                  Workload analysis
                </h2>

                <p className="text-xs text-muted-foreground">
                  Example optimization report
                </p>
              </div>
            </div>

            <span
              className="
                rounded-full border border-border
                bg-muted px-3 py-1
                text-xs text-muted-foreground
              "
            >
              Illustrative example
            </span>
          </div>

          <div className="space-y-7 p-5 sm:p-7">

            {/* Financial metrics */}
            <div className="grid gap-3 sm:grid-cols-3">

              <div className="rounded-xl border bg-surface/50 p-4">
                <p className="text-xs text-muted-foreground">
                  Current monthly cost
                </p>

                <p className="financial-number mt-2 text-2xl font-bold">
                  {formatCurrency(demo.currentMonthlyCost)}
                </p>
              </div>

              <div className="rounded-xl border bg-surface/50 p-4">
                <p className="text-xs text-muted-foreground">
                  Optimized monthly cost
                </p>

                <p className="financial-number mt-2 text-2xl font-bold text-success">
                  {formatCurrency(demo.optimizedMonthlyCost)}
                </p>
              </div>

              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                <p className="text-xs text-muted-foreground">
                  Cost reduction
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <ArrowDownRight
                    className="size-6 text-success"
                    aria-hidden="true"
                  />

                  <p className="financial-number text-2xl font-bold text-success">
                    {formatPercentage(savingsPercentage)}
                  </p>
                </div>
              </div>
            </div>

            {/* Cost comparison */}
            <div className="space-y-5">
              <div>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">
                    Before optimization
                  </span>

                  <span className="financial-number font-medium">
                    {formatCurrency(demo.currentMonthlyCost)}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="h-5 overflow-hidden rounded-md bg-muted"
                >
                  <div className="h-full w-full rounded-md bg-slate-500" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">
                    After optimization
                  </span>

                  <span className="financial-number font-medium text-success">
                    {formatCurrency(demo.optimizedMonthlyCost)}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="h-5 overflow-hidden rounded-md bg-muted"
                >
                  <div
                    className="h-full rounded-md bg-primary"
                    style={{ width: `${optimizedShare}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Annual savings */}
            <div
              className="
                flex items-center justify-between
                gap-4 rounded-xl border
                border-primary/20 bg-primary/5 p-5
              "
            >
              <div>
                <p className="text-sm text-muted-foreground">
                  Potential annual savings
                </p>

                <p
                  className="
                    financial-number mt-1 text-3xl
                    font-bold text-success md:text-4xl
                  "
                >
                  {formatCurrency(annualSavings)}
                </p>
              </div>

              <TrendingDown
                className="size-10 shrink-0 text-success"
                aria-hidden="true"
              />
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              This example uses synthetic workload costs
              to demonstrate the report interface.
              Actual savings depend on your workload,
              model requirements, and provider pricing.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
