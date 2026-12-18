
"use client";

import { useId } from "react";
import {
  Copy,
  Layers,
  Trash2,
  Info,
} from "lucide-react";

import type {
  ModelPricing,
  Provider,
  TaskType,
  WorkloadLine,
} from "@/lib/types";

import {
  PROVIDER_LABELS,
  TASK_OPTIONS,
  QUALITY_OPTIONS,
} from "@/lib/workload/options";

import {
  formatTokenPrice,
  formatNumber,
  formatShare,
} from "@/lib/formatters";

interface WorkloadLineCardProps {
  line: WorkloadLine;
  index: number;
  models: ModelPricing[];
  canRemove: boolean;
  canDuplicate: boolean;
  errors?: Record<string, string>;
  onUpdate: (
    patch: Partial<Omit<WorkloadLine, "id">>
  ) => void;
  onProviderChange: (provider: Provider) => void;
  onRemove: () => void;
  onDuplicate: () => void;
}

const inputClassName = `
  h-11 w-full rounded-lg border border-input
  bg-background px-3 text-sm
  outline-none transition-colors
  focus:border-primary
  focus:ring-2 focus:ring-primary/20
  disabled:cursor-not-allowed
  disabled:opacity-50
`;

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  max: number;
  description: string;
  error?: string;
  onChange: (value: number) => void;
}

