"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { m, useReducedMotion } from "motion/react";
import { Cover } from "@/components/art/covers";
import { addItem, openBag } from "@/lib/shop/bag-store";
import { formatMoney } from "@/lib/shop/money";
import type { ShopProduct, ShopSettings } from "@/lib/shop/types";
import styles from "./shop.module.css";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** How long the button shows its confirmation, and how long before the bag opens. */
const CONFIRM_MS = 2200;
const OPEN_BAG_MS = 520;

type Availability = "ready" | "low" | "sold" | "soon";
type Feedback = "idle" | "added" | "limit";

function availabilityOf(product: ShopProduct): Availability {
  if (product.comingSoon) return "soon";
  if (product.stock < 1) return "sold";
  if (product.stock <= 5) return "low";
  return "ready";
}

type ShopCardProps = {
  product: ShopProduct;
  index: number;
  settings: Pick<ShopSettings, "currency" | "locale" | "maxPerLine">;
};

/**
 * One piece on the counter, set out as a specimen plate: a paper tag on a
 * loop of thread, with a folded corner, measuring ticks down both edges and
 * the object floating above a dashed floor. It rises out of a blur on scroll
 * and its cover draws itself. On hover the plate inverts and the object lifts,
 * and a strip rises from the bottom to add the piece to the bag.
 */
export function ShopCard({ product, index, settings }: ShopCardProps) {
  const reduce = useReducedMotion();
  const [drawn, setDrawn] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
      if (openTimer.current) clearTimeout(openTimer.current);
    },
    [],
  );

  const availability = availabilityOf(product);
  const canBuy = availability === "ready" || availability === "low";
  const money = (amount: number) => formatMoney(amount, settings.currency, settings.locale);
  const number = String(product.position + 1).padStart(2, "0");

  function handleAdd() {
    const result = addItem(product, settings);
    if (result === "unavailable") return;

    if (resetTimer.current) clearTimeout(resetTimer.current);
    setFeedback(result === "limit" ? "limit" : "added");
    resetTimer.current = setTimeout(() => setFeedback("idle"), CONFIRM_MS);

    if (result === "added") {
      if (openTimer.current) clearTimeout(openTimer.current);
      openTimer.current = setTimeout(openBag, OPEN_BAG_MS);
    }
  }

  const label =
    availability === "soon"
      ? "coming soon"
      : availability === "sold"
        ? "sold out"
        : feedback === "added"
          ? "in your bag"
          : feedback === "limit"
            ? "that's all we have"
            : "add to bag";

  const announcement =
    feedback === "added"
      ? `${product.name} added to your bag.`
      : feedback === "limit"
        ? `Your bag already holds every ${product.name} we can send.`
        : "";

  return (
    <m.article
      className={styles.card}
      data-availability={availability}
      initial={reduce ? false : { opacity: 0, y: 56, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      onViewportEnter={() => setDrawn(true)}
      transition={{ duration: 1.1, delay: (index % 4) * 0.09, ease: EASE }}
    >
      {/* The loop of thread the plate hangs from. */}
      <svg className={styles.loop} viewBox="0 0 40 28" aria-hidden="true" data-drawn={drawn}>
        <path d="M20 27 C6 27 6 3 20 3 C34 3 34 27 20 27" pathLength={1} />
      </svg>

      <div className={styles.plate}>
        <span className={styles.hole} aria-hidden="true" />
        <span className={styles.ruler} data-side="left" aria-hidden="true" />
        <span className={styles.ruler} data-side="right" aria-hidden="true" />

        {product.tag ? <span className={styles.tag}>{product.tag}</span> : null}
        <span className={styles.number} aria-hidden="true">
          no. {number}
        </span>

        <div className={styles.stage}>
          <div className={styles.object}>
            {product.imageUrl ? (
              <Image
                className={styles.photo}
                src={product.imageUrl}
                alt={product.name}
                fill
                sizes="(min-width: 64rem) 20vw, (min-width: 32rem) 40vw, 80vw"
                unoptimized
              />
            ) : (
              <Cover kind={product.kind} drawn={drawn || Boolean(reduce)} />
            )}
          </div>
          <span className={styles.floor} aria-hidden="true" />
        </div>

        <div className={styles.quick}>
          <button
            type="button"
            className={styles.add}
            data-feedback={feedback}
            disabled={!canBuy}
            onClick={handleAdd}
            aria-label={canBuy ? `Add ${product.name} to bag` : `${product.name}, ${label}`}
          >
            <span className={styles.addLabel}>{label}</span>
            {canBuy ? (
              feedback === "added" ? (
                <svg className={styles.mark} viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8.5 L6.5 12 L13 4.5" pathLength={1} />
                </svg>
              ) : feedback === "idle" ? (
                <svg className={styles.mark} data-still viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8 3 V13 M3 8 H13" pathLength={1} />
                </svg>
              ) : null
            ) : null}
          </button>
        </div>
      </div>

      <div className={styles.meta}>
        <p className={styles.format}>{product.format}</p>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.note}>{product.note}</p>

        <div className={styles.row}>
          <p className={styles.price}>
            <span>{money(product.price)}</span>
            {product.compareAt && product.compareAt > product.price ? (
              <s className={styles.was}>
                <span className={styles.srOnly}>was </span>
                {money(product.compareAt)}
              </s>
            ) : null}
          </p>

          {availability === "low" ? (
            <p className={styles.stock}>
              <span className={styles.dots} aria-hidden="true">
                {Array.from({ length: product.stock }, (_, dot) => (
                  <span key={dot} />
                ))}
              </span>
              only {product.stock} left
            </p>
          ) : availability === "sold" ? (
            <p className={styles.stock}>sold out</p>
          ) : availability === "soon" ? (
            <p className={styles.stock}>coming soon</p>
          ) : null}
        </div>
      </div>

      <span className={styles.srOnly} role="status" aria-live="polite">
        {announcement}
      </span>
    </m.article>
  );
}
