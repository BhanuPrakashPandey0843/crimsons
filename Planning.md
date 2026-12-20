# CRIMSON by Lavanya: Build Plan

**Phase 1: Landing page and admin panel.** Draft for review.

---

## 1. Goals

- Build the front end first: a visually heavy, distinctive storefront and a complete admin interface, running on realistic mock data.
- Add the backend, payments and real data only after the design is approved.
- Every screen uses typed data shapes that the backend will later fill, so the interfaces will not change when the database arrives.
- Peak aesthetic throughout. Nothing should look like a template.

## 2. Assumptions

Please correct any of these:

- "Peek aesthetics" is read as **peak aesthetics**.
- "Booking of products" means **customer orders**, with an optional reservations mode (see D3).
- The admin is used by a small team (1 to 5 people), mainly on desktop and tablet.
- The storefront is mobile first.
- One currency and one market to start (see D5).

---

## 3. Brand system: two colours

| Role | Name | Hex | Used for |
|---|---|---|---|
| Major | Premium White | `#F5F3F4` | Storefront ground (about 70% of any screen), text on crimson |
| Accent | Crimson | `#97072B` | Hero and footer grounds, text on white, The Thread, focus rings (about 30%) |

**Rules**

- Only these two colours. No greys, no black, no third accent.
- Tints are opacity of these two only: crimson at 12 to 16% for hairlines, white at 14 to 18% on crimson for dividers.
- Status (success, warning, error) is conveyed through words, icons and position, never through hue.
- Both pairings measure about 8.3:1 contrast, which clears WCAG AAA for body text.

**Imagery**

Product and lookbook photography defaults to a crimson monochrome treatment on white. Colour returns on hover in listings and always on the product page, so customers see true colour before they buy.

**Typography**

- **Bodoni Moda Regular (400):** display type, headlines, storefront body copy and the wordmark.
- **Poppins SemiBold Italic (600):** bylines, captions and small accents only.
- **Admin interface text:** see D2.
- **Scale:** fluid, clamp-based. Display up to 11rem. H1 around 7vw. H2 around 4.5vw. H3 1.75rem. Body 1.0625rem at 1.6 line height (serif body gets more leading than sans). Caption 0.8125rem. Keep line length between 60 and 72 characters.
- **Not allowed:** all-caps labels, tracked-out eyebrow labels, arrows inside button text, middle-dot separators.

**Motion principles**

- One signature motion (The Thread) carries the identity. Everything else supports it.
- Animate only `transform` and `opacity`, plus blur on reveals. Layout animation is limited to the admin.
- Every animation has a reduced-motion version.
- Motion either responds to a user action or reveals hierarchy. No decorative motion on every card.

## 4. Signature motif: The Thread

A 1px crimson stitch line that:

- Starts from the splash lockup and drops into the hero.
- Runs down the landing page along the left margin, drawn by scroll progress.
- Crosses section boundaries and ends at the invitation form.
- In the admin, it is the unsealing animation after login and the progress indicator for long jobs.

**Why:** the brand is stitched goods, its name is a colour, and the thread gives the page one memorable through-line without adding decoration.

**Implementation:** one SVG path. Stroke draw is driven by CSS scroll-driven animations (`animation-timeline: scroll()`), with a Motion-based fallback for browsers that lack support.

---

## 5. Landing page

### 5.1 Section order

| # | Section | Content | Interaction | Mobile |
|---|---|---|---|---|
| 1 | Splash | Existing sequence, built | Dissolves into the hero | Same, shorter |
| 2 | Hero | Masthead plus campaign headline | Line-mask rise (built) | Headline stacks |
| 3 | Statement | One Bodoni sentence of about 40 words | Words move from 30% to 100% white as they scroll into focus | Same |
| 4 | Edition | 3 to 6 products in an asymmetric editorial grid | Duotone to colour on hover; slow 1.02 image scale | Two columns |
| 5 | Lookbook | 5 to 8 full-bleed images | Pinned horizontal scroll on desktop | Vertical stack |
| 6 | Atelier | Three short paragraphs on how pieces are made | The Thread draws alongside the text | Same |
| 7 | Founder | Lavanya's note and portrait | Portrait starts duotone and resolves | Same |
| 8 | Invitation | Email field and one button | Underline input, no boxed form | Full width |
| 9 | Colophon | Wordmark, © 2026, placeholder links | None | Stacked |

**Interaction catalogue (the only ones allowed)**

