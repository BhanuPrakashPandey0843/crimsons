/**
 * POST /api/checkout
 *
 * Not connected yet, on purpose: no payment provider has been chosen, and
 * pretending to take an order would be worse than saying so. The bag calls this
 * route and shows a plain message when it answers 501.
 *
 * When a provider is chosen, this handler should:
 *   1. read { lines: [{ id, qty }] } from the body and validate it;
 *   2. look every id up in the catalogue (getCatalog) and reject anything
 *      unpublished, coming soon, or out of stock;
 *   3. work out prices, shipping and tax itself, ignoring any client price;
 *   4. create the provider's checkout session and answer { url }.
 */
export async function POST() {
  return Response.json({ error: "checkout_not_configured" }, { status: 501 });
}
