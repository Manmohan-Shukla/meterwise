import type { ModelPricing } from "@/lib/types";

import { defineModel, rates } from "../helpers";

const SOURCE =
  "https://docs.mistral.ai/inference/pricing";

export const mistralModels: ModelPricing[] = [
  defineModel({
    provider: "mistral",
    modelId: "mistral-large-4-0",
    displayName: "Mistral Large 4",
    size: "flagship",

    rates: rates(0.7, 2.1),

    cache: {
      read: 0.07,
      write: null,
    },

    batch: null,

    contextWindow: 1_000_000,

    pricingNotes: [
      "Global standard inference pricing.",
      "Batch discounts not yet modeled.",
    ],

    sourceUrl: SOURCE,
  }),

  defineModel({
    provider: "mistral",
    modelId: "mistral-small-2603",
    displayName: "Mistral Small 4",
    size: "mid-tier",

    rates: rates(0.15, 0.6),

    cache: null,
    batch: null,

    contextWindow: 256_000,

    pricingNotes: [
      "Caching disabled pending verification.",
    ],

    sourceUrl: SOURCE,
  }),

  defineModel({
    provider: "mistral",
    modelId: "ministral-3b-2512",
    displayName: "Ministral 3 3B",
    size: "small",

    rates: rates(0.1, 0.1),

    cache: null,
    batch: null,

    contextWindow: 256_000,

    pricingNotes: [
      "Caching disabled pending verification.",
    ],

    sourceUrl: SOURCE,
  }),defineModel({
  provider: "mistral",
  modelId: "ministral-8b-2512",
  displayName: "Ministral 3 8B",
  size: "small",

  rates: rates(0.15, 0.15),

  cache: null,
  batch: null,

  contextWindow: 256_000,

  pricingNotes: [
    "Standard global inference pricing.",
    "Supports structured outputs and function calling.",
    "Cache and batch discounts disabled pending verification.",
  ],

  sourceUrl:
    "https://docs.mistral.ai/models/model-cards/ministral-3-8b-25-12",
}),
];