- Line-mask reveals.
- Scroll-linked statement.
- Pinned lookbook.
- The Thread draw.
- Duotone-to-colour return on hover.

**Explicitly out**

- Custom cursors.
- Parallax on every image.
- Marquee tickers.
- Glassmorphism.
- Gradient washes.
- Card hover lifts.

### 5.2 What "heavy" means here

- Four full-viewport moments: hero, statement, lookbook, invitation.
- Scroll-linked motion across the whole page.
- Editorial image sizes: full-bleed, up to 2400px AVIF.
- Display-scale typography throughout.

Heavy does not mean slow. The budgets in section 5.4 apply.

### 5.3 Content needed before the page is final

- Six product images, plus names and descriptions.
- Five to eight lookbook images.
- Founder portrait and note.
- Three paragraphs for Atelier.
- Campaign headline.
- Contact, shipping and privacy wording.

Until then, the page uses placeholder text that is clearly marked.

### 5.4 Performance budgets

| Metric | Target | Test condition |
|---|---|---|
| LCP | 2.5s or less | Mobile, throttled Slow 4G |
| CLS | 0.02 or less | All breakpoints |
| INP | 200ms or less | Mobile |
| Initial JS | 150 KB gzipped or less | Landing page |
| Lighthouse | Performance 90+, Accessibility, Best Practices and SEO 100 | Mobile |

**How we get there**

- Motion loads through `LazyMotion`, so only the features in use are included.
- Scroll-heavy pieces are dynamically imported below the fold.
- Two font families, Latin subset only. Each font is preloaded only where it is used.
- `next/image` with AVIF and WebP and width-specific srcset. The hero image is marked priority.

### 5.5 Responsive and browser matrix

- Viewports: 360×780, 390×844, 768×1024, 1024×768, 1440×900, 1920×1080, 2560×1440.
- Browsers: Chrome, Safari on iOS, Chrome on Android, Firefox.
- Reduced motion checked on every animated section.

### 5.6 SEO

- Metadata per page, plus Open Graph images set in Bodoni on crimson.
- JSON-LD Organization schema.
- Sitemap and robots.
- Canonical URLs.

### 5.7 Accessibility (WCAG 2.2 AA)

- Skip link.
- Keyboard path through every interactive element.
- Visible focus: 2px crimson outline with 3px offset on white, 2px white outline on crimson.
- Alt text on all product and lookbook imagery.
- Reduced-motion fallbacks for every animation.
- No content that exists only inside an animation.
- Correct heading order.

---

## 6. Admin panel

### 6.1 Access: "The Seal"

The admin is **not linked from anywhere** on the site. Its route is set by D4. Sign-in has four stages.

1. **Arrival.** A full crimson page with nine small white stitch points arranged in a 3×3 grid.
2. **Stitch.** The admin joins the points in a remembered order. The thread draws as they go. This is a presence check, not the security boundary. A wrong sequence resets the thread without any hint of what went wrong.
3. **Passkey.** The browser asks for Face ID, Touch ID or a security key. The server verifies the challenge.
4. **Unseal.** The thread cuts through the centre, the page parts, and the dashboard appears.

**Login options (decision D1)**

| Option | How it works | Security | Distinctiveness | Recommendation |
|---|---|---|---|---|
| A. Passkey only | Biometric or security key | Strong | Plain | Fallback, selectable in settings |
| B. Stitch then passkey | Pattern, then passkey | Strong: the passkey is the credential, the pattern is a presence check | Distinctive | **Recommended** |
| C. Stitch then password | Pattern, then password | Weaker: passwords get reused | Distinctive | Not recommended |
| D. Magic link | Link sent to an inbox | Depends on the security of that inbox | Familiar | Backup only |

**Security controls for option B**

- WebAuthn passkeys through `@simplewebauthn`. No passwords are stored.
- Login attempts rate-limited per IP and per account using the Upstash rate limiter that is already installed.
- Account locks after 10 failed attempts. All owners receive an email alert.
- Sessions are httpOnly, Secure, SameSite=Strict cookies, with an 8-hour absolute limit and a 60-minute idle timeout.
- Destructive actions (refunds, price changes, deleting products, changing the team) require a fresh passkey check.
- Every login, failure and privileged action writes to an audit log: who, when, from where, and what.
- Two recovery codes are generated during setup and printed from the Print room. Each code works once and is stored offline.
- Two passkeys per owner minimum, so one lost device does not lock the account.
- Admin pages send `noindex` and are kept out of the storefront bundle.
- Sentry error reports strip personal data.

