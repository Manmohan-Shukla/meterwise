import { z } from "zod";
import { PROVIDERS } from "@/lib/types/provider";

export const TASK_TYPES = [
  "chat",
  "classification-extraction",
  "summarization",
  "code-generation",
  "rag-qa",
  "agentic-multistep",
] as const;

export const QUALITY_REQUIREMENTS = [
  "frontier",
  "good-enough",
  "cheapest",
] as const;

export const workloadLineSchema = z.object({
  id: z.string().min(1).max(100),

  name: z.string().trim().min(1).max(100),

  provider: z.enum(PROVIDERS),

  modelId: z.string().trim().min(1).max(150),

  requestsPerMonth: z.number()
    .int()
    .min(0)
    .max(1_000_000_000),

  avgInputTokens: z.number()
    .int()
    .min(0)
    .max(10_000_000),

  avgOutputTokens: z.number()
    .int()
    .min(0)
    .max(10_000_000),

  taskType: z.enum(TASK_TYPES),

  qualityRequirement: z.enum(QUALITY_REQUIREMENTS),

  repeatedPrefixShare: z.number().min(0).max(1),

  batchEligibleShare: z.number().min(0).max(1),
}).strict();

export const workloadSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(20),
}).strict();