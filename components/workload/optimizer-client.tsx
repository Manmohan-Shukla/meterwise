
"use client";

import { Plus, Trash2, Copy } from "lucide-react";

import type {
  ModelPricing,
  Workload,
} from "@/lib/types";

import { useWorkload } from "@/hooks/use-workload";

interface OptimizerClientProps {
  models: ModelPricing[];
  initialWorkload: Workload;
}

export function OptimizerClient({
  models,
  initialWorkload,
}: OptimizerClientProps) {
  const controller = useWorkload(
    models,
    initialWorkload
  );

  return (
    <div className="space-y-4">
      {controller.workload.lines.map((line) => (
        <div
          key={line.id}
          className="rounded-xl border bg-card p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">
              {line.name}
            </h2>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={`Duplicate ${line.name}`}
                disabled={!controller.canAddLine}
                onClick={() =>
                  controller.duplicateLine(line.id)
                }
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <Copy className="size-4" />
              </button>

              <button
                type="button"
                aria-label={`Remove ${line.name}`}
                disabled={!controller.canRemoveLine}
                onClick={() =>
                  controller.removeLine(line.id)
                }
                className="rounded-lg border p-2 text-destructive disabled:opacity-40"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>

          <p className="mt-2 text-sm text-muted-foreground">
            {line.provider} / {line.modelId}
          </p>

          <p className="mt-2 text-sm">
            {line.requestsPerMonth.toLocaleString("en-US")}
            {" "}requests per month
          </p>
        </div>
      ))}

      <button
        type="button"
        disabled={!controller.canAddLine}
        onClick={controller.addLine}
        className="
          inline-flex items-center gap-2
          rounded-lg border border-dashed
          px-4 py-3 text-sm font-medium
          text-success hover:bg-accent
          disabled:opacity-40
        "
      >
        <Plus className="size-4" />
        Add another workload
      </button>
    </div>
  );
}
