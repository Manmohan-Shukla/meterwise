import type {
  ModelPricing,
  TokenRates,
} from "@/lib/types";

import { PRICING_VERIFIED_AT } from "./constants";

type ModelInput = Omit<
  ModelPricing,
  "currency" | "qualityByTask" | "sources"
> & {
  sourceUrl: string;
};

export function defineModel(
  input: ModelInput
): ModelPricing {
  const { sourceUrl, ...model } = input;

  return {
    ...model,

    currency: "USD",

    qualityByTask: {},

    sources: [
      {
        url: sourceUrl,
        verifiedAt: PRICING_VERIFIED_AT,
      },
    ],
  };
}

export function rates(
  input: number,
  output: number
): TokenRates {
  return { input, output };
}

export function discountedRates(
  base: TokenRates,
  discount: number
): TokenRates {
  return {
    input: base.input * (1 - discount),
    output: base.output * (1 - discount),
  };
}