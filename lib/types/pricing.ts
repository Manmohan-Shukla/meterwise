import type {
  ModelReference,
  ModelSize,
} from "./provider";

import type { TaskType } from "./workload";

export type QualityTier =
  | "frontier"
  | "standard"
  | "basic";

export interface PricingSource {
  url: string;
  verifiedAt: string;
  notes?: string;
}

export interface TokenRates {
  input: number;
  output: number;
}

export interface CachePricing {
  read: number;

  // Null means no separate write surcharge.
  write: number | null;

  minimumPrefixTokens?: number;
  ttlSeconds?: number;
  notes?: string;
}

export interface BatchPricing {
  rates: TokenRates;
  cachePricing?: CachePricing;
}

export interface QualityEvidence {
  tier: QualityTier;
  sourceUrl: string;
  rationale: string;
}

export interface ModelPricing extends ModelReference {
  displayName: string;
  size: ModelSize;

  currency: "USD";

  // All rates are USD per million tokens.
  rates: TokenRates;

  cache: CachePricing | null;
  batch: BatchPricing | null;

  contextWindow: number;
  maxOutputTokens?: number;

  qualityByTask: Partial<
    Record<TaskType, QualityEvidence>
  >;

  contextPricing?: ContextPricing[];

pricingNotes?: string[];
  sources: PricingSource[];
}

export interface PricingCatalog {
  version: string;
  updatedAt: string;
  models: ModelPricing[];
}

export interface ContextPricing {
  aboveInputTokens: number;
  rates: TokenRates;
  cache: CachePricing | null;
  batch: BatchPricing | null;
}