**Note:** hiding the route is not security. Every control above exists so the route can be public without being dangerous.

### 6.2 Navigation

A crimson rail on the left, with white labels. White main ground.

Items: **Overview, Bookings, Print room, Products, Analytics, Content, Team.**

Keyboard shortcuts: `g` then `o` for Overview, `g` then `b` for Bookings, `/` to search, `?` to show all shortcuts.

### 6.3 Screens

**Overview**

- Four figures: bookings today, revenue for the last 7 days, average booking value, conversion rate.
- One 30-day trend line.
- "Needs attention" list: unpaid for more than 24 hours, awaiting print, low stock.
- Latest bookings.

**Bookings**

- Table with status tabs: New, Confirmed, In the atelier, Packed, Dispatched, Delivered, Cancelled.
- Filters: date range, product, payment state.
- Multi-select, then print, change status or export CSV.
- Detail side panel: items, customer, address, payment, timeline, internal notes.
- Refunds are added in a later phase and require a fresh passkey check.

**Print room**

- Document types:
  - **Order slip:** internal production sheet.
  - **Packing slip.**
  - **Dispatch label.**
  - **Invoice:** tax fields added later.
- Queue by status and date. Batch print.
- Preview at exact physical sizes: A5 for slips, 100×150mm for labels.
- Each print records who printed it, when, and marks the document as printed.
- Built first as a print-styled HTML route. PDF archiving comes later.

**Products**

- List with Draft, Published and Archived states.
- Variants with stock per size.
- Media manager: drag to reorder, crop to 4:5 for listings.
- Toggle to preview the duotone treatment.

**Analytics**

- Range picker.
- Revenue and bookings trend.
- Funnel: visits, product views, bag, checkout, paid.
- Top products and sell-through per edition.
- Share of returning customers.
- Traffic sources from Vercel Analytics.
- Charts drawn in SVG, staying within the two colours: crimson solid for the primary series, crimson dashed for the secondary series.

**Content**

- Editable landing page blocks: headline, statement, edition selection, lookbook images. Added after the landing page is approved.

**Team**

- Roles: **Owner** (everything), **Manager** (products, bookings, analytics, content), **Packer** (bookings status and printing), **Viewer** (read-only analytics).

### 6.4 Data model (planned)

| Entity | Key fields |
|---|---|
| Product | id, name, slug, description, status, edition, base price |
| Variant | product id, size, SKU, stock, price override |
| Media | product id, url, alt text, order, crop, role (listing, PDP, lookbook) |
| Booking (order) | id, number, status, customer id, items, totals, created at, printed flags |
| BookingItem | booking id, variant id, quantity, unit price at purchase |
| Payment | booking id, provider, reference, amount, state |
| Customer | id, name, email, phone, default address |
| Address | customer id, lines, city, region, postal code, country |
| AdminUser | id, name, role, email |
| Passkey | admin id, credential id, public key, counter, created at |
| Session | id, admin id, expiry, device |
| AuditEvent | actor, action, target, ip, device, timestamp |
| AnalyticsEvent | name, session id, product id, timestamp (first-party funnel) |
| PrintJob | document type, booking ids, printed by, printed at |
| ContentBlock | key, locale, value, status, updated at |

**Booking status flow**

`pending_payment → confirmed → in_atelier → packed → dispatched → delivered`

Side branches: `cancelled`, `refunded` (re-authentication required).

### 6.5 Mock-first approach

- Typed fixtures live in `src/lib/mock/`.
- A repository interface (for example `getBookings(filters)`, `getProducts()`, `getMetrics(range)`) is the only thing the UI calls.
- In Phase 2, the mock implementation is replaced with the database implementation. The UI does not change.

---

## 7. Technical decisions

| Need | Choice | Status | Note |
|---|---|---|---|
| Framework | Next.js 16 App Router | Installed | Keep |
| Styling | Tailwind 4 plus CSS modules for signature effects | Installed | Keep |
| Motion | `motion/react` with `LazyMotion`, plus CSS scroll-driven animation | Installed | See below |
| UI primitives | shadcn and Radix, re-themed to the two colours | Installed | `components.json` uses a taupe base, so re-theme before building admin components |
| Forms | react-hook-form with zod | Installed | Keep |
| Images | `next/image` with sharp | Installed | Storage choice in Phase 2 |
| Rate limiting | Upstash | Installed | Used for login throttling |
| Traffic analytics | Vercel Analytics and Speed Insights | Installed | Traffic only, not sales |
| Errors | Sentry | Installed | Strip personal data |
| Database | Postgres with Drizzle | Proposed | Phase 2 |
| Passkeys | `@simplewebauthn/server` and `/browser` | Proposed | Phase 2 |
| Email | Resend | Proposed | Phase 2 |
| Payments | Razorpay or Stripe | Proposed | Phase 3, see D5 |
| PDF | Print-styled HTML first, PDF renderer later | Proposed | Phase 4 |

