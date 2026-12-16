import { describe, it, expect } from "vitest";

import { getModelPricing } from "@/lib/pricing/lookup";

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