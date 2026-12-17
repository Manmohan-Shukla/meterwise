import type { Savings } from "@/lib/types";

import {
  MONTHS_PER_YEAR,
} from "@/lib/pricing/constants";

import {
  assertNonNegative,
} from "./calculator";

export function calculateSavings(
  currentCost: number,
  optimizedCost: number
): Savings {
  assertNonNegative(
    currentCost,
    "current cost"
  );

  assertNonNegative(
    optimizedCost,
    "optimized cost"
  );

  const monthlyUsd =
    currentCost - optimizedCost;

  const annualUsd =
    monthlyUsd * MONTHS_PER_YEAR;

  const percentage =
    currentCost === 0
      ? 0
      : (monthlyUsd / currentCost) * 100;

  return {
    monthlyUsd,
    annualUsd,
    percentage,
  };
}