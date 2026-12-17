
import type {
  WorkloadLine,
  ModelPricing,
  ModelComparison,
} from "@/lib/types";

import {
  isModelEligible,
} from "@/lib/pricing/tiers";

import {
  COST_EPSILON,
} from "@/lib/pricing/constants";

import {
  calculateMonthlyCost,
} from "./calculator";

import {
  calculateSavings,
} from "./savings";

import {
  evaluateBestAllocation,
} from "./candidates";

const MAX_COMPARISONS = 3;

function isSameModel(
  first: ModelPricing,
  second: ModelPricing
): boolean {
  return (
    first.provider === second.provider &&
    first.modelId === second.modelId
  );
}

function generateTradeoff(
  line: WorkloadLine,
  model: ModelPricing,
  currentModel: ModelPricing,
  monthlyCost: number,
  baselineCost: number
): string {
  const quality =
    model.qualityByTask[line.taskType]?.tier;

  const savings =
    baselineCost - monthlyCost;

  const messages: string[] = [];

  if (isSameModel(model, currentModel)) {
    messages.push(
      "Retains the existing model and avoids model migration."
    );
  } else {
    messages.push(
      "Requires migration and representative workload testing."
    );
  }

  if (quality === "frontier") {
    messages.push(
      "Meets the frontier quality classification."
    );
  } else if (quality === "standard") {
    messages.push(
      "Meets the standard quality classification."
    );
  } else {
    messages.push(
      "Suitable candidate for constrained tasks."
    );
  }

  if (savings > COST_EPSILON) {
    messages.push(
      "Reduces estimated monthly expenditure."
    );
  } else if (savings < -COST_EPSILON) {
    messages.push(
      "Costs more than the current baseline."
    );
  } else {
    messages.push(
      "Offers no material cost reduction."
    );
  }

  return messages.join(" ");
}

export function getTopModelComparisons(
  line: WorkloadLine,
  currentModel: ModelPricing,
  selectedModel: ModelPricing,
  models: ModelPricing[]
): ModelComparison[] {
  const baselineCost = calculateMonthlyCost(
    line,
    currentModel
  ).totalCost;

  const comparisons: ModelComparison[] = [];

  const seen = new Set<string>();

  for (const model of models) {
    const key =
      `${model.provider}/${model.modelId}`;

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);

    const eligible = isModelEligible(
      model,
      line.taskType,
      line.qualityRequirement,
      line.avgInputTokens,
      line.avgOutputTokens
    );

    if (!eligible) {
      continue;
    }

    const qualityEvidence =
      model.qualityByTask[line.taskType];

    if (!qualityEvidence) {
      continue;
    }

    const candidate =
      evaluateBestAllocation(line, model);

    const listMonthlyCost =
      calculateMonthlyCost(line, model).totalCost;

    comparisons.push({
      model: {
        provider: model.provider,
        modelId: model.modelId,
      },

      displayName: model.displayName,

      size: model.size,

      qualityTier: qualityEvidence.tier,

      listMonthlyCost,

      optimizedMonthlyCost:
        candidate.monthlyCost,

      savings: calculateSavings(
        baselineCost,
        candidate.monthlyCost
      ),

      allocation: candidate.allocation,

      isCurrentModel:
        isSameModel(model, currentModel),

      isRecommended:
        isSameModel(model, selectedModel),

      tradeoff: generateTradeoff(
        line,
        model,
        currentModel,
        candidate.monthlyCost,
        baselineCost
      ),

      qualitySourceUrl:
        qualityEvidence.sourceUrl,

      pricingSourceUrls: [
        ...new Set(
          model.sources.map(
            (source) => source.url
          )
        ),
      ],
    });
  }

  comparisons.sort((a, b) => {
    const difference =
      a.optimizedMonthlyCost -
      b.optimizedMonthlyCost;

    if (difference !== 0) {
      return difference;
    }

    // Prefer the primary recommendation
    // when prices are identical.

    if (a.isRecommended !== b.isRecommended) {
      return a.isRecommended ? -1 : 1;
    }

    // Prefer retaining the current model
    // when other factors are identical.

    if (a.isCurrentModel !== b.isCurrentModel) {
      return a.isCurrentModel ? -1 : 1;
    }

    const first =
      `${a.model.provider}/${a.model.modelId}`;

    const second =
      `${b.model.provider}/${b.model.modelId}`;

    return first < second
      ? -1
      : first > second
        ? 1
        : 0;
  });

  return comparisons.slice(
    0,
    MAX_COMPARISONS
  );
}
