import type { ModelPricing } from "@/lib/types";

export const frontierModel: ModelPricing = {
  provider: "openai",
  modelId: "test-frontier",
  displayName: "Test Frontier Model",
  size: "flagship",
  currency: "USD",

  rates: {
    input: 5,
    output: 15,
  },

  cache: {
    read: 0.5,
    write: null,
    minimumPrefixTokens: 100,
  },

  batch: {
    rates: {
      input: 2.5,
      output: 7.5,
    },
  },

  contextWindow: 128_000,
  maxOutputTokens: 16_000,

  qualityByTask: {
    chat: {
      tier: "frontier",
      sourceUrl: "https://example.com",
      rationale: "Synthetic test fixture",
    },
  },

  sources: [],
};

export const standardModel: ModelPricing = {
  ...frontierModel,

  modelId: "test-standard",
  displayName: "Test Standard Model",
  size: "mid-tier",

  rates: {
    input: 1,
    output: 3,
  },

  cache: null,
  batch: null,

  qualityByTask: {
    chat: {
      tier: "standard",
      sourceUrl: "https://example.com",
      rationale: "Synthetic test fixture",
    },
  },
};

export const smallModel: ModelPricing = {
  ...standardModel,

  modelId: "test-small",
  displayName: "Test Small Model",
  size: "small",

  rates: {
    input: 0.2,
    output: 0.6,
  },

  qualityByTask: {
    chat: {
      tier: "basic",
      sourceUrl: "https://example.com",
      rationale: "Synthetic test fixture",
    },
  },
};

export const testModels = [
  frontierModel,
  standardModel,
  smallModel,
];