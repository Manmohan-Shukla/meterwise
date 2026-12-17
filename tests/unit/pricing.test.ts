import { describe, it, expect } from "vitest";

import { getModelPricing,resolveContextPricing } from "@/lib/pricing/lookup";

import {
  testModels,
  frontierModel,
} from "../fixtures/pricing";

describe("Model pricing lookup", () => {
  it("finds a model by provider and model ID", () => {
    const result = getModelPricing(
      testModels,
      "openai",
      "test-frontier"
    );

    expect(result).toEqual(frontierModel);
  });

  it("rejects unknown models", () => {
    expect(() =>
      getModelPricing(
        testModels,
        "openai",
        "unknown-model"
      )
    ).toThrow();
  });

  it("rejects incorrect provider-model combinations", () => {
    expect(() =>
      getModelPricing(
        testModels,
        "anthropic",
        "test-frontier"
      )
    ).toThrow();
  });

  it("rejects lookup in an empty catalog", () => {
    expect(() =>
      getModelPricing(
        [],
        "openai",
        "test-frontier"
      )
    ).toThrow();
  });
});


describe("Context-dependent pricing", () => {
  const model = {
    ...frontierModel,

    contextPricing: [
      {
        aboveInputTokens: 100_000,

        rates: {
          input: 10,
          output: 30,
        },

        cache: null,
        batch: null,
      },
    ],
  };

  it("uses standard rates below threshold", () => {
    const result = resolveContextPricing(
      model,
      50_000
    );

    expect(result.rates.input).toBe(5);
  });

  it("uses standard rates at threshold", () => {
    const result = resolveContextPricing(
      model,
      100_000
    );

    expect(result.rates.input).toBe(5);
  });

  it("uses higher rates above threshold", () => {
    const result = resolveContextPricing(
      model,
      100_001
    );

    expect(result.rates.input).toBe(10);
    expect(result.rates.output).toBe(30);
  });

  it("does not mutate original model pricing", () => {
    resolveContextPricing(model, 200_000);

    expect(model.rates.input).toBe(5);
  });

  it("rejects invalid token counts", () => {
    expect(() =>
      resolveContextPricing(model, -1)
    ).toThrow();
  });
});