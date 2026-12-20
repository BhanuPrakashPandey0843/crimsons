import type { ProductKind } from "@/lib/site";

/**
 * A product as the shop sees it. Every field here is something the admin panel
 * will own: the shop components only ever read this shape, so swapping the
 * seed data for a database changes `getCatalog()` and nothing else.
 *
 * Money is held in minor units (paise, cents) so there is no rounding to chase.
 */
export type ShopProduct = {
  id: string;
  slug: string;
  name: string;
  /** One or two plain sentences shown on the card. */
  note: string;
  /** What the piece is, for example "diary, 192 pages". */
  format: string;
  /** Which drawn cover to use when there is no photograph yet. */
  kind: ProductKind;
  /** A photograph uploaded from the admin panel. It replaces the drawn cover. */
  imageUrl: string | null;
  /** Small label on the corner of the card, for example "new" or "limited". */
  tag: string | null;
  /** Price in minor units. */
  price: number;
  /** The old price in minor units, shown struck through when set. */
  compareAt: number | null;
  /** Units on hand. Zero means sold out. */
  stock: number;
  /** Visible but not yet for sale. */
  comingSoon: boolean;
  /** Drafts never reach the storefront. */
  published: boolean;
  /** Order on the counter, lowest first. */
  position: number;
};

/** Store-wide settings the admin panel will own. */
export type ShopSettings = {
  /** ISO 4217 code, for example "INR". */
  currency: string;
  /** BCP 47 locale used to format prices, for example "en-IN". */
  locale: string;
  /** Subtotal, in minor units, above which shipping is free. Null turns the thread off. */
  freeShippingOver: number | null;
  /** The most of one piece a single order can hold. */
  maxPerLine: number;
  /** Flat shipping charge, in minor units, when the order is under the free-shipping line. */
  shippingFlat: number;
  /** Master switch for buying. When false the bag still works but checkout is closed. */
  ordersOpen: boolean;
};

/** One line in the bag. It keeps a snapshot of the piece so the bag draws without the catalogue. */
export type BagLine = {
  id: string;
  name: string;
  format: string;
  kind: ProductKind;
  imageUrl: string | null;
  /** Unit price in minor units when it was added. Checkout re-prices on the server. */
  unitPrice: number;
  qty: number;
  /** Most that can be ordered, from stock and the per-line limit. */
  max: number;
};