**Items to act on now**

- **Remove `framer-motion`.** Both `framer-motion` and `motion` are installed. They are the same library under two names, so the bundle carries it twice. Use `motion` only.
- **Route groups.** Separate `(storefront)` and `(admin)` route groups with their own layouts, so admin code never reaches the storefront bundle.
- **Rendering.** `cacheComponents` is enabled in `next.config.ts`. The storefront stays static. Admin data pages are dynamic by design.

---

## 8. Phases and milestones

| Phase | Output | Exit criteria | Size |
|---|---|---|---|
| **P0. Plan approval** | This document, with D1 to D8 decided | Decisions recorded | S |
| **P1. Foundation** | Two-colour tokens, font setup, shadcn re-theme, motion setup, route groups, mock data layer | Type-check and lint clean. Tokens render correctly | M |
| **P2. Landing page** | Sections 5.1 to 5.7 | Responsive at all seven viewports. Lighthouse targets met. Reduced motion verified. Owner review passed | L |
| **P3. Admin with mock data** | Seal sign-in UI (mocked), Overview, Bookings, Print room preview, Products, Analytics, Team | Every screen reachable by keyboard. A5 slip and label print correctly from preview | L |
| **P4. Review checkpoint** | Screenshots and a short walkthrough for you | Your approval before any backend work | S |
| **P5. Backend and auth** | Database, passkeys, sessions, rate limiting, audit log, bookings API | Login works with a real passkey. Audit log entries created. Attacks rate-limited | L |
| **P6. Commerce** | Catalogue, product page, bag, checkout, payments, emails | Test purchase completes end to end | L |
| **P7. Admin live** | Real bookings, analytics events, print PDFs, CSV export | Admin figures match test orders | M |
| **P8. Hardening and launch** | Security review, load test, legal pages, domain | Launch checklist complete | M |

---

## 9. Decisions needed

| # | Question | Recommendation |
|---|---|---|
| D1 | Admin login | Option B: stitch, then passkey |
| D2 | Admin typography | Bodoni for headings, Poppins 400 and 500 for tables and figures. Poppins is loaded only in the admin, so the storefront stays on the two brand faces |
| D3 | Does "booking" mean orders only, or also reservations with a deposit? | Orders first. Reservations after Phase 6 |
| D4 | Admin route | `/atelier`, not linked anywhere |
| D5 | Currency, markets and payment provider | Confirm the currency and first market. Razorpay for cards and UPI, or Stripe |
| D6 | Signature motif | Approve The Thread |
| D7 | Content | Confirm who supplies product images, the lookbook, the founder portrait and copy |
| D8 | Remove the duplicate `framer-motion` package | Yes |

---

## 10. Risks

| Risk | Mitigation |
|---|---|
| Heavy motion slows the site | Budgets in 5.4. `LazyMotion`. CSS scroll-driven animation. Reduced-motion versions |
| The unusual login frustrates admins | Option A is available in settings. Recovery codes are printed at setup |
| A lost passkey locks out the team | Two passkeys per owner. Recovery codes. A second owner can revoke a device |
| Duotone images hide product colour | True colour on hover in listings, and always on the product page |
| Scope creep before design sign-off | Phase gates. Backend starts only after P4 |
| Mock data drifts from the real schema | The repository interface is the single contract, and the schema in section 6.4 is the reference |

**Licensing:** Bodoni Moda and Poppins are both open-licence Google Fonts, so no font licence is needed for commercial use.

---

## 11. Not in Phase 1

- Payments.
- Real database.
- Shipping and tax calculations.
- Returns.
- Transactional email.
- Multi-currency.
- Reviews.
- Search.
- Customer accounts.
- Real photography.

## 12. Next step

1. Decide D1 to D8. Recommendations are marked above.
2. Send content when available (D7). Placeholder copy is fine until then.
3. Phase 1 starts once decisions are recorded in this document.
