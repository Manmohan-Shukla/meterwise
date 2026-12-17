import type { WorkloadLine } from "@/lib/types";

export const validWorkloadLine: WorkloadLine = {
  id: "workload-1",
  name: "Customer support chatbot",
  provider: "openai",
  modelId: "test-model",
  requestsPerMonth: 100_000,
  avgInputTokens: 1500,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  repeatedPrefixShare: 0.6,
  batchEligibleShare: 0.2,
};




export const baselineWorkload: WorkloadLine = {
  id: "baseline-1",
  name: "Support chatbot",

  provider: "openai",
  modelId: "test-frontier",

  requestsPerMonth: 100_000,

  avgInputTokens: 2000,
  avgOutputTokens: 500,

  taskType: "chat",
  qualityRequirement: "good-enough",

  repeatedPrefixShare: 0.5,
  batchEligibleShare: 0.4,
};