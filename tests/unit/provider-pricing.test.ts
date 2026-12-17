import { describe, it, expect } from "vitest";

import { googleModels } from
  "@/lib/pricing/providers/google";

import { openaiModels } from
  "@/lib/pricing/providers/openai";

import { anthropicModels } from
  "@/lib/pricing/providers/anthropic";

import { deepseekModels } from
  "@/lib/pricing/providers/deepseek";

import { mistralModels } from
  "@/lib/pricing/providers/mistral";

import { groqModels } from
  "@/lib/pricing/providers/groq";

describe("Provider pricing regression", () => {
  it("includes all three Gemini 4 models", () => {
    expect(googleModels).toHaveLength(3);
  });

  it("uses published Gemini Hydrogen prices", () => {
    const model = googleModels.find(
      (m) => m.modelId === "gemini-4-hydrogen"
    )!;

    expect(model.rates.input).toBe(1.5);
    expect(model.rates.output).toBe(7.5);
  });

  it("uses published Gemini Hydrogen cache pricing", () => {
    const model = googleModels.find(
      (m) => m.modelId === "gemini-4-hydrogen"
    )!;

    expect(model.cache?.read).toBeCloseTo(0.075);
  });

  it("supports Gemini batch-cache pricing", () => {
    const model = googleModels.find(
      (m) => m.modelId === "gemini-4-hydrogen"
    )!;

    expect(model.batch?.rates.input).toBeCloseTo(0.75);

    expect(model.batch?.rates.output).toBeCloseTo(3.75);

    expect(
      model.batch?.cachePricing?.read
    ).toBeCloseTo(0.0375);
  });

  it("uses published GPT-6.3 Astra base prices", () => {
    const model = openaiModels.find(
      (m) => m.modelId === "gpt-6.3-astra"
    )!;

    expect(model.rates.input).toBe(8);
    expect(model.rates.output).toBe(40);
  });

  it("uses Claude Haiku long-context pricing", () => {
    const model = anthropicModels.find(
      (m) => m.modelId === "claude-haiku-5-5"
    )!;

    const tier = model.contextPricing?.[0];

    expect(tier?.aboveInputTokens).toBe(100_000);
    expect(tier?.rates.input).toBe(0.5);
    expect(tier?.rates.output).toBe(2.5);
  });

  it("uses DeepSeek peak-hour prices", () => {
    const model = deepseekModels.find(
      (m) => m.modelId === "deepseek-v4-pro"
    )!;

    expect(model.rates.input).toBe(1.32);
    expect(model.rates.output).toBe(3.96);
  });

  it("uses published Mistral Small prices", () => {
    const model = mistralModels.find(
      (m) => m.modelId === "mistral-small-2603"
    )!;

    expect(model.rates.input).toBe(0.15);
    expect(model.rates.output).toBe(0.6);
  });

  it("uses published Groq GPT-OSS prices", () => {
    const model = groqModels.find(
      (m) => m.modelId === "openai/gpt-oss-120b"
    )!;

    expect(model.rates.input).toBe(0.33);
    expect(model.rates.output).toBe(0.71);
  });

  it("contains no duplicate provider-model identifiers", () => {
    const models = [
      ...openaiModels,
      ...anthropicModels,
      ...googleModels,
      ...mistralModels,
      ...deepseekModels,
      ...groqModels,
    ];

    const keys = models.map(
      (model) => `${model.provider}/${model.modelId}`
    );

    expect(new Set(keys).size).toBe(keys.length);
  });
});