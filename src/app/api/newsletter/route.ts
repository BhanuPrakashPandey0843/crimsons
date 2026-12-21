/**
 * POST /api/newsletter
 *
 * Body: { email: string, company?: string }. `company` is a honeypot field:
 * real visitors never fill it in, so a filled one is answered with a quiet
 * success and nothing is stored.
 *
 * No mailing-list provider is connected yet, so in production this answers 501
 * and the form says so plainly rather than pretending an address was saved.
 *
 * DEVELOPMENT ONLY: under `next dev` it answers success without storing
 * anything, so the sealed-envelope animation can be seen working. That
 * shortcut never runs in a production build.
 *
 * When a provider is chosen, replace the final 501 with a call that adds the
 * (already validated) address to the list, ideally with double opt-in.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const fields = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};

  // Honeypot: look successful, store nothing.
  if (typeof fields.company === "string" && fields.company.trim() !== "") {
    return Response.json({ ok: true });
  }

  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  if (email.length === 0 || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  if (process.env.NODE_ENV === "development") {
    return Response.json({ ok: true, preview: true });
  }

  return Response.json({ error: "newsletter_not_configured" }, { status: 501 });
}
