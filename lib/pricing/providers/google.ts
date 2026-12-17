import type {
  ModelPricing,
  ModelSize,
} from "@/lib/types";

import {
  defineModel,
  rates,
  discountedRates,
} from "../helpers";

const SOURCE =
  "https://ai.google.dev/gemini-api/docs/pricing";

function createGeminiModel(
  modelId: string,
  displayName: string,
  size: ModelSize,
  input: number,
  output: number
): ModelPricing {
  const baseRates = rates(input, output);

  return defineModel({
    provider: "google",
    modelId,
    displayName,
    size,

    rates: baseRates,

    cache: {
      read: input * 0.05,
      write: null,
      minimumPrefixTokens: 4096,
    },

    batch: {
      rates: discountedRates(baseRates, 0.5),
    },

    contextWindow: 1_048_576,

    pricingNotes: [
      "Paid standard text-token pricing.",
      "Output pricing includes thinking tokens.",
      "Implicit caching is best-effort.",
      "Combined cache and batch discounts are not modeled.",
      "Cache write pricing changes on 2027-01-12.",
    ],

    sourceUrl: SOURCE,
  });
}

export const googleModels: ModelPricing[] = [
  createGeminiModel(
    "gemini-4-carbon",
    "Gemini 4 Carbon",
    "flagship",
    4,
    20
  ),

  createGeminiModel(
    "gemini-4-neon",
    "Gemini 4 Neon",
    "mid-tier",
    3,
    15
  ),
];