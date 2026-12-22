export const NAV_LINKS = [
  { label: "shop", href: "#shop" },
  { label: "edition", href: "#edition" },
  { label: "lavanya", href: "#lavanya" },
  { label: "atelier", href: "#atelier" },
  { label: "invitation", href: "#invitation" },
] as const;

export const SITE = {
  name: "crimson",
  byline: "by lavanya",
  year: 2026,
} as const;

/** Placeholder until pricing is confirmed (decision D5). */
export const PRICE_PLACEHOLDER = "price to come";

/* ---- Placeholder copy below. Replace with confirmed brand and creator details. ---- */

export const MARQUEE_ONE = [
  "diaries for the days worth keeping",
  "books made to be reread",
  "art you can hold",
  "crimson, always",
] as const;

export const MARQUEE_TWO = [
  "bound slowly",
  "printed properly",
  "nothing hidden in the spine",
  "for the people behind the camera",
] as const;

/** What a product looks like on the shelf. Each kind has its own drawn cover. */
export type ProductKind = "diary" | "book" | "print" | "set";

export type Product = {
  slug: string;
  name: string;
  note: string;
  kind: ProductKind;
  /** The small label printed on the corner of the tile. */
  tag: string | null;
  /** What the piece is, in a few plain words, shown under the name. */
  format: string;
};

export const PRODUCTS: readonly Product[] = [
  {
    slug: "the-field-diary",
    name: "the field diary",
    note: "a hardbound daily diary, ruled in hairlines, with one ribbon to hold your place",
    kind: "diary",
    tag: "new",
    format: "diary, 192 pages",
  },
  {
    slug: "letters-to-the-lens",
    name: "letters to the lens",
    note: "essays and frames from the channel, set in Bodoni and bound soft",
    kind: "book",
    tag: null,
    format: "book, softcover",
  },
  {
    slug: "print-no-01",
    name: "print no. 01",
    note: "a crimson study on heavy paper, signed and numbered by hand",
    kind: "print",
    tag: "limited",
    format: "art print, A3",
  },
  {
    slug: "the-desk-set",
    name: "the desk set",
    note: "a notebook, a pencil and a card, tied together with thread",
    kind: "set",
    tag: "soon",
    format: "stationery set",
  },
] as const;

/** More pieces, hung on the thread at the end of the page. Placeholder copy like the rest. */
export const ARCHIVE: readonly Product[] = [
  {
    slug: "the-pocket-diary",
    name: "the pocket diary",
    note: "small enough for a back pocket, big enough for the whole day",
    kind: "diary",
    tag: null,
    format: "diary, 96 pages",
  },
  {
    slug: "the-readers-journal",
    name: "the reader's journal",
    note: "a place to keep what you read, with room to argue back",
    kind: "book",
    tag: "new",
    format: "journal, hardbound",
  },
  {
    slug: "print-no-02",
    name: "print no. 02",
    note: "a quieter cousin to no. 01, drawn in a single line",
    kind: "print",
    tag: "limited",
    format: "art print, A3",
  },
  {
    slug: "letters-volume-two",
    name: "letters, volume two",
    note: "the second collection, written in the gaps between uploads",
    kind: "book",
    tag: "soon",
    format: "book, softcover",
  },
  {
    slug: "the-postcard-set",
    name: "the postcard set",
    note: "twelve cards, each one a frame from the channel",
    kind: "set",
    tag: null,
    format: "stationery, 12 cards",
  },
  {
    slug: "print-no-03",
    name: "print no. 03",
    note: "an edition of fifty, numbered in pencil",
    kind: "print",
    tag: "edition of 50",
    format: "art print, A4",
  },
  {
    slug: "the-long-diary",
    name: "the long diary",
    note: "a full year, a page a day, with ribbon and elastic",
    kind: "diary",
    tag: null,
    format: "diary, 368 pages",
  },
  {
    slug: "the-studio-notebook",
    name: "the studio notebook",
    note: "dot-ruled, lies flat, and takes ink without a fuss",
    kind: "diary",
    tag: "new",
    format: "notebook, 128 pages",
  },
] as const;

/** Newsletter copy. Placeholder promises until Lavanya confirms what the letter will really hold. */
export const NEWSLETTER = {
  title: "the letter",
  lede: "once a month, a small envelope from Lavanya's studio: new pieces first, one story from the making, and the odd surprise.",
  promises: [
    "first look at every new piece",
    "one story from the making, each month",
    "early access before the shop opens",
  ],
  cadence: "one letter a month, never more.",
} as const;

export type FooterLink = { label: string; href: string | null };

/**
 * Footer copy. A link with `href: null` is shown as plain muted text: the page
 * does not exist yet (legal pages, contact) or the address has not been
 * confirmed (social channels). Give it an href and it becomes a link, with no
 * other change. The "on the desk" lines are placeholders for the studio to fill.
 */
type FooterContent = {
  headline: string;
  note: string;
  wander: readonly FooterLink[];
  help: readonly FooterLink[];
  follow: readonly FooterLink[];
  desk: readonly { label: string; value: string }[];
};

export const FOOTER: FooterContent = {
  headline: "stay a while",
  note: "made slowly, in one crimson.",
  wander: [
    { label: "the edition", href: "#edition" },
    { label: "more to hold", href: "#archive" },
    { label: "the counter", href: "#shop" },
    { label: "the letter", href: "#letter" },
  ],
  help: [
    { label: "shipping and returns", href: null },
    { label: "contact", href: null },
    { label: "privacy", href: null },
    { label: "terms", href: null },
  ],
  follow: [
    { label: "youtube", href: null },
    { label: "instagram", href: null },
    { label: "pinterest", href: null },
  ],
  desk: [
    { label: "reading", value: "the quiet hours" },
    { label: "listening to", value: "rain on a tin roof" },
    { label: "sketching", value: "print no. 04" },
  ],
};

export const CREATOR = {
  name: "lavanya",
  role: "the YouTuber behind the channel",
  videoTitle: "the first fitting, cut on camera",
  /** Duration in seconds for the placeholder player (12:48). */
  duration: 768,
} as const;

export const STATEMENT =
  "we make every piece the way she films: slowly, with the lights on, and nothing hidden in the spine.";

export const STATEMENT_ACCENTS = ["slowly", "lights"] as const;
