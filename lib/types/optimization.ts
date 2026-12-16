import type { ModelReference } from "./provider";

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

export interface OptimizationPlan {
  allocations: TrafficAllocation[];

  steps: OptimizationStep[];

  monthlyCost: number;
  assumptions: string[];
  warnings: string[];
}

export interface LineOptimizationResult {
  workloadLineId: string;

  currentModel: ModelReference;

  currentCost: CostBreakdown;

  optimizedPlan: OptimizationPlan;

  savings: Savings;

  costWithCommitment: number;

  savingsWithCommitment: Savings;
}

export interface OptimizationResult {
  lines: LineOptimizationResult[];

  totalCurrentMonthlyCost: number;

  totalOptimizedMonthlyCost: number;

  totalMonthlyCostWithCommitment: number;

  totalSavings: Savings;

  totalSavingsWithCommitment: Savings;

  pricingVersion: string;

  generatedAt: string;
}