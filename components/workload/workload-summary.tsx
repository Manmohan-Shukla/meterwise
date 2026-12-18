
import {
  Calculator,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import type {
  ModelPricing,
  Workload,
} from "@/lib/types";

import { calculateMonthlyCost } from "@/lib/engine/calculator";
import { workloadSchema } from "@/lib/validation/workload";

import {
  formatCurrency,
  formatCompactNumber,
  formatNumber,
} from "@/lib/formatters";

interface WorkloadSummaryProps {
  workload: Workload;
  models: ModelPricing[];
  isSubmitting?: boolean;
  error?: string;
}

export function WorkloadSummary({
  workload,
  models,
  isSubmitting = false,
  error,
}: WorkloadSummaryProps) {
  const parsed = workloadSchema.safeParse(workload);

  let currentCost: number | null = null;
  let totalRequests = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;

  if (parsed.success) {
    currentCost = 0;

    for (const line of parsed.data.lines) {
      totalRequests += line.requestsPerMonth;

      totalInputTokens +=
        line.requestsPerMonth * line.avgInputTokens;

      totalOutputTokens +=
        line.requestsPerMonth * line.avgOutputTokens;

      const model = models.find(
        (candidate) =>
          candidate.provider === line.provider &&
          candidate.modelId === line.modelId
      );

      if (
        !model ||
        line.avgInputTokens + line.avgOutputTokens >
          model.contextWindow ||
        (
          model.maxOutputTokens !== undefined &&
          line.avgOutputTokens > model.maxOutputTokens
        )
      ) {
        currentCost = null;
        continue;
      }

      if (currentCost !== null) {
        currentCost += calculateMonthlyCost(
          line,
          model
        ).totalCost;
      }
    }
  }

  const metrics = [
    {
      label: "Active workloads",
      value: formatNumber(workload.lines.length),
    },
    {
      label: "Monthly requests",
      value: parsed.success
        ? formatNumber(totalRequests)
        : "—",
    },
    {
      label: "Monthly input tokens",
      value: parsed.success
        ? formatCompactNumber(totalInputTokens)
        : "—",
    },
    {
      label: "Monthly output tokens",
      value: parsed.success
        ? formatCompactNumber(totalOutputTokens)
        : "—",
    },
  ];

  return (
    <aside className="rounded-xl border bg-card p-5 lg:sticky lg:top-24">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-success">
          <Calculator
            className="size-5"
            aria-hidden="true"
          />
        </div>

        <h2 className="font-semibold">
          Workload summary
        </h2>
      </div>

      <dl className="mt-6 space-y-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="flex items-center justify-between gap-3"
          >
            <dt className="text-xs text-muted-foreground">
              {metric.label}
            </dt>

            <dd className="financial-number text-sm font-medium">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 border-t border-border pt-6">
        <p className="text-sm text-muted-foreground">
          Estimated current monthly cost
        </p>

        <p className="financial-number mt-2 break-all text-3xl font-bold">
          {currentCost === null
            ? "—"
            : formatCurrency(currentCost)}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          Published token pricing, before optimization.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="
          mt-6 inline-flex h-12 w-full
          items-center justify-center gap-2
          rounded-xl bg-primary px-4
          text-sm font-semibold text-primary-foreground
          transition-colors hover:bg-primary/90
          disabled:cursor-not-allowed disabled:opacity-50
        "
      >
        {isSubmitting ? (
          <>
            <LoaderCircle
              className="size-4 animate-spin"
              aria-hidden="true"
            />
            Analyzing workloads...
          </>
        ) : (
          <>
            Analyze my workloads
            <ArrowRight
              className="size-4"
              aria-hidden="true"
            />
          </>
        )}
      </button>

      <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck
          className="mt-0.5 size-4 shrink-0 text-success"
          aria-hidden="true"
        />

        <p>
          Deterministic calculations.
          No API credentials required.
        </p>
      </div>
    </aside>
  );
}
