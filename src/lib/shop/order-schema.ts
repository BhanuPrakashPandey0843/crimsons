import { z } from "zod";

/** What we need to send a parcel. Shared by the form (instant feedback) and the order action (the real check). */
export const detailsSchema = z.object({
  name: z.string().trim().min(2, "tell us who it is for"),
  email: z.email("that email doesn't look right"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{7,18}$/, "a number we can reach you on"),
  address: z.string().trim().min(6, "where should it go?"),
  city: z.string().trim().min(2, "which city?"),
  region: z.string().trim().min(2, "which state?"),
  postalCode: z
    .string()
    .trim()
    .min(3, "a postal code, please")
    .max(12, "that postal code is too long"),
});

export type OrderDetails = z.infer<typeof detailsSchema>;
export type DetailKey = keyof OrderDetails;
export type FieldErrors = Partial<Record<DetailKey, string>>;

export const DETAIL_KEYS = [
  "name",
  "email",
  "phone",
  "address",
  "city",
  "region",
  "postalCode",
] as const satisfies readonly DetailKey[];

export const orderSchema = z.object({
  /** Only ids and quantities travel. Prices are always looked up again on the server. */
  lines: z
    .array(
      z.object({
        id: z.string().min(1).max(64),
        qty: z.number().int().min(1).max(99),
      }),
    )
    .min(1, "your bag is empty")
    .max(40),
  details: detailsSchema,
});

export type OrderInput = z.input<typeof orderSchema>;

export type OrderLine = {
  id: string;
  name: string;
  qty: number;
  /** Unit price in minor units, as the server priced it. */
  unitPrice: number;
};

/** A piece in the bag that can no longer be bought in the quantity asked for. */
export type OrderProblem = {
  id: string;
  name: string;
  /** How many can still be bought. Zero means none. */
  available: number;
};

export type OrderReceipt = {
  reference: string;
  name: string;
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
};

export type OrderResult =
  | ({ ok: true } & OrderReceipt)
  | {
      ok: false;
      message: string;
      fieldErrors?: FieldErrors;
      problems?: OrderProblem[];
    };

/**
 * Picks the first message for each form field out of a zod issue list.
 * `depth` is where the field name sits in the issue path: 0 when the details
 * were parsed on their own, 1 when they were nested inside the whole order.
 */
export function collectFieldErrors(
  issues: ReadonlyArray<{ path: readonly PropertyKey[]; message: string }>,
  depth: number,
): FieldErrors {
  const errors: FieldErrors = {};

  for (const issue of issues) {
    const key = issue.path[depth];
    if (typeof key !== "string") continue;
    if (!(DETAIL_KEYS as readonly string[]).includes(key)) continue;

    const field = key as DetailKey;
    if (!errors[field]) errors[field] = issue.message;
  }

  return errors;
}
