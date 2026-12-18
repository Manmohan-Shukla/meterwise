
"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { Plus, RotateCcw } from "lucide-react";

import type {
  ModelPricing,
  Workload,
} from "@/lib/types";

import type {
  WorkloadController,
} from "@/hooks/use-workload";

import { workloadSchema } from "@/lib/validation/workload";

import { WorkloadLineCard } from "./workload-line-card";
import { WorkloadSummary } from "./workload-summary";

interface WorkloadFormProps {
  controller: WorkloadController;
  models: ModelPricing[];
  isSubmitting?: boolean;
  submissionError?: string;
  onSubmit: (workload: Workload) => void | Promise<void>;
}

type FieldErrors = Record<
  string,
  Record<string, string>
>;

export function WorkloadForm({
  controller,
  models,
  isSubmitting = false,
  submissionError,
  onSubmit,
}: WorkloadFormProps) {
  const [errors, setErrors] =
    useState<FieldErrors>({});

  const [formError, setFormError] =
    useState<string>();

  function clearErrors() {
    setErrors({});
    setFormError(undefined);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting) return;

    clearErrors();

    const parsed = workloadSchema.safeParse(
      controller.workload
    );

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};

      for (const issue of parsed.error.issues) {
        const [root, index, field] = issue.path;

        if (
          root === "lines" &&
          typeof index === "number" &&
          typeof field === "string"
        ) {
          const line = controller.workload.lines[index];

          if (line) {
            nextErrors[line.id] ??= {};
            nextErrors[line.id][field] = issue.message;
          }
        }
      }

      setErrors(nextErrors);

      setFormError(
        "Please correct the highlighted workload fields."
      );

      return;
    }

    // Validate catalog membership and model limits.
    for (const line of parsed.data.lines) {
      const model = models.find(
        (candidate) =>
          candidate.provider === line.provider &&
          candidate.modelId === line.modelId
      );

      if (!model) {
        setFormError(
          `${line.name}: selected model is unavailable.`
        );
        return;
      }

      if (
        line.avgInputTokens + line.avgOutputTokens >
        model.contextWindow
      ) {
        setFormError(
          `${line.name}: token usage exceeds the model context window.`
        );
        return;
      }

      if (
        model.maxOutputTokens !== undefined &&
        line.avgOutputTokens > model.maxOutputTokens
      ) {
        setFormError(
          `${line.name}: output tokens exceed the model limit.`
        );
        return;
      }
    }

    await onSubmit(parsed.data);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]"
    >
      <div className="space-y-5">

        {/* Form toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              Your workloads
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {controller.workload.lines.length}
              {" "}of 20 workloads
            </p>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              controller.resetWorkload();
              clearErrors();
            }}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs text-muted-foreground hover:bg-accent disabled:opacity-50"
          >
            <RotateCcw
              className="size-3.5"
              aria-hidden="true"
            />
            Reset
          </button>
        </div>

        {/* Editable workload cards */}
        <fieldset
          disabled={isSubmitting}
          className="min-w-0 space-y-5"
        >
          <legend className="sr-only">
            Workload configuration
          </legend>

          {controller.workload.lines.map(
            (line, index) => (
              <WorkloadLineCard
                key={line.id}
                line={line}
                index={index}
                models={models}
                errors={errors[line.id]}
                canRemove={controller.canRemoveLine}
                canDuplicate={controller.canAddLine}
                onUpdate={(patch) => {
                  controller.updateLine(line.id, patch);
                  clearErrors();
                }}
                onProviderChange={(provider) => {
                  controller.changeProvider(
                    line.id,
                    provider
                  );
                  clearErrors();
                }}
                onRemove={() => {
                  controller.removeLine(line.id);
                  clearErrors();
                }}
                onDuplicate={() => {
                  controller.duplicateLine(line.id);
                  clearErrors();
                }}
              />
            )
          )}

          <button
            type="button"
            disabled={!controller.canAddLine}
            onClick={() => {
              controller.addLine();
              clearErrors();
            }}
            className="
              flex w-full items-center justify-center
              gap-2 rounded-xl border border-dashed
              border-primary/40 p-5 text-sm
              font-medium text-success
              transition-colors hover:bg-primary/5
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <Plus
              className="size-5"
              aria-hidden="true"
            />
            Add another workload
          </button>
        </fieldset>
      </div>

      <WorkloadSummary
        workload={controller.workload}
        models={models}
        isSubmitting={isSubmitting}
        error={formError || submissionError}
      />
    </form>
  );
}
