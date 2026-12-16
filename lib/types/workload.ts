import type { z } from "zod";

import type {
  workloadLineSchema,
  workloadSchema,
  TASK_TYPES,
  QUALITY_REQUIREMENTS,
} from "@/lib/validation/workload";

export type TaskType = (typeof TASK_TYPES)[number];

export type QualityRequirement =
  (typeof QUALITY_REQUIREMENTS)[number];

export type WorkloadLine = z.infer<
  typeof workloadLineSchema
>;

export type Workload = z.infer<
  typeof workloadSchema
>;

export type WorkloadField = keyof Omit<
  WorkloadLine,
  "id"
>;

export interface InferredField {
  field: WorkloadField;
  reason: string;
}

export interface ExtractedWorkloadLine {
  line: WorkloadLine;
  inferredFields: InferredField[];
}

export interface IntakeResult {
  lines: ExtractedWorkloadLine[];
  warnings: string[];
}