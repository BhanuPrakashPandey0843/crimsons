"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { Cover } from "@/components/art/covers";
import { placeOrder } from "@/lib/shop/actions";
import { useBag } from "@/lib/shop/bag";
import { formatMoney, shippingFor } from "@/lib/shop/money";
import {
  DETAIL_KEYS,
  collectFieldErrors,
  detailsSchema,
  type DetailKey,
  type FieldErrors,
  type OrderDetails,
  type OrderReceipt,
} from "@/lib/shop/order-schema";
import type { BagLine, ShopSettings } from "@/lib/shop/types";
import { Stepper } from "./stepper";
import styles from "./bag-drawer.module.css";

type Step = "bag" | "details" | "done";

const EMPTY_DETAILS: OrderDetails = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  region: "",
  postalCode: "",
};

type Field = {
  key: DetailKey;
  label: string;
  type: string;
  autoComplete: string;
  inputMode?: "email" | "tel" | "text";
  /** Spans both columns of the form. */
  full: boolean;
};

const FIELDS: readonly Field[] = [
  { key: "name", label: "full name", type: "text", autoComplete: "name", full: true },
  { key: "email", label: "email", type: "email", autoComplete: "email", inputMode: "email", full: true },
  { key: "phone", label: "phone", type: "tel", autoComplete: "tel", inputMode: "tel", full: true },
  { key: "address", label: "address", type: "text", autoComplete: "street-address", full: true },
  { key: "city", label: "city", type: "text", autoComplete: "address-level2", full: false },
  { key: "region", label: "state", type: "text", autoComplete: "address-level1", full: false },
  { key: "postalCode", label: "postal code", type: "text", autoComplete: "postal-code", full: false },
];

function trimmed(details: OrderDetails): OrderDetails {
  return Object.fromEntries(
    DETAIL_KEYS.map((key) => [key, details[key].trim()]),
  ) as OrderDetails;
}

/* ---------- Free-shipping thread ---------- */

function ShippingThread({ subtotal, settings }: { subtotal: number; settings: ShopSettings }) {
  const target = settings.freeShippingOver;
  if (target === null || target <= 0) return null;

  const progress = Math.min(1, subtotal / target);
  const remaining = Math.max(0, target - subtotal);

  return (
    <div className={styles.shipThread}>
      <p className={styles.shipText}>
        {remaining > 0
          ? `${formatMoney(remaining, settings)} more and shipping is free`
          : "shipping is free on this order"}
      </p>
      <div className={styles.shipTrack} aria-hidden="true">
        <span className={styles.shipFill} style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  );
}

/* ---------- Totals ---------- */

function Totals({
  subtotal,
  shipping,
  total,
  settings,
}: {
  subtotal: number;
  shipping: number;
  total: number;
  settings: ShopSettings;
}) {
  return (
    <dl className={styles.rows}>
      <div className={styles.row}>
        <dt>subtotal</dt>
        <dd>{formatMoney(subtotal, settings)}</dd>
      </div>
      <div className={styles.row}>
        <dt>shipping</dt>
        <dd>{shipping === 0 ? "free" : formatMoney(shipping, settings)}</dd>
      </div>
      <div className={`${styles.row} ${styles.rowTotal}`}>
        <dt>total</dt>
        <dd>{formatMoney(total, settings)}</dd>
      </div>
    </dl>
  );
}

/* ---------- One line in the bag ---------- */

type LineItemProps = {
  line: BagLine;
  index: number;
  settings: ShopSettings;
  onQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
};

function LineItem({ line, index, settings, onQty, onRemove }: LineItemProps) {
  return (
    <li className={styles.line} style={{ "--i": index } as CSSProperties}>
      <div className={styles.thumb}>
        {line.imageUrl ? (
          <Image src={line.imageUrl} alt="" fill sizes="6rem" className={styles.thumbPhoto} unoptimized />
        ) : (
          <Cover kind={line.kind} drawn className={styles.thumbCover} />
        )}
      </div>

      <div className={styles.info}>
        <p className={styles.lineFormat}>{line.format}</p>
        <h3 className={styles.lineName}>{line.name}</h3>

        <div className={styles.lineRow}>
          <Stepper
            size="compact"
            qty={line.qty}
            max={line.max}
            name={line.name}
            onInc={() => onQty(line.id, line.qty + 1)}
            onDec={() => onQty(line.id, line.qty - 1)}
          />
          <p className={styles.lineTotal}>{formatMoney(line.unitPrice * line.qty, settings)}</p>
        </div>

        <button type="button" className={styles.remove} onClick={() => onRemove(line.id)}>
          remove<span className="sr-only"> {line.name}</span>
        </button>
      </div>
    </li>
  );
}

/* ---------- Step 1: the bag ---------- */

type BagStepProps = {
  lines: readonly BagLine[];
  settings: ShopSettings;
  subtotal: number;
  shipping: number;
  total: number;
  notice: string | null;
  onQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
};

