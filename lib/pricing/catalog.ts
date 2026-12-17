import type {
  ModelPricing,
  PricingCatalog,
  Provider,
} from "@/lib/types";

import {
  attachQualityEvidence,
} from "./quality-evidence";

import {
  PRICING_VERSION,
  PRICING_VERIFIED_AT,
} from "./constants";

import { openaiModels } from "./providers/openai";
import { anthropicModels } from "./providers/anthropic";
import { googleModels } from "./providers/google";
import { mistralModels } from "./providers/mistral";
import { deepseekModels } from "./providers/deepseek";
import { groqModels } from "./providers/groq";

export const models: ModelPricing[] = [
  ...openaiModels,
  ...anthropicModels,
  ...googleModels,
  ...mistralModels,
  ...deepseekModels,
  ...groqModels,
].map(attachQualityEvidence);

export const pricingCatalog: PricingCatalog = {
  version: PRICING_VERSION,
  updatedAt: PRICING_VERIFIED_AT,
  models,
};

export function getAllModels(): ModelPricing[] {
  return pricingCatalog.models;
}

export function getModelsByProvider(
  provider: Provider
): ModelPricing[] {
  return pricingCatalog.models.filter(
    model => model.provider === provider
  );
}

export function getSupportedProviders(): Provider[] {
  return [
    ...new Set(
      pricingCatalog.models.map(model => model.provider)
    ),
  ];
}