import type {
  ModelPricing,
  TaskType,
  QualityRequirement,
  QualityTier,
} from "@/lib/types";

export const QUALITY_RANK: Record<
  QualityTier,
  number
> = {
  frontier: 3,
  standard: 2,
  basic: 1,
};

export const REQUIRED_QUALITY_RANK: Record<
  QualityRequirement,
  number
> = {
  frontier: 3,
  "good-enough": 2,
  cheapest: 1,
};

export function getModelQuality(
  model: ModelPricing,
  taskType: TaskType
): QualityTier | null {
  return model.qualityByTask[taskType]?.tier ?? null;
}

export function meetsQualityRequirement(
  model: ModelPricing,
  taskType: TaskType,
  requirement: QualityRequirement
): boolean {
  const tier = getModelQuality(model, taskType);

  if (!tier) {
    return false;
  }

  return (
    QUALITY_RANK[tier] >=
    REQUIRED_QUALITY_RANK[requirement]
  );
}

export function getEligibleModels(
  models: ModelPricing[],
  taskType: TaskType,
  requirement: QualityRequirement
): ModelPricing[] {
  return models.filter(model =>
    meetsQualityRequirement(
      model,
      taskType,
      requirement
    )
  );
}

export function fitsContextWindow(
  model: ModelPricing,
  inputTokens: number,
  outputTokens: number
): boolean {
  if (
    !Number.isFinite(inputTokens) ||
    !Number.isFinite(outputTokens) ||
    inputTokens < 0 ||
    outputTokens < 0
  ) {
    return false;
  }

  if (
    inputTokens + outputTokens >
    model.contextWindow
  ) {
    return false;
  }

  if (
    model.maxOutputTokens !== undefined &&
    outputTokens > model.maxOutputTokens
  ) {
    return false;
  }

  return true;
}

export function isModelEligible(
  model: ModelPricing,
  taskType: TaskType,
  requirement: QualityRequirement,
  inputTokens: number,
  outputTokens: number
): boolean {
  return (
    meetsQualityRequirement(
      model,
      taskType,
      requirement
    ) &&
    fitsContextWindow(
      model,
      inputTokens,
      outputTokens
    )
  );
}