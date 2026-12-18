
"use client";

import { useState } from "react";

import {
  SlidersHorizontal,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import type {
  ModelPricing,
  Workload,
} from "@/lib/types";

import { useWorkload } from "@/hooks/use-workload";

import { WorkloadForm } from "./workload-form";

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

  const [submittedWorkload, setSubmittedWorkload] =
    useState<Workload | null>(null);

  function handleSubmit(workload: Workload) {
    setSubmittedWorkload(workload);
  }

  return (
    <div className="space-y-6">

      {/* Input mode selector */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          aria-pressed="true"
          className="flex items-start gap-3 rounded-xl border border-primary bg-primary/5 p-4 text-left"
        >
          <SlidersHorizontal
            className="mt-1 size-5 shrink-0 text-success"
            aria-hidden="true"
          />

          <div>
            <p className="text-sm font-semibold">
              Manual configuration
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Configure individual workloads yourself.
            </p>
          </div>
        </button>

        <button
          type="button"
          disabled
          className="flex cursor-not-allowed items-start gap-3 rounded-xl border bg-card p-4 text-left opacity-60"
        >
          <Sparkles
            className="mt-1 size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />

          <div>
            <p className="text-sm font-semibold">
              AI-powered intake
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Plain-English intake — integration pending.
            </p>
          </div>
        </button>
      </div>

      <WorkloadForm
        controller={controller}
        models={models}
        onSubmit={handleSubmit}
      />

      {submittedWorkload && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/5 p-5"
        >
          <CheckCircle2
            className="size-5 shrink-0 text-success"
            aria-hidden="true"
          />

          <div>
            <p className="text-sm font-semibold">
              Workload validation successful
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              {submittedWorkload.lines.length}
              {" "}workload(s) passed validation.
              Optimization API integration is pending.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
