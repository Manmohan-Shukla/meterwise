import { describe, it, expect } from "vitest";

import { calculateRoutingCost } from "@/lib/engine/routing";

import { validWorkloadLine } from "../fixtures/workloads";

import {
  frontierModel,
  standardModel,
  smallModel,
} from "../fixtures/pricing";

describe("Intelligent routing", () => {
  it("calculates split traffic cost", () => {
    const result = calculateRoutingCost(
      validWorkloadLine,
      frontierModel,
      standardModel,
      0.3
    );

    expect(result.totalCost).toBeCloseTo(1330);
  });

  it("returns baseline when routing share is zero", () => {
    const result = calculateRoutingCost(
      validWorkloadLine,
      frontierModel,
      standardModel,
      0
    );

    expect(result.totalCost).toBeCloseTo(1750);
  });

  it("handles fully routed traffic", () => {
    const result = calculateRoutingCost(
      validWorkloadLine,
      frontierModel,
      standardModel,
      1
    );

    expect(result.totalCost).toBeCloseTo(350);
  });

  it("rejects quality-ineligible routing targets", () => {
    expect(() =>
      calculateRoutingCost(
        validWorkloadLine,
        frontierModel,
        smallModel,
        0.3
      )
    ).toThrow();
  });

  it("rejects invalid routing shares", () => {
    expect(() =>
      calculateRoutingCost(
        validWorkloadLine,
        frontierModel,
        standardModel,
        -0.2
      )
    ).toThrow();
  });
});