function NumberField({
  id,
  label,
  value,
  max,
  description,
  error,
  onChange,
}: NumberFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>

      <input
        id={id}
        type="number"
        min={0}
        max={max}
        step={1}
        value={Number.isNaN(value) ? "" : value}
        onChange={(event) =>
          onChange(event.target.valueAsNumber)
        }
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-description${
          error ? ` ${id}-error` : ""
        }`}
        className={`${inputClassName} ${
          error ? "border-destructive" : ""
        }`}
      />

      <p
        id={`${id}-description`}
        className="text-xs text-muted-foreground"
      >
        {description}
      </p>

      {error && (
        <p
          id={`${id}-error`}
          className="text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}

interface ShareFieldProps {
  id: string;
  label: string;
  value: number;
  description: string;
  onChange: (value: number) => void;
}

function ShareField({
  id,
  label,
  value,
  description,
  onChange,
}: ShareFieldProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-sm font-medium"
        >
          {label}
        </label>

        <span className="financial-number rounded-md bg-primary/10 px-2 py-1 text-sm font-semibold text-success">
          {formatShare(value)}
        </span>
      </div>

      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(value * 100)}
        onChange={(event) =>
          onChange(Number(event.target.value) / 100)
        }
        aria-valuetext={formatShare(value)}
        aria-describedby={`${id}-description`}
        className="h-2 w-full cursor-pointer accent-primary"
      />

      <div className="flex justify-between text-xs text-muted-foreground">
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>

      <p
        id={`${id}-description`}
        className="text-xs leading-relaxed text-muted-foreground"
      >
        {description}
      </p>
    </div>
  );
}

export function WorkloadLineCard({
  line,
  index,
  models,
  canRemove,
  canDuplicate,
  errors = {},
  onUpdate,
  onProviderChange,
  onRemove,
  onDuplicate,
}: WorkloadLineCardProps) {
  const fieldId = useId();

  const availableProviders = Object.entries(
    PROVIDER_LABELS
  ).filter(([provider]) =>
    models.some((model) => model.provider === provider)
  );

  const availableModels = models.filter(
    (model) => model.provider === line.provider
  );

  const selectedModel = availableModels.find(
    (model) => model.modelId === line.modelId
  );

  const taskEvidence =
    selectedModel?.qualityByTask[line.taskType];

  const exceedsContext =
    selectedModel !== undefined &&
    line.avgInputTokens + line.avgOutputTokens >
      selectedModel.contextWindow;

  const exceedsOutputLimit =
    selectedModel?.maxOutputTokens !== undefined &&
    line.avgOutputTokens >
      selectedModel.maxOutputTokens;

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card">

      {/* Workload header */}
      <div className="flex items-center justify-between gap-3 border-b border-border p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-success">
            <Layers
              className="size-5"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold">
              Workload {index + 1}
            </h2>

            <p className="truncate text-xs text-muted-foreground">
              {line.name || "Unnamed workload"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            title="Duplicate workload"
            aria-label={`Duplicate workload ${index + 1}`}
            disabled={!canDuplicate}
            onClick={onDuplicate}
            className="rounded-lg border p-2 text-muted-foreground hover:bg-accent disabled:opacity-40"
          >
            <Copy className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            title="Remove workload"
            aria-label={`Remove workload ${index + 1}`}
            disabled={!canRemove}
            onClick={onRemove}
            className="rounded-lg border p-2 text-destructive hover:bg-destructive/10 disabled:opacity-40"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="space-y-7 p-5 sm:p-6">

        {/* Workload name */}
        <div className="space-y-2">
          <label
            htmlFor={`${fieldId}-name`}
            className="text-sm font-medium"
          >
            Workload name
          </label>

          <input
            id={`${fieldId}-name`}
            type="text"
            maxLength={100}
            placeholder="e.g. Customer support chatbot"
            value={line.name}
            onChange={(event) =>
              onUpdate({ name: event.target.value })
            }
            aria-invalid={Boolean(errors.name)}
            aria-describedby={
              errors.name
                ? `${fieldId}-name-error`
                : undefined
            }
            className={inputClassName}
          />

          {errors.name && (
            <p
              id={`${fieldId}-name-error`}
              className="text-xs text-destructive"
            >
              {errors.name}
            </p>
          )}
        </div>

        {/* Provider and model */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor={`${fieldId}-provider`}
              className="text-sm font-medium"
            >
              AI provider
            </label>

            <select
              id={`${fieldId}-provider`}
              value={line.provider}
              onChange={(event) =>
                onProviderChange(
                  event.target.value as Provider
                )
              }
              className={inputClassName}
            >
              {availableProviders.map(
                ([provider, label]) => (
                  <option key={provider} value={provider}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor={`${fieldId}-model`}
              className="text-sm font-medium"
            >
              Current model
            </label>

            <select
              id={`${fieldId}-model`}
              value={line.modelId}
              onChange={(event) =>
                onUpdate({
                  modelId: event.target.value,
                })
              }
              className={inputClassName}
            >
              {!selectedModel && (
                <option value={line.modelId}>
                  Unavailable model — select another
                </option>
              )}

              {availableModels.map((model) => (
                <option
                  key={model.modelId}
                  value={model.modelId}
                >
                  {model.displayName}
                </option>
              ))}
            </select>

            {!selectedModel && (
              <p className="text-xs text-destructive">
                Select a supported model.
              </p>
            )}
          </div>
        </div>

        {/* Model pricing preview */}
        {selectedModel && (
          <div className="rounded-xl border bg-surface/50 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground">
                Published base token pricing
              </p>

              <span className="rounded-md bg-primary/10 px-2 py-1 text-xs capitalize text-success">
                {selectedModel.size}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">
                  Input / 1M tokens
                </p>

                <p className="financial-number mt-1 text-lg font-semibold">
                  {formatTokenPrice(
                    selectedModel.rates.input
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Output / 1M tokens
                </p>

                <p className="financial-number mt-1 text-lg font-semibold">
                  {formatTokenPrice(
                    selectedModel.rates.output
                  )}
                </p>
              </div>
            </div>

            <div className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
              Context window:{" "}
              {formatNumber(selectedModel.contextWindow)}
              {" "}tokens
            </div>

            {Boolean(
              selectedModel.contextPricing?.length
            ) && (
              <p className="mt-2 text-xs text-muted-foreground">
                Long-context pricing may apply.
                The cost engine evaluates applicable rates.
              </p>
            )}
          </div>
        )}

        {/* Usage configuration */}
        <div className="space-y-5">
          <h3 className="text-sm font-semibold">
            Usage configuration
          </h3>

          <NumberField
            id={`${fieldId}-requests`}
            label="Monthly requests"
            value={line.requestsPerMonth}
            max={1_000_000_000}
            description="Estimated API requests per month."
            error={errors.requestsPerMonth}
            onChange={(value) =>
              onUpdate({ requestsPerMonth: value })
            }
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField
              id={`${fieldId}-input`}
              label="Average input tokens"
              value={line.avgInputTokens}
              max={10_000_000}
              description="Prompt and context tokens per request."
              error={errors.avgInputTokens}
              onChange={(value) =>
                onUpdate({ avgInputTokens: value })
              }
            />

            <NumberField
              id={`${fieldId}-output`}
              label="Average output tokens"
              value={line.avgOutputTokens}
              max={10_000_000}
              description="Generated tokens per request."
              error={errors.avgOutputTokens}
              onChange={(value) =>
                onUpdate({ avgOutputTokens: value })
              }
            />
          </div>

          {(exceedsContext || exceedsOutputLimit) && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
            >
              <Info
                className="size-4 shrink-0"
                aria-hidden="true"
              />

              <p>
                {exceedsContext
                  ? "Combined input and output tokens exceed the selected model's context window."
                  : "Output tokens exceed the selected model's output limit."}
              </p>
            </div>
          )}
        </div>

        {/* Task type */}
        <div className="space-y-2 border-t border-border pt-6">
          <label
            htmlFor={`${fieldId}-task`}
            className="text-sm font-medium"
          >
            Task type
          </label>

          <select
            id={`${fieldId}-task`}
            value={line.taskType}
            onChange={(event) =>
              onUpdate({
                taskType: event.target.value as TaskType,
              })
            }
            className={inputClassName}
          >
            {TASK_OPTIONS.map((task) => (
              <option key={task.value} value={task.value}>
                {task.label}
              </option>
            ))}
          </select>

          <p className="text-xs text-muted-foreground">
            {
              TASK_OPTIONS.find(
                (task) => task.value === line.taskType
              )?.description
            }
          </p>

          {taskEvidence ? (
            <p className="text-xs text-muted-foreground">
              Current model classification:{" "}
              <span className="font-medium capitalize text-foreground">
                {taskEvidence.tier}
              </span>
            </p>
          ) : (
            <p className="text-xs text-warning">
              Task-specific quality evidence is unavailable
              for this model. Recommendations may be limited.
            </p>
          )}
        </div>

        {/* Quality requirements */}
        <fieldset className="space-y-3">
          <legend className="mb-3 text-sm font-semibold">
            Quality requirement
          </legend>

          {QUALITY_OPTIONS.map((quality) => (
            <label
              key={quality.value}
              className={`
                flex cursor-pointer items-start gap-3
                rounded-xl border p-4 transition-colors
                ${
                  line.qualityRequirement === quality.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/50"
                }
              `}
            >
              <input
                type="radio"
                name={`${fieldId}-quality`}
                value={quality.value}
                checked={
                  line.qualityRequirement === quality.value
                }
                onChange={() =>
                  onUpdate({
                    qualityRequirement: quality.value,
                  })
                }
                className="mt-1 size-4 accent-primary"
              />

              <div>
                <p className="text-sm font-medium">
                  {quality.label}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {quality.description}
                </p>
              </div>
            </label>
          ))}
        </fieldset>

        {/* Optimization configuration */}
        <div className="space-y-7 border-t border-border pt-6">
          <h3 className="text-sm font-semibold">
            Optimization opportunities
          </h3>

          <ShareField
            id={`${fieldId}-cache`}
            label="Repeated prompt prefix"
            value={line.repeatedPrefixShare}
            description="Percentage of input tokens forming a repeated prefix that may be eligible for prompt caching."
            onChange={(value) =>
              onUpdate({ repeatedPrefixShare: value })
            }
          />

          <ShareField
            id={`${fieldId}-batch`}
            label="Batch-eligible traffic"
            value={line.batchEligibleShare}
            description="Percentage of requests that can wait up to 24 hours and may qualify for discounted batch processing."
            onChange={(value) =>
              onUpdate({ batchEligibleShare: value })
            }
          />
        </div>
      </div>
    </article>
  );
}
