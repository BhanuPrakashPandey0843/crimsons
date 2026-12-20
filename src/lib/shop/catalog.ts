import { cacheLife, cacheTag } from "next/cache";
import { ARCHIVE, PRODUCTS } from "@/lib/site";
import type { ShopProduct, ShopSettings } from "./types";

/**
 * The shop's only doorway to its data. The counter, the bag and checkout all
 * read through `getCatalog()` and `getShopSettings()`, so when the admin panel
 * and database arrive, these two functions are the only thing that changes:
 * swap the seed below for a query, keep the "use cache" lines, and have the
 * admin's save action invalidate the "shop-catalog" and "shop-settings" tags.
 *
 * Until then the catalogue is seeded from the copy already on the page. Prices
 * and stock here are PLACEHOLDERS (pricing is decision D5 in Planning.md).
 */

type Offer = Pick<ShopProduct, "price" | "compareAt" | "stock" | "comingSoon">;

/** Money is in minor units (paise), so 145000 is 1,450 rupees. */
const OFFERS: Record<string, Offer> = {
  "the-field-diary": { price: 145000, compareAt: null, stock: 42, comingSoon: false },
  "letters-to-the-lens": { price: 95000, compareAt: null, stock: 60, comingSoon: false },
  "print-no-01": { price: 320000, compareAt: null, stock: 6, comingSoon: false },
  "the-desk-set": { price: 185000, compareAt: null, stock: 0, comingSoon: true },
  "the-pocket-diary": { price: 79000, compareAt: null, stock: 80, comingSoon: false },
  "the-readers-journal": { price: 115000, compareAt: null, stock: 34, comingSoon: false },
  "print-no-02": { price: 280000, compareAt: null, stock: 0, comingSoon: false },
  "letters-volume-two": { price: 95000, compareAt: null, stock: 0, comingSoon: true },
  "the-postcard-set": { price: 69000, compareAt: 82000, stock: 120, comingSoon: false },
  "print-no-03": { price: 380000, compareAt: null, stock: 11, comingSoon: false },
  "the-long-diary": { price: 195000, compareAt: null, stock: 30, comingSoon: false },
  "the-studio-notebook": { price: 89000, compareAt: null, stock: 55, comingSoon: false },
};

/** Anything the seed has no offer for stays on the counter as "coming soon". */
const NO_OFFER: Offer = { price: 0, compareAt: null, stock: 0, comingSoon: true };

const SEED: readonly ShopProduct[] = [...PRODUCTS, ...ARCHIVE].map((product, index) => ({
  id: product.slug,
  slug: product.slug,
  name: product.name,
  note: product.note,
  format: product.format,
  kind: product.kind,
  imageUrl: null,
  tag: product.tag,
  published: true,
  position: index,
  ...(OFFERS[product.slug] ?? NO_OFFER),
}));

const SETTINGS: ShopSettings = {
  currency: "INR",
  locale: "en-IN",
  freeShippingOver: 250000,
  maxPerLine: 5,
  shippingFlat: 9900,
  ordersOpen: true,
};

/** Published pieces, in counter order. Drafts never leave this function. */
export async function getCatalog(): Promise<ShopProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("shop-catalog");

  return SEED.filter((product) => product.published).sort(
    (a, b) => a.position - b.position,
  );
}

export async function getShopSettings(): Promise<ShopSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("shop-settings");

  return { ...SETTINGS };
}
