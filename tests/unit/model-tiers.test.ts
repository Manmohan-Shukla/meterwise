import { describe, it, expect } from "vitest";

import { meetsQualityRequirement } from "@/lib/pricing/tiers";

import {
  frontierModel,
  standardModel,
  smallModel,
} from "../fixtures/pricing";

describe("Model quality eligibility", () => {
  it("accepts frontier models for frontier workloads", () => {
    expect(
      meetsQualityRequirement(
        frontierModel,
        "chat",
        "frontier"
      )
    ).toBe(true);
  });

  it("rejects standard models for frontier workloads", () => {
    expect(
      meetsQualityRequirement(
        standardModel,
        "chat",
        "frontier"
      )
    ).toBe(false);
  });

  it("accepts standard models for good-enough workloads", () => {
    expect(
      meetsQualityRequirement(
        standardModel,
        "chat",
        "good-enough"
      )
    ).toBe(true);
  });

  it("rejects basic models for good-enough workloads", () => {
    expect(
      meetsQualityRequirement(
        smallModel,
        "chat",
        "good-enough"
      )
    ).toBe(false);
  });

  it("accepts basic models for cheapest workloads", () => {
    expect(
      meetsQualityRequirement(
        smallModel,
        "chat",
        "cheapest"
      )
    ).toBe(true);
  });

  it("accepts higher quality models for cheapest workloads", () => {
    expect(
      meetsQualityRequirement(
        frontierModel,
        "chat",
        "cheapest"
      )
    ).toBe(true);
  });

  it("rejects models without task-specific evidence", () => {
    expect(
      meetsQualityRequirement(
        smallModel,
        "code-generation",
        "cheapest"
      )
    ).toBe(false);
  });
});