import type { QualityTier } from "./pricing";
import type { ModelSize, ModelReference } from "./provider";

export type OptimizationLever =
  | "model-downgrade"
  | "prompt-caching"
  | "batch-processing"
  | "intelligent-routing"
  | "committed-capacity";

export interface CostBreakdown {
  inputCost: number;
  outputCost: number;
  cacheReadCost: number;
  cacheWriteCost: number;
  totalCost: number;
}

export interface ModelComparison {
  model: ModelReference;
  displayName: string;
  size: ModelSize;
  qualityTier: QualityTier;
  listMonthlyCost: number;
  optimizedMonthlyCost: number;
  savings: Savings;
  allocation: TrafficAllocation;
  isCurrentModel: boolean;
  isRecommended: boolean;
  tradeoff: string;
  qualitySourceUrl: string;
  pricingSourceUrls: string[];
}

export interface ModelComparison {
  model: ModelReference;

  displayName: string;

  size: ModelSize;

  qualityTier: QualityTier;

  listMonthlyCost: number;

  optimizedMonthlyCost: number;

  savings: Savings;

  allocation: TrafficAllocation;

  isCurrentModel: boolean;

  isRecommended: boolean;

  tradeoff: string;

  qualitySourceUrl: string;

  pricingSourceUrls: string[];
}

export interface Savings {
  monthlyUsd: number;
  annualUsd: number;
  percentage: number;
}

export interface OptimizationStep {
  lever: OptimizationLever;

  applied: boolean;

  costBefore: number;
  costAfter: number;
  savingsUsd: number;

  explanation: string;
  assumptions: string[];
  sourceUrls: string[];
}

export interface TrafficAllocation {
  model: ModelReference;
  requestShare: number;
  batchShare: number;
  cacheHitShare: number;
}

export interface RoutingScenario {
  allocations: TrafficAllocation[];
  monthlyCost: number;
  savings: Savings;
  additionalMonthlySavings: number;
  assumptions: string[];
  requiresValidation: boolean;
}

export interface OptimizationPlan {
  allocations: TrafficAllocation[];

  steps: OptimizationStep[];

  monthlyCost: number;
  assumptions: string[];
  warnings: string[];
}

export interface RoutingScenario {
  allocations: TrafficAllocation[];
  monthlyCost: number;
  savings: Savings;
  additionalMonthlySavings: number;
  assumptions: string[];
  requiresValidation: boolean;
}


export interface LineOptimizationResult {
  workloadLineId: string;

  currentModel: ModelReference;

  currentCost: CostBreakdown;

  optimizedPlan: OptimizationPlan;

  savings: Savings;

  costWithCommitment: number;

  savingsWithCommitment: Savings;

  routingScenario: RoutingScenario | null;

  originalModelRoutingScenario: RoutingScenario | null;

  modelComparisons: ModelComparison[];
}

export interface OptimizationResult {
  lines: LineOptimizationResult[];
totalMonthlyCostWithRouting: number;
totalSavingsWithRouting: Savings;
  totalCurrentMonthlyCost: number;

  totalOptimizedMonthlyCost: number;
totalMonthlyCostWithOriginalModelRouting: number;

totalSavingsWithOriginalModelRouting: Savings;
  totalMonthlyCostWithCommitment: number;

  totalSavings: Savings;

  totalSavingsWithCommitment: Savings;

  pricingVersion: string;

  generatedAt: string;
}