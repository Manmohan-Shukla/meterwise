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
  "https://platform.claude.com/docs/en/about-claude/pricing";

function createClaudeModel(
  modelId: string,
  displayName: string,
  size: ModelSize,
  input: number,
  output: number,
  cacheRead: number
): ModelPricing {
  const baseRates = rates(input, output);

  return defineModel({
    provider: "anthropic",
    modelId,
    displayName,
    size,

    rates: baseRates,

    cache: {
      read: cacheRead,
      write: input * 1.25,
      ttlSeconds: 300,
    },

    batch: {
      rates: discountedRates(baseRates, 0.5),

      cachePricing: {
        read: cacheRead * 0.5,
        write: input * 1.25 * 0.5,
        ttlSeconds: 300,
      },
    },

    contextWindow: 1_000_000,
    maxOutputTokens: 128_000,

    sourceUrl: SOURCE,
  });
}

const haiku = createClaudeModel(
  "claude-haiku-5-5",
  "Claude Haiku 5.5",
  "small",
  0.1, 0.5, 0.01
);

haiku.contextPricing = [
  {
    aboveInputTokens: 100_000,

    rates: rates(0.5, 2.5),

    cache: {
      read: 0.05,
      write: 0.625,
      ttlSeconds: 300,
    },

    batch: {
      rates: rates(0.25, 1.25),

      cachePricing: {
        read: 0.025,
        write: 0.3125,
        ttlSeconds: 300,
      },
    },
  },
];

export const anthropicModels: ModelPricing[] = [
  createClaudeModel(
    "claude-fable-5-2",
    "Claude Fable 5.2",
    "flagship",
    8, 40, 0.2
  ),

  createClaudeModel(
    "claude-opus-5-5",
    "Claude Opus 5.5",
    "flagship",
    4, 20, 0.2
  ),

  createClaudeModel(
    "claude-sonnet-5-5",
    "Claude Sonnet 5.5",
    "mid-tier",
    2, 10, 0.1
  ),

  haiku,
];