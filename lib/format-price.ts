export interface FormatPriceOptions {
  /** Force showing two decimal places even for whole rupee amounts. */
  showDecimals?: boolean;
  /** Fallback string when value is invalid or non-finite. */
  fallback?: string;
}

export interface PriceVariantLike {
  priceInPaise: number;
  isAvailable?: boolean;
}

const wholeInrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const decimalInrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format an integer amount in paise as Indian Rupees (e.g. 13000 -> "₹130").
 * Handles invalid numbers safely and preserves fractional paise when non-zero.
 */
export function formatINR(
  priceInPaise: number,
  options: FormatPriceOptions = {}
): string {
  const { showDecimals = false, fallback = "—" } = options;

  if (typeof priceInPaise !== "number" || !Number.isFinite(priceInPaise)) {
    return fallback;
  }

  const roundedPaise = Math.round(priceInPaise);
  const rupees = roundedPaise / 100;
  const hasPaise = roundedPaise % 100 !== 0;

  if (showDecimals || hasPaise) {
    return decimalInrFormatter.format(rupees);
  }

  return wholeInrFormatter.format(rupees);
}

/**
 * Safely compute a display price string for an item with optional variants.
 * Examples:
 *  - No variants: "₹130"
 *  - Variants at different prices: "From ₹130" (or "₹130 – ₹220" when mode="range")
 *  - Single price across available variants: "₹130"
 */
export function formatItemPrice(
  basePriceInPaise: number,
  variants?: PriceVariantLike[],
  mode: "from" | "range" | "base" = "from"
): string {
  if (mode === "base" || !variants || variants.length === 0) {
    return formatINR(basePriceInPaise);
  }

  const available = variants.filter(
    (v) =>
      v.isAvailable !== false &&
      typeof v.priceInPaise === "number" &&
      Number.isFinite(v.priceInPaise) &&
      v.priceInPaise > 0
  );

  const pool =
    available.length > 0
      ? available
      : variants.filter(
          (v) =>
            typeof v.priceInPaise === "number" &&
            Number.isFinite(v.priceInPaise) &&
            v.priceInPaise > 0
        );

  if (pool.length === 0) {
    return formatINR(basePriceInPaise);
  }

  const prices = pool.map((v) => v.priceInPaise);
  const min = Math.min(...prices);
  const max = Math.max(...prices);

  if (min === max) {
    return formatINR(min);
  }

  if (mode === "range") {
    return `${formatINR(min)} – ${formatINR(max)}`;
  }

  return `From ${formatINR(min)}`;
}
