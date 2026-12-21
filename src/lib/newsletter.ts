export type SubscribeResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "not_configured" | "failed" };

/** A deliberately plain check. The server is the real judge of an address. */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Posts an address to the newsletter route. `company` is a honeypot: a hidden
 * field that people never fill in and simple bots do.
 */
export async function subscribe(email: string, company = ""): Promise<SubscribeResult> {
  try {
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, company }),
    });

    if (response.status === 400) return { ok: false, reason: "invalid" };
    if (response.status === 501) return { ok: false, reason: "not_configured" };
    if (!response.ok) return { ok: false, reason: "failed" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
