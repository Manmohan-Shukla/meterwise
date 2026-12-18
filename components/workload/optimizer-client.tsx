
"use client";

import { useState } from "react";

import {
  SlidersHorizontal,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import {
  Save,
  AlertTriangle,
  X,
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

{/* Local storage status */}
<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-4 py-3">
  <div className="flex items-center gap-2">
    <Save
      className="size-4 text-success"
      aria-hidden="true"
    />

    <span className="text-xs text-muted-foreground">
      Workload configuration is stored in this browser.
    </span>
  </div>

  <span
    role="status"
    className="text-xs font-medium text-muted-foreground"
  >
    {!controller.isHydrated
      ? "Restoring..."
      : !controller.isValid
        ? "Invalid changes not saved"
        : controller.storageStatus === "unavailable"
          ? "Local storage unavailable"
          : controller.storageStatus === "saved"
            ? "Saved locally"
            : "Autosave enabled"}
  </span>
</div>

{/* Restoration warnings */}
{controller.restorationWarnings.length > 0 && (
  <div
    role="alert"
    className="rounded-xl border border-warning/30 bg-warning/5 p-4"
  >
    <div className="flex items-start gap-3">
      <AlertTriangle
        className="mt-0.5 size-5 shrink-0 text-warning"
        aria-hidden="true"
      />

      <div className="flex-1">
        <p className="text-sm font-semibold">
          Review your restored workloads
        </p>

        <ul className="mt-2 space-y-2">
          {controller.restorationWarnings.map(
            (warning, index) => (
              <li
                key={index}
                className="text-xs leading-relaxed text-muted-foreground"
              >
                {warning}
              </li>
            )
          )}
        </ul>
      </div>

      <button
        type="button"
        aria-label="Dismiss restoration warnings"
        onClick={
          controller.dismissRestorationWarnings
        }
        className="rounded-md p-1 hover:bg-muted"
      >
        <X
          className="size-4"
          aria-hidden="true"
        />
      </button>
    </div>
  </div>
)}

      {controller.isHydrated ? (
  <WorkloadForm
    controller={controller}
    models={models}
    onSubmit={handleSubmit}
  />
) : (
  <div
    role="status"
    className="rounded-xl border bg-card p-8 text-sm text-muted-foreground"
  >
    Restoring your workload configuration...
  </div>
)}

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
