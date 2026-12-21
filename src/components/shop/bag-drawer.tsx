"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { Cover } from "@/components/art/covers";
import {
  removeItem,
  setBagOpen,
  setQuantity,
  closeBag,
  useBag,
} from "@/lib/shop/bag-store";
import { startCheckout } from "@/lib/shop/checkout";
import { formatMoney } from "@/lib/shop/money";
import type { BagLine, ShopSettings } from "@/lib/shop/types";
import styles from "./bag-drawer.module.css";

type Status = "idle" | "working" | "not_configured" | "failed";

function Thumb({ line }: { line: BagLine }) {
  return (
    <div className={styles.thumb} aria-hidden="true">
      {line.imageUrl ? (
        <Image src={line.imageUrl} alt="" fill sizes="84px" unoptimized className={styles.photo} />
      ) : (
        <Cover kind={line.kind} drawn className={styles.cover} />
      )}
    </div>
  );
}

function EmptyBag() {
  return (
    <div className={styles.empty}>
      <svg className={styles.emptyArt} viewBox="0 0 160 140" fill="none" aria-hidden="true">
        <path className={styles.emptyThread} d="M0 20 Q80 64 160 20" pathLength={1} />
        <rect className={styles.emptyPeg} x="76" y="34" width="8" height="22" rx="2" />
        <path
          className={styles.emptyTag}
          d="M48 62 H112 V118 H48 Z"
          strokeDasharray="4 5"
        />
      </svg>
      <p className={styles.emptyTitle}>your bag is empty.</p>
      <p className={styles.emptyText}>
        whatever you pick up from the counter will hang here until you are ready.
      </p>
    </div>
  );
}

type BagDrawerProps = {
  settings: ShopSettings;
};

/**
 * The bag, as a panel that slides in from the right. It reads the shared bag
 * store, so the nav, the cards and this panel are always in step. Quantities
 * are capped by stock, and the free-shipping thread fills as the subtotal
 * grows. Checkout asks the server to take over; until a payment provider is
 * connected it says so plainly, and the bag stays saved.
 */
export function BagDrawer({ settings }: BagDrawerProps) {
  const { lines, open, count, subtotal } = useBag();
  const [status, setStatus] = useState<Status>("idle");

  const money = (amount: number) => formatMoney(amount, settings.currency, settings.locale);
  const threshold = settings.freeShippingOver;
  const remaining = threshold === null ? 0 : Math.max(0, threshold - subtotal);
  const progress = threshold === null || threshold <= 0 ? 0 : Math.min(1, subtotal / threshold);

  function handleOpenChange(next: boolean) {
    if (!next) setStatus("idle");
    setBagOpen(next);
  }

  async function handleCheckout() {
    if (lines.length === 0 || status === "working") return;
    setStatus("working");
    const result = await startCheckout(lines);
    if (result.ok) {
      window.location.assign(result.url);
      return;
    }
    setStatus(result.reason);
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={styles.panel}>
          <header className={styles.head}>
            <div>
              <Dialog.Title className={styles.title}>your bag</Dialog.Title>
              <p className={styles.count} aria-live="polite">
                {count === 0 ? "nothing yet" : `${count} ${count === 1 ? "piece" : "pieces"}`}
              </p>
            </div>
            <Dialog.Close className={styles.close}>close</Dialog.Close>
          </header>

          <Dialog.Description className={styles.srOnly}>
            The pieces you have picked up, with quantities and a subtotal.
          </Dialog.Description>

          {lines.length > 0 && threshold !== null ? (
            <div className={styles.ship}>
              <p className={styles.shipText}>
                {remaining > 0
                  ? `${money(remaining)} more and shipping is on us`
                  : "shipping is on us"}
              </p>
              <div className={styles.shipTrack} aria-hidden="true">
                <span className={styles.shipFill} style={{ transform: `scaleX(${progress})` }} />
              </div>
            </div>
          ) : null}

          <div className={styles.body}>
            {lines.length === 0 ? (
              <EmptyBag />
            ) : (
              <ul className={styles.list}>
                {lines.map((line, index) => (
                  <li
                    key={line.id}
                    className={styles.line}
                    style={{ "--i": index } as CSSProperties}
                  >
                    <Thumb line={line} />

                    <div className={styles.info}>
                      <p className={styles.format}>{line.format}</p>
                      <h3 className={styles.name}>{line.name}</h3>
                    </div>

                    <div className={styles.controls}>
                      <div className={styles.stepper} role="group" aria-label={`Quantity of ${line.name}`}>
                        <button
                          type="button"
                          className={styles.step}
                          onClick={() => setQuantity(line.id, line.qty - 1)}
                          disabled={line.qty <= 1}
                          aria-label={`One fewer ${line.name}`}
                        >
                          <svg viewBox="0 0 16 16" aria-hidden="true">
                            <path d="M3 8 H13" />
                          </svg>
                        </button>
                        <span className={styles.qty} aria-live="polite">
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          className={styles.step}
                          onClick={() => setQuantity(line.id, line.qty + 1)}
                          disabled={line.qty >= line.max}
                          aria-label={
                            line.qty >= line.max
                              ? `That is all the ${line.name} we can send`
                              : `One more ${line.name}`
                          }
                        >
                          <svg viewBox="0 0 16 16" aria-hidden="true">
                            <path d="M8 3 V13 M3 8 H13" />
                          </svg>
                        </button>
                      </div>

                      <button
                        type="button"
                        className={styles.remove}
                        onClick={() => removeItem(line.id)}
                        aria-label={`Remove ${line.name} from your bag`}
                      >
                        remove
                      </button>
                    </div>

                    <p className={styles.linePrice}>{money(line.unitPrice * line.qty)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <footer className={styles.foot}>
            {lines.length > 0 ? (
              <>
                <div className={styles.subtotal}>
                  <span className={styles.subtotalLabel}>subtotal</span>
                  <span className={styles.subtotalValue}>{money(subtotal)}</span>
                </div>
                <p className={styles.note}>shipping and taxes are worked out at checkout.</p>

                <button
                  type="button"
                  className={styles.checkout}
                  onClick={handleCheckout}
                  disabled={status === "working"}
                >
                  {status === "working" ? "opening checkout" : "checkout"}
                </button>

                <p className={styles.status} role="status" aria-live="polite">
                  {status === "not_configured"
                    ? "checkout isn't switched on yet. your bag is saved, so nothing is lost."
                    : status === "failed"
                      ? "we couldn't reach checkout just now. your bag is saved, so try again in a moment."
                      : ""}
                </p>

                <button type="button" className={styles.keep} onClick={closeBag}>
                  keep browsing
                </button>
              </>
            ) : (
              <a className={styles.checkout} href="#shop" onClick={closeBag}>
                browse the counter
              </a>
            )}
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
