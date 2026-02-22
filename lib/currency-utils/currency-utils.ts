/** Fallback symbols when Intl returns the 3-letter code (e.g. in Node/Jest). */
const CURRENCY_SYMBOLS: Record<string, string> = {
  ZAR: "R",
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  AUD: "A$",
  CAD: "C$",
  CHF: "Fr",
  INR: "₹",
};

/**
 * Get currency symbol for an ISO 4217 currency code.
 * Uses Intl.NumberFormat when available; falls back to common symbol map.
 */
export function getCurrencySymbol(currencyCode: string): string {
  const fallback = CURRENCY_SYMBOLS[currencyCode];
  try {
    const parts = new Intl.NumberFormat("en", {
      style: "currency",
      currency: currencyCode,
    }).formatToParts(0);
    const currencyPart = parts.find((p) => p.type === "currency");
    const value = currencyPart?.value ?? currencyCode;
    // If Intl returns the 3-letter code, use our fallback map
    if (value.length === 3 && fallback) return fallback;
    return value;
  } catch {
    return fallback ?? currencyCode;
  }
}
