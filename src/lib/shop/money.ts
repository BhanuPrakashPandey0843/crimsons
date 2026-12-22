import type { ShopSettings } from "./types";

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

/**
 * The shipping charge for an order, in minor units. An empty order costs
 * nothing, an order at or over the free-shipping line is free, and anything
 * else pays the flat rate. Both the bag (to show it) and the server (to charge
 * it) call this, so the two can never disagree.
 */
export function shippingFor(
  subtotal: number,
  settings: Pick<ShopSettings, "freeShippingOver" | "shippingFlat">,
): number {
  if (subtotal <= 0) return 0;
  if (settings.freeShippingOver !== null && subtotal >= settings.freeShippingOver) return 0;
  return settings.shippingFlat;
}
