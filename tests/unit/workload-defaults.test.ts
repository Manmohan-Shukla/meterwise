
import { describe, expect, it } from "vitest";

import {
  createDefaultWorkload,
  createWorkloadLine,
} from "@/lib/workload/defaults";

import { workloadSchema } from "@/lib/validation/workload";

import { testModels } from "../fixtures/pricing";

describe("workload defaults", () => {
  it("creates one initial workload", () => {
    const workload = createDefaultWorkload(testModels);

    expect(workload.lines).toHaveLength(1);
  });

  it("creates a schema-valid workload", () => {
    const workload = createDefaultWorkload(testModels);

    expect(
      workloadSchema.safeParse(workload).success
    ).toBe(true);
  });

  it("prefers a standard-quality chat model", () => {
    const workload = createDefaultWorkload(testModels);

    expect(workload.lines[0].modelId).toBe(
      "test-standard"
    );
  });

  it("preserves the supplied workload ID", () => {
    const line = createWorkloadLine({
      id: "custom-id",
      index: 2,
      models: testModels,
    });

    expect(line.id).toBe("custom-id");
    expect(line.name).toBe("Workload 3");
  });

  it("does not assume caching or batch eligibility", () => {
    const workload = createDefaultWorkload(testModels);

    expect(
      workload.lines[0].repeatedPrefixShare
    ).toBe(0);

    expect(
      workload.lines[0].batchEligibleShare
    ).toBe(0);
  });

  it("rejects an empty pricing catalog", () => {
    expect(() =>
      createDefaultWorkload([])
    ).toThrow("The pricing catalog is empty.");
  });
});
