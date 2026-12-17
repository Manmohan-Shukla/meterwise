import type { ModelPricing } from "@/lib/types";

import { defineModel, rates } from "../helpers";

const SOURCE =
  "https://api-docs.deepseek.com/quick_start/pricing/";

export const deepseekModels: ModelPricing[] = [
  defineModel({
    provider: "deepseek",
    modelId: "deepseek-v4-pro",
    displayName: "DeepSeek V4 Pro",
    size: "flagship",

    rates: rates(1.32, 3.96),

    cache: {
      read: 0.044,
      write: null,
    },

    batch: null,

    contextWindow: 1_000_000,
    maxOutputTokens: 384_000,

    pricingNotes: [
      "Uses conservative peak-hour pricing.",
      "Off-peak pricing is 50% lower.",
    ],

    sourceUrl: SOURCE,
  }),

  defineModel({
    provider: "deepseek",
    modelId: "deepseek-flash",
    displayName: "DeepSeek V4.1 Flash",
    size: "small",

    rates: rates(0.3, 1.2),

    cache: {
      read: 0.006,
      write: null,
    },

    batch: null,

    contextWindow: 1_000_000,
    maxOutputTokens: 384_000,

    pricingNotes: [
      "Uses conservative peak-hour pricing.",
      "Underlying model updated on 2026-12-14.",
      "Off-peak pricing is 50% lower.",
    ],

    sourceUrl: SOURCE,
  }),
];