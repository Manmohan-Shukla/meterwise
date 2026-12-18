
import { z } from "zod";

import type {
  ModelPricing,
  Workload,
} from "@/lib/types";

import { workloadSchema } from "@/lib/validation/workload";

export const WORKLOAD_STORAGE_VERSION = 1;

const storedWorkloadSchema = z.object({
  version: z.literal(WORKLOAD_STORAGE_VERSION),
  savedAt: z.string().datetime(),
  workload: workloadSchema,
}).strict();

export interface RestoredWorkload {
  workload: Workload;
  warnings: string[];
}

export function serializeWorkload(
  workload: Workload
): string {
  const validated = workloadSchema.parse(workload);

  return JSON.stringify({
    version: WORKLOAD_STORAGE_VERSION,
    savedAt: new Date().toISOString(),
    workload: validated,
  });
}

export function deserializeWorkload(
  raw: string
): Workload | null {
  try {
    const json: unknown = JSON.parse(raw);

    const parsed =
      storedWorkloadSchema.safeParse(json);

    if (!parsed.success) return null;

    return parsed.data.workload;
  } catch {
    return null;
  }
}

export function reconcileStoredWorkload(
  workload: Workload,
  models: ModelPricing[]
): RestoredWorkload {
  const warnings: string[] = [];

  const usedIds = new Set<string>();

  const lines = workload.lines.map(
    (line, index) => {
      let restoredLine = { ...line };

      // Repair duplicate workload IDs.
      if (usedIds.has(restoredLine.id)) {
        let replacementId = `restored-${index + 1}`;

        while (
          usedIds.has(replacementId) ||
          workload.lines.some(
            (item) => item.id === replacementId
          )
        ) {
          replacementId += "-1";
        }

        restoredLine.id = replacementId;

        warnings.push(
          `${line.name}: duplicate workload ID repaired.`
        );
      }

      usedIds.add(restoredLine.id);

      const currentModel = models.find(
        (model) =>
          model.provider === line.provider &&
          model.modelId === line.modelId
      );

      if (currentModel) {
        return restoredLine;
      }

      const providerModels = models.filter(
        (model) => model.provider === line.provider
      );

      const replacement =
        providerModels.find(
          (model) =>
            model.qualityByTask[line.taskType] !==
            undefined
        ) ??
        providerModels[0] ??
        models[0];

      if (!replacement) {
        throw new Error(
          "Cannot restore workload: pricing catalog is empty."
        );
      }

      warnings.push(
        `${line.name}: saved model ${line.modelId} ` +
        `is unavailable. Replaced with ` +
        `${replacement.displayName}. ` +
        `Review this selection before analyzing.`
      );

      restoredLine = {
        ...restoredLine,
        provider: replacement.provider,
        modelId: replacement.modelId,
      };

      return restoredLine;
    }
  );

  return {
    workload: { lines },
    warnings,
  };
}
