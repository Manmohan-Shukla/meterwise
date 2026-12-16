import { describe, it, expect } from "vitest";

import { calculateCachedCost } from "@/lib/engine/caching";

import { validWorkloadLine } from "../fixtures/workloads";

import {
  frontierModel,
  standardModel,
} from "../fixtures/pricing";

describe("Prompt caching", () => {
  it("calculates cached monthly cost", () => {
    const result = calculateCachedCost(
      validWorkloadLine,
      frontierModel,
      1
    );

    expect(result.totalCost).toBeCloseTo(1300);
  });

  it("calculates cache read cost", () => {
    const result = calculateCachedCost(
      validWorkloadLine,
      frontierModel,
      1
    );

    expect(result.cacheReadCost).toBeCloseTo(50);
  });

  it("returns baseline cost for zero repeated prefix", () => {
    const result = calculateCachedCost(
      {
        ...validWorkloadLine,
        repeatedPrefixShare: 0,
      },
      frontierModel,
      1
    );

    expect(result.totalCost).toBeCloseTo(1750);
  });

  it("returns baseline cost for zero cache hits", () => {
    const result = calculateCachedCost(
      validWorkloadLine,
      frontierModel,
      0
    );

    expect(result.totalCost).toBeCloseTo(1750);
  });

  it("handles a partial cache hit rate", () => {
    const result = calculateCachedCost(
      validWorkloadLine,
      frontierModel,
      0.5
    );

    expect(result.totalCost).toBeCloseTo(1525);
  });

  it("does not invent savings for unsupported models", () => {
    const result = calculateCachedCost(
      validWorkloadLine,
      standardModel,
      1
    );

    expect(result.totalCost).toBeCloseTo(350);
  });

  it("respects minimum cacheable prefix length", () => {
    const result = calculateCachedCost(
      validWorkloadLine,
      {
        ...frontierModel,
        cache: {
          ...frontierModel.cache!,
          minimumPrefixTokens: 2000,
        },
      },
      1
    );

    expect(result.totalCost).toBeCloseTo(1750);
  });

  it("rejects invalid cache hit rates", () => {
    expect(() =>
      calculateCachedCost(
        validWorkloadLine,
        frontierModel,
        1.5
      )
    ).toThrow();
  });
});