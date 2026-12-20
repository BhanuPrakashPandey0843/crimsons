"use server";

import { getCatalog, getShopSettings } from "./catalog";
import { shippingFor } from "./money";
import {
  collectFieldErrors,
  orderSchema,
  type OrderLine,
  type OrderProblem,
  type OrderResult,
} from "./order-schema";

/**
 * Checkout's single doorway. The browser sends only ids, quantities and the
 * delivery details; every price, every stock check and the shipping charge are
 * worked out here from the catalogue, so a tampered bag cannot change what an
 * order costs.
 *
 * PHASE 6 (not built yet): this is where the order is written to the database
 * and the payment session is created. Until then a valid order is priced and
 * given a reference, but nothing is stored, charged or emailed. Turn
 * `ordersOpen` off in the shop settings to keep checkout closed until then.
 */
export async function placeOrder(input: unknown): Promise<OrderResult> {
  const parsed = orderSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "a few details need another look.",
      fieldErrors: collectFieldErrors(parsed.error.issues, 1),
    };
  }

  const [catalog, settings] = await Promise.all([getCatalog(), getShopSettings()]);

  if (!settings.ordersOpen) {
    return { ok: false, message: "orders are closed for the moment. please come back soon." };
  }

  // The same piece may arrive on two lines; treat them as one.
  const asked = new Map<string, number>();
  for (const line of parsed.data.lines) {
    asked.set(line.id, (asked.get(line.id) ?? 0) + line.qty);
  }

  const byId = new Map(catalog.map((product) => [product.id, product] as const));
  const lines: OrderLine[] = [];
  const problems: OrderProblem[] = [];

  for (const [id, qty] of asked) {
    const product = byId.get(id);
    const available =
      product && !product.comingSoon
        ? Math.max(0, Math.min(product.stock, settings.maxPerLine))
        : 0;

    if (!product || available < qty) {
      problems.push({ id, name: product?.name ?? "a piece in your bag", available });
      continue;
    }

    lines.push({ id: product.id, name: product.name, qty, unitPrice: product.price });
  }

  if (problems.length > 0) {
    return {
      ok: false,
      message: "some pieces changed while you were looking. we've updated your bag.",
      problems,
    };
  }

  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
  const shipping = shippingFor(subtotal, settings);

  return {
    ok: true,
    reference: `cr-${crypto.randomUUID().slice(0, 8)}`,
    name: parsed.data.details.name,
    lines,
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
}
