
"use client";

import { useState } from "react";

import type {
  ModelPricing,
  Provider,
  Workload,
  WorkloadLine,
} from "@/lib/types";

import {
  createDefaultWorkload,
  createWorkloadLine,
} from "@/lib/workload/defaults";

import {
  MAX_WORKLOAD_LINES,
} from "@/lib/workload/options";

type WorkloadLinePatch = Partial<
  Omit<WorkloadLine, "id">
>;

export function useWorkload(
  models: ModelPricing[],
  initialWorkload: Workload
) {
  const [workload, setWorkload] =
    useState<Workload>(initialWorkload);

  function updateLine(
    id: string,
    patch: WorkloadLinePatch
  ) {
    setWorkload((previous) => ({
      lines: previous.lines.map((line) =>
        line.id === id
          ? { ...line, ...patch }
          : line
      ),
    }));
  }

  function addLine() {
    const id = crypto.randomUUID();

    setWorkload((previous) => {
      if (
        previous.lines.length >= MAX_WORKLOAD_LINES
      ) {
        return previous;
      }

      return {
        lines: [
          ...previous.lines,
          createWorkloadLine({
            id,
            index: previous.lines.length,
            models,
          }),
        ],
      };
    });
  }

  function removeLine(id: string) {
    setWorkload((previous) => {
      if (previous.lines.length <= 1) {
        return previous;
      }

      return {
        lines: previous.lines.filter(
          (line) => line.id !== id
        ),
      };
    });
  }

  function duplicateLine(id: string) {
    const newId = crypto.randomUUID();

    setWorkload((previous) => {
      if (
        previous.lines.length >= MAX_WORKLOAD_LINES
      ) {
        return previous;
      }

      const original = previous.lines.find(
        (line) => line.id === id
      );

      if (!original) return previous;

      return {
        lines: [
          ...previous.lines,
          {
            ...original,
            id: newId,
            name: `${original.name.slice(0, 93)} (copy)`,
          },
        ],
      };
    });
  }

  function changeProvider(
    id: string,
    provider: Provider
  ) {
    const availableModels = models.filter(
      (model) => model.provider === provider
    );

    if (availableModels.length === 0) return;

    setWorkload((previous) => ({
      lines: previous.lines.map((line) => {
        if (line.id !== id) return line;

        const preferredModel =
          availableModels.find(
            (model) =>
              model.qualityByTask[line.taskType] !==
              undefined
          ) ?? availableModels[0];

        return {
          ...line,
          provider,
          modelId: preferredModel.modelId,
        };
      }),
    }));
  }

  function replaceWorkload(next: Workload) {
    setWorkload(next);
  }

  function resetWorkload() {
    setWorkload(createDefaultWorkload(models));
  }

  return {
    workload,
    updateLine,
    addLine,
    removeLine,
    duplicateLine,
    changeProvider,
    replaceWorkload,
    resetWorkload,
    canAddLine:
      workload.lines.length < MAX_WORKLOAD_LINES,
    canRemoveLine: workload.lines.length > 1,
  };
}

export type WorkloadController = ReturnType<
  typeof useWorkload
>;