function BagStep({
  lines,
  settings,
  subtotal,
  shipping,
  total,
  notice,
  onQty,
  onRemove,
  onCheckout,
}: BagStepProps) {
  if (lines.length === 0) {
    return (
      <div className={styles.scroll}>
        <div className={styles.empty}>
          <svg className={styles.emptyMark} viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <path d="M28 44 H92 L100 102 H20 Z" pathLength={1} />
            <path d="M46 44 V34 a14 14 0 0 1 28 0 V44" pathLength={1} />
          </svg>
          <p className={styles.emptyText}>nothing in your bag yet.</p>
          <Dialog.Close className={styles.ghost}>keep looking</Dialog.Close>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={styles.scroll}>
        {notice ? (
          <p className={styles.notice} role="status">
            {notice}
          </p>
        ) : null}

        <ul className={styles.list}>
          {lines.map((line, index) => (
            <LineItem
              key={line.id}
              line={line}
              index={index}
              settings={settings}
              onQty={onQty}
              onRemove={onRemove}
            />
          ))}
        </ul>
      </div>

      <footer className={styles.foot}>
        <ShippingThread subtotal={subtotal} settings={settings} />
        <Totals subtotal={subtotal} shipping={shipping} total={total} settings={settings} />
        <button
          type="button"
          className={styles.primary}
          disabled={!settings.ordersOpen}
          onClick={onCheckout}
        >
          <span>{settings.ordersOpen ? "checkout" : "checkout opens soon"}</span>
        </button>
      </footer>
    </>
  );
}

/* ---------- Step 2: delivery details ---------- */

type DetailsStepProps = {
  details: OrderDetails;
  errors: FieldErrors;
  message: string | null;
  pending: boolean;
  total: number;
  settings: ShopSettings;
  onField: (key: DetailKey) => (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
};

function DetailsStep({
  details,
  errors,
  message,
  pending,
  total,
  settings,
  onField,
  onSubmit,
  onBack,
}: DetailsStepProps) {
  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.scroll}>
        <button type="button" className={styles.back} onClick={onBack}>
          back to your bag
        </button>

        <h3 className={styles.stepTitle}>where should it go?</h3>

        <div className={styles.fieldGrid}>
          {FIELDS.map((field) => {
            const id = `checkout-${field.key}`;
            const error = errors[field.key];

            return (
              <div key={field.key} className={`${styles.field} ${field.full ? styles.full : ""}`}>
                <label htmlFor={id} className={styles.label}>
                  {field.label}
                </label>
                <input
                  id={id}
                  name={field.key}
                  type={field.type}
                  inputMode={field.inputMode}
                  autoComplete={field.autoComplete}
                  className={styles.input}
                  value={details[field.key]}
                  onChange={onField(field.key)}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${id}-error` : undefined}
                />
                {error ? (
                  <p id={`${id}-error`} className={styles.error}>
                    {error}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>

        {message ? (
          <p className={styles.formMessage} role="alert">
            {message}
          </p>
        ) : null}
      </div>

      <footer className={styles.foot}>
        <div className={`${styles.row} ${styles.rowTotal}`}>
          <span>total</span>
          <span>{formatMoney(total, settings)}</span>
        </div>
        <button type="submit" className={styles.primary} disabled={pending} aria-busy={pending}>
          <span>{pending ? "placing your order" : "place order"}</span>
        </button>
      </footer>
    </form>
  );
}

/* ---------- Step 3: done ---------- */

function DoneStep({
  receipt,
  settings,
}: {
  receipt: OrderReceipt;
  settings: ShopSettings;
}) {
  const firstName = receipt.name.trim().split(/\s+/)[0] ?? "";

  return (
    <>
      <div className={styles.scroll}>
        <div className={styles.done}>
          <svg className={styles.seal} viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <circle className={styles.sealRing} cx="60" cy="60" r="54" pathLength={1} />
            <path className={styles.sealTick} d="M36 62 L54 80 L86 42" pathLength={1} />
          </svg>

          <h3 className={styles.doneTitle}>thank you{firstName ? `, ${firstName}` : ""}</h3>
          <p className={styles.doneText}>your order is in. keep this reference close.</p>
          <p className={styles.reference}>{receipt.reference}</p>

          <ul className={styles.receipt}>
            {receipt.lines.map((line) => (
              <li key={line.id} className={styles.receiptLine}>
                <span>
                  {line.name}
                  {line.qty > 1 ? ` x ${line.qty}` : ""}
                </span>
                <span>{formatMoney(line.unitPrice * line.qty, settings)}</span>
              </li>
            ))}
          </ul>

          <Totals
            subtotal={receipt.subtotal}
            shipping={receipt.shipping}
            total={receipt.total}
            settings={settings}
          />
        </div>
      </div>

      <footer className={styles.foot}>
        <Dialog.Close className={styles.primary}>
          <span>keep looking</span>
        </Dialog.Close>
      </footer>
    </>
  );
}

/* ---------- The drawer ---------- */

/**
 * The bag, as a drawer that slides in from the right and closes on Escape or a
 * click outside. It has three steps in one place: the bag, delivery details,
 * and a receipt. The nav's bag button opens it, and so does the note that
 * appears after adding a piece.
 *
 * Checkout sends only ids, quantities and details to the `placeOrder` action,
 * which prices everything again on the server. What you typed is kept if you
 * close the drawer part-way, and the bag itself lives in localStorage.
 */
export function BagDrawer() {
  const { open, setOpen, lines, count, subtotal, settings, setQty, remove, clear } = useBag();

  const [step, setStep] = useState<Step>("bag");
  const [details, setDetails] = useState<OrderDetails>(EMPTY_DETAILS);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const shipping = shippingFor(subtotal, settings);
  const total = subtotal + shipping;

  // If the bag empties under the form (say, from another tab), fall back to the bag.
  const view: Step = step === "details" && lines.length === 0 ? "bag" : step;

  const handleOpenChange = (next: boolean) => {
    setOpen(next);

    // After an order, wait for the drawer to slide away, then go back to a fresh bag.
    if (!next && step === "done") {
      window.setTimeout(() => {
        setStep("bag");
        setReceipt(null);
      }, 600);
    }
  };

  const handleField = (key: DetailKey) => (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setDetails((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const parsed = detailsSchema.safeParse(trimmed(details));

    if (!parsed.success) {
      const found = collectFieldErrors(parsed.error.issues, 0);
      setErrors(found);
      setFormMessage(null);

      const first = DETAIL_KEYS.find((key) => found[key]);
      if (first) (form.elements.namedItem(first) as HTMLInputElement | null)?.focus();
      return;
    }

    setErrors({});
    setFormMessage(null);
    setPending(true);

    try {
      const result = await placeOrder({
        lines: lines.map((line) => ({ id: line.id, qty: line.qty })),
        details: parsed.data,
      });

      if (result.ok) {
        setReceipt(result);
        clear();
        setStep("done");
        return;
      }

      if (result.problems) {
        // Stock moved while they were choosing. Bring the bag in line and send them back to it.
        for (const problem of result.problems) setQty(problem.id, problem.available);
        setNotice(result.message);
        setStep("bag");
        return;
      }

      if (result.fieldErrors) setErrors(result.fieldErrors);
      setFormMessage(result.message);
    } catch {
      setFormMessage("something went wrong on our side. please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Dialog.Root open={open} onOpenChange={handleOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className={styles.overlay} />
          <Dialog.Content className={styles.panel}>
            <header className={styles.head}>
              <Dialog.Title className={styles.title}>
                your <em className={styles.em}>bag</em>
              </Dialog.Title>
              <p className={styles.headCount}>
                {count} {count === 1 ? "piece" : "pieces"}
              </p>
              <Dialog.Close className={styles.close}>
                <span className={styles.closeLabel}>close</span>
                <span className={styles.closeMark} aria-hidden="true">
                  <span />
                  <span />
                </span>
              </Dialog.Close>
            </header>

            <Dialog.Description className="sr-only">
              Review the pieces in your bag, then check out.
            </Dialog.Description>

            {view === "bag" ? (
              <BagStep
                lines={lines}
                settings={settings}
                subtotal={subtotal}
                shipping={shipping}
                total={total}
                notice={notice}
                onQty={setQty}
                onRemove={remove}
                onCheckout={() => {
                  setNotice(null);
                  setStep("details");
                }}
              />
            ) : null}

            {view === "details" ? (
              <DetailsStep
                details={details}
                errors={errors}
                message={formMessage}
                pending={pending}
                total={total}
                settings={settings}
                onField={handleField}
                onSubmit={handleSubmit}
                onBack={() => setStep("bag")}
              />
            ) : null}

            {view === "done" && receipt ? <DoneStep receipt={receipt} settings={settings} /> : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <BagToast />
    </>
  );
}

/* ---------- The "added" note ---------- */

/**
 * A small crimson note that rises from the bottom edge after a piece is added,
 * with a shortcut to the bag. It clears itself after a few seconds. The
 * wrapper stays mounted so screen readers announce each new note.
 */
function BagToast() {
  const { toast, dismissToast, open, setOpen } = useBag();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(dismissToast, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  return (
    <div className={styles.toastRegion} role="status" aria-live="polite">
      {toast && !open ? (
        <div key={toast.key} className={styles.toast}>
          <p className={styles.toastText}>{toast.name} is in your bag</p>
          <button type="button" className={styles.toastButton} onClick={() => setOpen(true)}>
            view bag
          </button>
        </div>
      ) : null}
    </div>
  );
}
