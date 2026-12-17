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
  "https://developers.openai.com/api/docs/pricing";

function createOpenAIModel(
  modelId: string,
  displayName: string,
  size: ModelSize,
  input: number,
  output: number,
  cacheRead: number,
  cacheWrite: number
): ModelPricing {
  const baseRates = rates(input, output);

  return defineModel({
    provider: "openai",
    modelId,
    displayName,
    size,

    rates: baseRates,

    cache: {
      read: cacheRead,
      write: cacheWrite,
      ttlSeconds: 1800,
    },

    batch: {
      rates: discountedRates(baseRates, 0.5),

      cachePricing: {
        read: cacheRead * 0.5,
        write: cacheWrite * 0.5,
        ttlSeconds: 1800,
      },
    },

    contextWindow: 1_050_000,
    maxOutputTokens: 128_000,

    contextPricing: [
      {
        aboveInputTokens: 272_000,

        rates: rates(input * 2, output * 2),

        cache: {
          read: cacheRead * 2,
          write: cacheWrite * 2,
          ttlSeconds: 1800,
        },

        batch: null,
      },
    ],

   pricingNotes: [
  "Standard text token pricing.",
  "Uses 30-minute cache write pricing.",
  "Standard-context batch cache pricing is supported.",
  "Long-context batch pricing is not modeled.",
  "Long-context input and cache rates use a 2x multiplier.",
  "Long-context output uses a conservative 2x multiplier because official pricing views are inconsistent.",
],

    sourceUrl: SOURCE,
  });
}

export const openaiModels: ModelPricing[] = [
  createOpenAIModel(
    "gpt-6.3-astra",
    "GPT-6.3 Astra",
    "flagship",
    8, 40, 0.4, 10
  ),

  createOpenAIModel(
    "gpt-6.2-sol",
    "GPT-6.2 Sol",
    "mid-tier",
    2, 10, 0.1, 2.5
  ),

  createOpenAIModel(
    "gpt-6.1-terra",
    "GPT-6.1 Terra",
    "mid-tier",
    1, 5, 0.05, 1.25
  ),

  createOpenAIModel(
    "gpt-6-luna",
    "GPT-6 Luna",
    "small",
    0.1, 0.5, 0.01, 0.125
  ),
];