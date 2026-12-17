import { describe, it, expect } from "vitest";

import {
  pricingCatalog,
  getAllModels,
  getModelsByProvider,
  getSupportedProviders,
} from "@/lib/pricing/catalog";

describe("Production pricing catalog", () => {
  const models = getAllModels();

  it("supports all six providers", () => {
    expect(getSupportedProviders()).toHaveLength(6);
  });

  it("contains unique provider-model combinations", () => {
    const keys = models.map(
      model => `${model.provider}/${model.modelId}`
    );

    expect(new Set(keys).size).toBe(keys.length);
  });

  it("contains valid input and output prices", () => {
    for (const model of models) {
      expect(
        Number.isFinite(model.rates.input)
      ).toBe(true);

      expect(
        Number.isFinite(model.rates.output)
      ).toBe(true);

      expect(model.rates.input)
        .toBeGreaterThanOrEqual(0);

      expect(model.rates.output)
        .toBeGreaterThanOrEqual(0);
    }
  });

  it("uses USD for every model", () => {
    for (const model of models) {
      expect(model.currency).toBe("USD");
    }
  });

  it("provides a source for every model", () => {
    for (const model of models) {
      expect(model.sources.length)
        .toBeGreaterThan(0);

      for (const source of model.sources) {
        expect(source.url).toMatch(/^https:\/\//);
      }
    }
  });

  it("contains valid context window sizes", () => {
    for (const model of models) {
      expect(Number.isInteger(model.contextWindow))
        .toBe(true);

      expect(model.contextWindow)
        .toBeGreaterThan(0);
    }
  });

  it("does not contain negative cache prices", () => {
    for (const model of models) {
      if (model.cache) {
        expect(model.cache.read)
          .toBeGreaterThanOrEqual(0);

        if (model.cache.write !== null) {
          expect(model.cache.write)
            .toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it("does not contain negative batch prices", () => {
    for (const model of models) {
      if (model.batch) {
        expect(model.batch.rates.input)
          .toBeGreaterThanOrEqual(0);

        expect(model.batch.rates.output)
          .toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("filters models by provider", () => {
    const openaiModels =
      getModelsByProvider("openai");

    expect(openaiModels.length)
      .toBeGreaterThan(0);

    expect(
      openaiModels.every(
        model => model.provider === "openai"
      )
    ).toBe(true);
  });

  it("has a valid catalog version", () => {
    expect(pricingCatalog.version)
      .toMatch(/^\d{4}-\d{2}-\d{2}-v\d+$/);
  });

  it("contains at least 18 models", () => {
    expect(models.length)
      .toBeGreaterThanOrEqual(18);
  });
});