
const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactCurrencyFormatter = new Intl.NumberFormat(
  "en-US",
  {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }
);

const numberFormatter = new Intl.NumberFormat("en-US");

const compactNumberFormatter = new Intl.NumberFormat(
  "en-US",
  {
    notation: "compact",
    maximumFractionDigits: 1,
  }
);

const percentageFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return currencyFormatter.format(value);
}

export function formatCompactCurrency(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return compactCurrencyFormatter.format(value);
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return numberFormatter.format(value);
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return compactNumberFormatter.format(value);
}

/**
 * Accepts percentage points.
 * Example: 80 becomes "80%".
 */
export function formatPercentage(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return percentageFormatter.format(value / 100);
}

/**
 * Accepts a fractional share between 0 and 1.
 * Example: 0.8 becomes "80%".
 */
export function formatShare(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return percentageFormatter.format(value);
}

/**
 * Formats provider pricing per one million tokens.
 * Preserves precision for inexpensive models.
 */
export function formatTokenPrice(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(value);
}
