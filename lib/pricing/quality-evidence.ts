import type {
  ModelPricing,
  TaskType,
  QualityEvidence,
} from "@/lib/types";

type TaskQuality = Partial<
  Record<TaskType, QualityEvidence>
>;

export const qualityEvidence: Record<
  string,
  TaskQuality
> = {
  "mistral/ministral-8b-2512": {
    "classification-extraction": {
      tier: "basic",

      sourceUrl:
        "https://docs.mistral.ai/models/model-cards/ministral-3-8b-25-12",

      rationale:
        "Supports structured outputs. Basic tier is a provisional suitability assumption for constrained extraction tasks, not a measured accuracy guarantee.",
    },
  },
};

export function attachQualityEvidence(
  model: ModelPricing
): ModelPricing {
  const key = `${model.provider}/${model.modelId}`;

  return {
    ...model,

    qualityByTask: {
      ...model.qualityByTask,
      ...qualityEvidence[key],
    },
  };
}