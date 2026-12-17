import { describe, it, expect } from "vitest";

import {
  meetsQualityRequirement,
  fitsContextWindow,
  isModelEligible,
} from "@/lib/pricing/tiers";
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

describe("Context compatibility", () => {
  it("accepts workloads within context limits", () => {
    expect(
      fitsContextWindow(
        frontierModel,
        2000,
        500
      )
    ).toBe(true);
  });

  it("accepts exact context window boundary", () => {
    expect(
      fitsContextWindow(
        frontierModel,
        120_000,
        8_000
      )
    ).toBe(true);
  });

  it("rejects workloads exceeding context limits", () => {
    expect(
      fitsContextWindow(
        frontierModel,
        128_000,
        500
      )
    ).toBe(false);
  });

  it("rejects workloads exceeding output limits", () => {
    expect(
      fitsContextWindow(
        frontierModel,
        2000,
        20_000
      )
    ).toBe(false);
  });

  it("rejects negative token counts", () => {
    expect(
      fitsContextWindow(
        frontierModel,
        -100,
        500
      )
    ).toBe(false);
  });

  it("rejects non-finite token counts", () => {
    expect(
      fitsContextWindow(
        frontierModel,
        Infinity,
        500
      )
    ).toBe(false);
  });

  it("requires both quality and context eligibility", () => {
    expect(
      isModelEligible(
        standardModel,
        "chat",
        "good-enough",
        2000,
        500
      )
    ).toBe(true);
  });

  it("rejects models that fit context but fail quality", () => {
    expect(
      isModelEligible(
        smallModel,
        "chat",
        "frontier",
        2000,
        500
      )
    ).toBe(false);
  });
});