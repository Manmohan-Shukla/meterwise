import { describe, it, expect } from "vitest";

import {
  attachQualityEvidence,
} from "@/lib/pricing/quality-evidence";

import {
  meetsQualityRequirement,
} from "@/lib/pricing/tiers";

import { frontierModel } from "../fixtures/pricing";

describe("Production quality evidence", () => {
  const model = attachQualityEvidence({
    ...frontierModel,
    provider: "openai",
    modelId: "gpt-6.3-astra",
    qualityByTask: {},
  });

  it("attaches evidence using provider and model ID", () => {
    expect(
      model.qualityByTask["code-generation"]?.tier
    ).toBe("frontier");
  });

  it("includes a source URL", () => {
    expect(
      model.qualityByTask["code-generation"]?.sourceUrl
    ).toMatch(/^https:\/\//);
  });

  it("includes a classification rationale", () => {
    expect(
      model.qualityByTask["code-generation"]?.rationale
    ).toBeTruthy();
  });

  it("accepts supported quality requirements", () => {
    expect(
      meetsQualityRequirement(
        model,
        "code-generation",
        "frontier"
      )
    ).toBe(true);
  });

  it("rejects unsupported task classifications", () => {
    expect(
      meetsQualityRequirement(
        model,
        "summarization",
        "good-enough"
      )
    ).toBe(false);
  });

  it("preserves unknown models without inventing evidence", () => {
    const unknown = attachQualityEvidence({
      ...frontierModel,
      modelId: "unknown-model",
      qualityByTask: {},
    });

    expect(unknown.qualityByTask).toEqual({});
  });
});