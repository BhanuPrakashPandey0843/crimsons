import type { ShopSettings } from "./types";

type MoneySettings = Pick<ShopSettings, "currency" | "locale">;

const formatters = new Map<string, Intl.NumberFormat>();

/**
 * Formats minor units (paise, cents) for display. Whole amounts drop the
 * decimals, so 145000 reads "₹1,450" and 145050 reads "₹1,450.50".
 */
export function formatMoney(minor: number, { currency, locale }: MoneySettings): string {
  const whole = minor % 100 === 0;
  const key = `${locale}|${currency}|${whole}`;

  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    });
    formatters.set(key, formatter);
  }

  return formatter.format(minor / 100);
}

/**
 * Shipping for a given subtotal. The bag uses it to show a total and the order
 * action uses it to price the real one, so the two can never disagree.
 */
export function shippingFor(
  subtotal: number,
  settings: Pick<ShopSettings, "freeShippingOver" | "shippingFlat">,
): number {
  if (subtotal <= 0) return 0;
  if (settings.freeShippingOver !== null && subtotal >= settings.freeShippingOver) return 0;
  return settings.shippingFlat;
}
