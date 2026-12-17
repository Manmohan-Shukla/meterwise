import { describe, it, expect } from "vitest";

import { calculateCachedCost } from "@/lib/engine/caching";

import { baselineWorkload  } from "../fixtures/workloads";

import {
  frontierModel,
  standardModel,
} from "../fixtures/pricing";

describe("Prompt caching", () => {
  it("calculates cached monthly cost", () => {
    const result = calculateCachedCost(
      baselineWorkload ,
      frontierModel,
      1
    );

    expect(result.totalCost).toBeCloseTo(1300);
  });

  it("calculates cache read cost", () => {
    const result = calculateCachedCost(
      baselineWorkload ,
      frontierModel,
      1
    );

    expect(result.cacheReadCost).toBeCloseTo(50);
  });

  it("returns baseline cost for zero repeated prefix", () => {
    const result = calculateCachedCost(
      {
        ...baselineWorkload ,
        repeatedPrefixShare: 0,
      },
      frontierModel,
      1
    );

    expect(result.totalCost).toBeCloseTo(1750);
  });

  it("returns baseline cost for zero cache hits", () => {
    const result = calculateCachedCost(
      baselineWorkload ,
      frontierModel,
      0
    );

    expect(result.totalCost).toBeCloseTo(1750);
  });

  it("handles a partial cache hit rate", () => {
    const result = calculateCachedCost(
      baselineWorkload ,
      frontierModel,
      0.5
    );

    expect(result.totalCost).toBeCloseTo(1525);
  });

  it("does not invent savings for unsupported models", () => {
    const result = calculateCachedCost(
      baselineWorkload ,
      standardModel,
      1
    );

    expect(result.totalCost).toBeCloseTo(350);
  });

  it("respects minimum cacheable prefix length", () => {
    const result = calculateCachedCost(
      baselineWorkload ,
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
        baselineWorkload ,
        frontierModel,
        1.5
      )
    ).toThrow();
  });
  it("includes cache write charges on cache misses", () => {
  const model = {
    ...frontierModel,

    cache: {
      read: 0.5,
      write: 6.25,
      minimumPrefixTokens: 100,
    },
  };

  const result = calculateCachedCost(
    baselineWorkload,
    model,
    0.5
  );

  expect(result.inputCost).toBeCloseTo(500);
  expect(result.cacheReadCost).toBeCloseTo(25);
  expect(result.cacheWriteCost).toBeCloseTo(312.5);
  expect(result.outputCost).toBeCloseTo(750);
  expect(result.totalCost).toBeCloseTo(1587.5);
});

it("does not double count cached tokens", () => {
  const result = calculateCachedCost(
    baselineWorkload,
    frontierModel,
    0.5
  );

  expect(result.totalCost).toBeCloseTo(
    result.inputCost +
    result.outputCost +
    result.cacheReadCost +
    result.cacheWriteCost
  );
});

it("rejects invalid repeated prefix shares", () => {
  expect(() =>
    calculateCachedCost(
      {
        ...baselineWorkload,
        repeatedPrefixShare: 1.5,
      },
      frontierModel,
      0.5
    )
  ).toThrow();
});
});