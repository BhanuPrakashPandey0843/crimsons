import type { BagLine } from "./types";

export type CheckoutResult =
  | { ok: true; url: string }
  | { ok: false; reason: "not_configured" | "failed" };

/**
 * Hands the bag to the server and returns where to send the buyer to pay.
 * Only ids and quantities are sent: the server must look each piece up in the
 * catalogue and work out the real prices, stock and shipping itself.
 */
export async function startCheckout(lines: readonly BagLine[]): Promise<CheckoutResult> {
  try {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines: lines.map((line) => ({ id: line.id, qty: line.qty })) }),
    });

    if (response.status === 501) return { ok: false, reason: "not_configured" };
    if (!response.ok) return { ok: false, reason: "failed" };

    const data: unknown = await response.json();
    const url =
      typeof data === "object" && data !== null && "url" in data
        ? (data as { url: unknown }).url
        : null;

    return typeof url === "string" ? { ok: true, url } : { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
