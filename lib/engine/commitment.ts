import {
  COMMITMENT_DISCOUNT,
} from "@/lib/pricing/constants";

import {
  assertNonNegative,
} from "./calculator";

export function applyCommitmentDiscount(
  monthlyCost: number
): number {
  assertNonNegative(
    monthlyCost,
    "monthly cost"
  );

  return monthlyCost *
    (1 - COMMITMENT_DISCOUNT);
}