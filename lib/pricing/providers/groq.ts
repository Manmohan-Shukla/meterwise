import type { ModelPricing } from "@/lib/types";

import { defineModel, rates } from "../helpers";

const SOURCE =
  "https://console.groq.com/docs/models";

export const groqModels: ModelPricing[] = [
  defineModel({
    provider: "groq",
    modelId: "openai/gpt-oss-120b",
    displayName: "GPT-OSS 120B",
    size: "flagship",

    rates: rates(0.33, 0.71),

    cache: null,
    batch: null,

    contextWindow: 131_072,
    maxOutputTokens: 65_536,

    pricingNotes: [
      "Hosted open-weight model.",
      "Groq standard inference pricing.",
      "Caching and batch rates pending verification.",
    ],

    sourceUrl: SOURCE,
  }),

  defineModel({
    provider: "groq",
    modelId: "openai/gpt-oss-20b",
    displayName: "GPT-OSS 20B",
    size: "small",

    rates: rates(0.17, 0.36),

    cache: null,
    batch: null,

    contextWindow: 131_072,
    maxOutputTokens: 65_536,

    pricingNotes: [
      "Hosted open-weight model.",
      "Groq standard inference pricing.",
      "Caching and batch rates pending verification.",
    ],

    sourceUrl: SOURCE,
  }),
];