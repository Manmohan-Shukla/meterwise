import { describe, it, expect } from "vitest";

import { calculateRoutingCost } from "@/lib/engine/routing";

import {
  frontierModel,
  standardModel,
  smallModel,
} from "../fixtures/pricing";

import {
  baselineWorkload,
} from "../fixtures/workloads";

describe("Intelligent routing", () => {
  it("calculates split traffic cost", () => {
    const result = calculateRoutingCost(
      baselineWorkload,
      frontierModel,
      standardModel,
      0.3
    );

    expect(result.totalCost).toBeCloseTo(1330);
  });

  it("returns baseline when routing share is zero", () => {
    const result = calculateRoutingCost(
      baselineWorkload,
      frontierModel,
      standardModel,
      0
    );

    expect(result.totalCost).toBeCloseTo(1750);
  });

  it("handles fully routed traffic", () => {
    const result = calculateRoutingCost(
      baselineWorkload,
      frontierModel,
      standardModel,
      1
    );

    expect(result.totalCost).toBeCloseTo(350);
  });

  it("rejects quality-ineligible routing targets", () => {
    expect(() =>
      calculateRoutingCost(
        baselineWorkload,
        frontierModel,
        smallModel,
        0.3
      )
    ).toThrow();
  });

  it("rejects invalid routing shares", () => {
    expect(() =>
      calculateRoutingCost(
        baselineWorkload,
        frontierModel,
        standardModel,
        -0.1
      )
    ).toThrow();
  });
});