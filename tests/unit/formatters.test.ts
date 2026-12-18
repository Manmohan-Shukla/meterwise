
import { describe, expect, it } from "vitest";

import {
  formatCurrency,
  formatCompactCurrency,
  formatNumber,
  formatCompactNumber,
  formatPercentage,
  formatShare,
  formatTokenPrice,
} from "@/lib/formatters";

describe("financial formatters", () => {
  it("formats USD currency", () => {
    expect(formatCurrency(1750)).toBe("$1,750.00");
  });

  it("formats zero currency", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("formats negative currency", () => {
    expect(formatCurrency(-50)).toBe("-$50.00");
  });

  it("formats compact currency", () => {
    expect(formatCompactCurrency(16800)).toBe("$16.8K");
  });

  it("formats large numbers", () => {
    expect(formatNumber(1000000)).toBe("1,000,000");
  });

  it("formats compact numbers", () => {
    expect(formatCompactNumber(1500000)).toBe("1.5M");
  });

  it("formats percentage points", () => {
    expect(formatPercentage(80)).toBe("80%");
  });

  it("formats fractional percentage points", () => {
    expect(formatPercentage(12.5)).toBe("12.5%");
  });

  it("formats fractional shares", () => {
    expect(formatShare(0.6)).toBe("60%");
  });

  it("preserves token pricing precision", () => {
    expect(formatTokenPrice(0.006)).toBe("$0.006");
  });

  it("handles non-finite values safely", () => {
    expect(formatCurrency(NaN)).toBe("—");
    expect(formatPercentage(Infinity)).toBe("—");
    expect(formatShare(-Infinity)).toBe("—");
  });

  it("formats zero percentage", () => {
    expect(formatPercentage(0)).toBe("0%");
  });
});
