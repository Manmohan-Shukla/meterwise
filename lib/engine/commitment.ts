import { COMMITMENT_DISCOUNT } from "@/lib/pricing/constants";
import { assertNonNegative } from "./calculator";

export function applyCommitmentDiscount(
  listPrice: number
): number {
  assertNonNegative(listPrice, "List price");

  return listPrice * (1 - COMMITMENT_DISCOUNT);
}

export function calculateCommitmentCost(
  listPrice: number,
  optimizedCost: number
): number {
  assertNonNegative(listPrice, "List price");
  assertNonNegative(optimizedCost, "Optimized cost");

  const committedCost =
    applyCommitmentDiscount(listPrice);

  // Do not stack unverified discounts.
  // Retain the existing plan if it is cheaper.

  return Math.min(
    optimizedCost,
    committedCost
  );
}