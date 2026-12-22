import { ARCHIVE, PRODUCTS } from "@/lib/site";
import type { ShopProduct, ShopSettings } from "./types";

/**
 * THE SEAM FOR THE ADMIN PANEL.
 *
 * The storefront reads products and settings only through the two functions at
 * the bottom of this file. Today they return the seed data below. When the
 * admin panel and its database exist, replace the bodies of `getCatalog()` and
 * `getShopSettings()` with queries; no shop component needs to change.
 *
 * PLACEHOLDERS: the prices, stock levels and currency below are invented so the
 * shop can be seen working. Replace them with confirmed numbers (decision D5).
 */

/** Seed commercial data, keyed by product slug. Prices are in paise. */
const SEED: Record<
  string,
  { price: number; compareAt?: number; stock: number; comingSoon?: boolean }
> = {
  "the-field-diary": { price: 89900, stock: 24 },
  "letters-to-the-lens": { price: 64900, stock: 12 },
  "print-no-01": { price: 199900, stock: 5 },
  "the-desk-set": { price: 129900, stock: 0, comingSoon: true },
  "the-pocket-diary": { price: 59900, compareAt: 69900, stock: 40 },
  "the-readers-journal": { price: 79900, stock: 18 },
  "print-no-02": { price: 199900, stock: 3 },
  "letters-volume-two": { price: 69900, stock: 0, comingSoon: true },
  "the-postcard-set": { price: 39900, stock: 30 },
  "print-no-03": { price: 149900, stock: 2 },
  "the-long-diary": { price: 129900, stock: 15 },
  "the-studio-notebook": { price: 69900, stock: 0 },
};

const SEED_SETTINGS: ShopSettings = {
  currency: "INR",
  locale: "en-IN",
  freeShippingOver: 250000,
  maxPerLine: 10,
  // PLACEHOLDER: an invented flat rate (paise). Replace with the confirmed charge.
  shippingFlat: 9900,
  // Closed on purpose: placeOrder prices an order but does not yet store, charge or email it.
  ordersOpen: false,
};

function buildSeedCatalog(): ShopProduct[] {
  return [...PRODUCTS, ...ARCHIVE].map((product, position) => {
    const commercial = SEED[product.slug] ?? { price: 0, stock: 0 };
    return {
      id: product.slug,
      slug: product.slug,
      name: product.name,
      note: product.note,
      format: product.format,
      kind: product.kind,
      imageUrl: null,
      tag: product.tag,
      price: commercial.price,
      compareAt: commercial.compareAt ?? null,
      stock: commercial.stock,
      comingSoon: commercial.comingSoon ?? false,
      published: true,
      position,
    };
  });
}

/** Every published product, in counter order. */
export async function getCatalog(): Promise<ShopProduct[]> {
  return buildSeedCatalog()
    .filter((product) => product.published)
    .sort((a, b) => a.position - b.position);
}

export async function getShopSettings(): Promise<ShopSettings> {
  return SEED_SETTINGS;
}
