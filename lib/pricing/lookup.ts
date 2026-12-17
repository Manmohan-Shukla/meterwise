import type {
  ModelPricing,
  Provider,
} from "@/lib/types";

export function getModelPricing(
  models: ModelPricing[],
  provider: Provider,
  modelId: string
): ModelPricing {
  const model = models.find(
    model =>
      model.provider === provider &&
      model.modelId === modelId
  );

  if (!model) {
    throw new Error(
      `Unknown model: ${provider}/${modelId}`
    );
  }

  return model;
}

export function resolveContextPricing(
  model: ModelPricing,
  inputTokens: number
): ModelPricing {
  if (
    !Number.isFinite(inputTokens) ||
    inputTokens < 0
  ) {
    throw new Error("Invalid input token count");
  }

  const applicableTier = model.contextPricing
    ?.filter(
      tier =>
        inputTokens > tier.aboveInputTokens
    )
    .sort(
      (a, b) =>
        b.aboveInputTokens - a.aboveInputTokens
    )[0];

  if (!applicableTier) {
    return model;
  }

  return {
    ...model,
    rates: applicableTier.rates,
    cache: applicableTier.cache,
    batch: applicableTier.batch,
  };
}