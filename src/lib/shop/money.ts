/**
 * Formats an amount held in minor units (paise, cents) as a price.
 * Whole amounts drop the decimals: "₹899", not "₹899.00".
 */
export function formatMoney(minor: number, currency: string, locale: string): string {
  const major = minor / 100;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: Number.isInteger(major) ? 0 : 2,
  }).format(major);
}
