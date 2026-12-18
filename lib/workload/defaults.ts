
import type {
  ModelPricing,
  Workload,
  WorkloadLine,
} from "@/lib/types";

interface CreateWorkloadLineOptions {
  id: string;
  index: number;
  models: ModelPricing[];
}

export function createWorkloadLine({
  id,
  index,
  models,
}: CreateWorkloadLineOptions): WorkloadLine {
  const defaultModel =
    models.find(
      (model) =>
        model.provider === "openai" &&
        model.qualityByTask.chat?.tier === "standard"
    ) ??
    models.find(
      (model) => model.qualityByTask.chat !== undefined
    ) ??
    models[0];

  if (!defaultModel) {
    throw new Error("The pricing catalog is empty.");
  }

  return {
    id,
    name: `Workload ${index + 1}`,
    provider: defaultModel.provider,
    modelId: defaultModel.modelId,
    requestsPerMonth: 100_000,
    avgInputTokens: 1_500,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixShare: 0,
    batchEligibleShare: 0,
  };
}

export function createDefaultWorkload(
  models: ModelPricing[]
): Workload {
  return {
    lines: [
      createWorkloadLine({
        id: "workload-1",
        index: 0,
        models,
      }),
    ],
  };
}
