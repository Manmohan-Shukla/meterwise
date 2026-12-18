
"use client";

import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import type {
  ModelPricing,
  Provider,
  Workload,
  WorkloadLine,
} from "@/lib/types";

import { workloadSchema } from "@/lib/validation/workload";

import {
  createDefaultWorkload,
  createWorkloadLine,
} from "@/lib/workload/defaults";

import {
  MAX_WORKLOAD_LINES,
  WORKLOAD_STORAGE_KEY,
} from "@/lib/workload/options";

import {
  serializeWorkload,
  deserializeWorkload,
  reconcileStoredWorkload,
} from "@/lib/workload/storage";

import { useLocalStorage } from "./use-local-storage";

type WorkloadLinePatch = Partial<
  Omit<WorkloadLine, "id">
>;

function subscribeHydration() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function useWorkload(
  models: ModelPricing[],
  initialWorkload: Workload
) {
  const {
    raw,
    write,
  } = useLocalStorage(WORKLOAD_STORAGE_KEY);

  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    getClientSnapshot,
    getServerSnapshot
  );

  // Local edits take priority over saved storage.
  const [draft, setDraft] =
    useState<Workload | null>(null);

  const [warningsDismissed, setWarningsDismissed] =
    useState(false);

  const [storageStatus, setStorageStatus] =
    useState<
      "idle" | "saved" | "unavailable"
    >("idle");

  const restored = useMemo(() => {
    if (!raw) return null;

    const saved = deserializeWorkload(raw);

    if (!saved) return null;

    return reconcileStoredWorkload(saved, models);
  }, [raw, models]);

  const workload =
    draft ??
    restored?.workload ??
    initialWorkload;

  const restorationWarnings = warningsDismissed
    ? []
    : restored?.warnings ??
      (
        raw && !restored
          ? [
              "Saved workload data could not be restored. Default configuration is being used.",
            ]
          : []
      );

  // Save only valid, user-edited configurations.
  useEffect(() => {
    if (!isHydrated || !draft) return;

    const parsed = workloadSchema.safeParse(draft);

    if (!parsed.success) return;

    const timeout = window.setTimeout(() => {
      const success = write(
        serializeWorkload(parsed.data)
      );

      setStorageStatus(
        success ? "saved" : "unavailable"
      );
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [draft, isHydrated, write]);

  function mutateWorkload(
    updater: (previous: Workload) => Workload
  ) {
    setDraft((previous) =>
      updater(previous ?? workload)
    );
  }

  function updateLine(
    id: string,
    patch: WorkloadLinePatch
  ) {
    mutateWorkload((previous) => ({
      lines: previous.lines.map((line) =>
        line.id === id
          ? { ...line, ...patch }
          : line
      ),
    }));
  }

  function addLine() {
    const id = crypto.randomUUID();

    mutateWorkload((previous) => {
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
    mutateWorkload((previous) => {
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

    mutateWorkload((previous) => {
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

    mutateWorkload((previous) => ({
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
    const validated = workloadSchema.parse(next);

    const reconciled = reconcileStoredWorkload(
      validated,
      models
    );

    setDraft(reconciled.workload);
  }

  function resetWorkload() {
    const defaults = createDefaultWorkload(models);

    setDraft(defaults);
    setWarningsDismissed(true);

    const success = write(
      serializeWorkload(defaults)
    );

    setStorageStatus(
      success ? "saved" : "unavailable"
    );
  }

  function dismissRestorationWarnings() {
    setWarningsDismissed(true);
  }

  const isValid =
    workloadSchema.safeParse(workload).success;

  return {
    workload,
    updateLine,
    addLine,
    removeLine,
    duplicateLine,
    changeProvider,
    replaceWorkload,
    resetWorkload,
    dismissRestorationWarnings,

    isHydrated,
    isValid,
    storageStatus,
    restorationWarnings,

    canAddLine:
      workload.lines.length < MAX_WORKLOAD_LINES,

    canRemoveLine:
      workload.lines.length > 1,
  };
}

export type WorkloadController = ReturnType<
  typeof useWorkload
>;
