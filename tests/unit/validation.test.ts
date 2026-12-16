import { describe, it, expect } from "vitest";

import {
  workloadLineSchema,
  workloadSchema,
} from "@/lib/validation/workload";

import {
  validWorkloadLine,
} from "../fixtures/workloads";

describe("Workload validation", () => {
  it("accepts a valid workload line", () => {
    expect(
      workloadLineSchema.safeParse(validWorkloadLine).success
    ).toBe(true);
  });

  it.each([
    ["requestsPerMonth", -1],
    ["avgInputTokens", -100],
    ["avgOutputTokens", -50],
    ["requestsPerMonth", 1.5],
    ["repeatedPrefixShare", 1.5],
    ["batchEligibleShare", -0.1],
    ["provider", "invalid-provider"],
    ["taskType", "invalid-task"],
    ["qualityRequirement", "invalid-quality"],
    ["modelId", ""],
  ])("rejects invalid %s: %s", (field, value) => {
    const input = {
      ...validWorkloadLine,
      [field]: value,
    };

    expect(
      workloadLineSchema.safeParse(input).success
    ).toBe(false);
  });

  it("accepts multiple workload lines", () => {
    const result = workloadSchema.safeParse({
      lines: [
        validWorkloadLine,
        { ...validWorkloadLine, id: "workload-2" },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("rejects an empty workload", () => {
    expect(
      workloadSchema.safeParse({ lines: [] }).success
    ).toBe(false);
  });

  it("rejects more than 20 workload lines", () => {
    const lines = Array.from(
      { length: 21 },
      (_, i) => ({
        ...validWorkloadLine,
        id: `workload-${i}`,
      })
    );

    expect(
      workloadSchema.safeParse({ lines }).success
    ).toBe(false);
  });
});