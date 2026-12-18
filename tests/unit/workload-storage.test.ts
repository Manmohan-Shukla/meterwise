
import { describe, expect, it } from "vitest";

import {
  serializeWorkload,
  deserializeWorkload,
  reconcileStoredWorkload,
  WORKLOAD_STORAGE_VERSION,
} from "@/lib/workload/storage";

import { baselineWorkload } from "../fixtures/workloads";
import { testModels } from "../fixtures/pricing";

const workload = {
  lines: [baselineWorkload],
};

describe("workload persistence", () => {
  it("serializes workload with a storage version", () => {
    const serialized = JSON.parse(
      serializeWorkload(workload)
    );

    expect(serialized.version).toBe(
      WORKLOAD_STORAGE_VERSION
    );

    expect(serialized.savedAt).toBeDefined();
  });

  it("restores a serialized workload", () => {
    const restored = deserializeWorkload(
      serializeWorkload(workload)
    );

    expect(restored).toEqual(workload);
  });

  it("preserves multiple workloads", () => {
    const multiple = {
      lines: [
        baselineWorkload,
        {
          ...baselineWorkload,
          id: "second-workload",
          name: "Second workload",
        },
      ],
    };

    expect(
      deserializeWorkload(
        serializeWorkload(multiple)
      )
    ).toEqual(multiple);
  });

  it("rejects corrupted JSON", () => {
    expect(
      deserializeWorkload("{invalid-json")
    ).toBeNull();
  });

  it("rejects unsupported storage versions", () => {
    const serialized = JSON.parse(
      serializeWorkload(workload)
    );

    serialized.version = 999;

    expect(
      deserializeWorkload(
        JSON.stringify(serialized)
      )
    ).toBeNull();
  });

  it("rejects invalid stored workload data", () => {
    const serialized = JSON.parse(
      serializeWorkload(workload)
    );

    serialized.workload.lines[0]
      .requestsPerMonth = -100;

    expect(
      deserializeWorkload(
        JSON.stringify(serialized)
      )
    ).toBeNull();
  });

  it("rejects empty workload arrays", () => {
    expect(() =>
      serializeWorkload({ lines: [] })
    ).toThrow();
  });

  it("rejects non-finite numeric inputs", () => {
    expect(() =>
      serializeWorkload({
        lines: [
          {
            ...baselineWorkload,
            avgInputTokens: NaN,
          },
        ],
      })
    ).toThrow();
  });

  it("preserves supported models", () => {
    const result = reconcileStoredWorkload(
      workload,
      testModels
    );

    expect(result.workload).toEqual(workload);
    expect(result.warnings).toHaveLength(0);
  });

  it("replaces unavailable models", () => {
    const result = reconcileStoredWorkload(
      {
        lines: [
          {
            ...baselineWorkload,
            modelId: "removed-model",
          },
        ],
      },
      testModels
    );

    expect(
      result.workload.lines[0].modelId
    ).not.toBe("removed-model");

    expect(result.warnings).toHaveLength(1);
  });

  it("preserves usage when replacing models", () => {
    const result = reconcileStoredWorkload(
      {
        lines: [
          {
            ...baselineWorkload,
            modelId: "removed-model",
          },
        ],
      },
      testModels
    );

    expect(
      result.workload.lines[0].requestsPerMonth
    ).toBe(baselineWorkload.requestsPerMonth);

    expect(
      result.workload.lines[0].avgInputTokens
    ).toBe(baselineWorkload.avgInputTokens);
  });

  it("repairs duplicate workload IDs", () => {
    const result = reconcileStoredWorkload(
      {
        lines: [
          baselineWorkload,
          { ...baselineWorkload },
        ],
      },
      testModels
    );

    const ids = result.workload.lines.map(
      (line) => line.id
    );

    expect(new Set(ids).size).toBe(2);
    expect(result.warnings).toHaveLength(1);
  });

  it("rejects invalid storage envelopes", () => {
    expect(
      deserializeWorkload(
        JSON.stringify({ workload })
      )
    ).toBeNull();
  });

  it("rejects invalid cache shares", () => {
    expect(() =>
      serializeWorkload({
        lines: [
          {
            ...baselineWorkload,
            repeatedPrefixShare: 1.5,
          },
        ],
      })
    ).toThrow();
  });
});
