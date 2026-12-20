"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { Cover } from "@/components/art/covers";
import { useBag, useBagQty } from "@/lib/shop/bag";
import { formatMoney } from "@/lib/shop/money";
import type { ShopProduct } from "@/lib/shop/types";
import { Stepper } from "./stepper";
import styles from "./shop.module.css";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** At or below this many units the card says how many are left. */
const LOW_STOCK = 8;

type CardState = "live" | "low" | "soldout" | "soon";

function stateOf(product: ShopProduct): CardState {
  if (product.comingSoon) return "soon";
  if (product.stock <= 0) return "soldout";
  if (product.stock <= LOW_STOCK) return "low";
  return "live";
}

type ShopCardProps = {
  product: ShopProduct;
  /** Place in the visible row, which sets how late the card rises behind its neighbours. */
  index: number;
  /** Its number in the whole catalogue, so "no. 03" stays put when the filter changes. */
  number: number;
};

/**
 * One piece on the counter. It rises out of a blur like every card on the
 * page, and its cover draws itself as it lands. Hovering fills the tile
 * crimson and flips the drawing, the same inversion as the shelf. What is
 * new is the swing tag: the price hangs from the top of the tile on a thread,
 * swings once as the card arrives, and wobbles when you point at it.
 *
 * The buy control is one place with two faces. "add to bag" turns into a
 * quantity stepper once the piece is in the bag, so there is never a second
 * control to hunt for, and focus follows the swap.
 */
export function ShopCard({ product, index, number }: ShopCardProps) {
  const reduce = useReducedMotion();
  const { settings, add, setQty } = useBag();
  const qty = useBagQty(product.id);
  const [drawn, setDrawn] = useState(false);
  const titleId = useId();

  // Set when a click swaps one control for the other, so focus can follow it.
  const focusStepper = useRef(false);
  const focusAdd = useRef(false);

  const state = stateOf(product);
  const canBuy = state === "live" || state === "low";
  const max = Math.min(product.stock, settings.maxPerLine);
  const atMax = qty > 0 && qty >= max;
  const price = formatMoney(product.price, settings);
  const was = product.compareAt ? formatMoney(product.compareAt, settings) : null;

  let stockNote: string | null = null;
  if (atMax) {
    stockNote = max === product.stock ? "that's every one we have" : `${max} an order at most`;
  } else if (state === "low") {
    stockNote = `only ${product.stock} left`;
  }

  const handleAdd = () => {
    focusStepper.current = true;
    add(product);
  };

  const handleInc = () => setQty(product.id, qty + 1);

  const handleDec = () => {
    if (qty <= 1) focusAdd.current = true;
    setQty(product.id, qty - 1);
  };

  const label = state === "soldout" ? "sold out" : state === "soon" ? "coming soon" : "add to bag";

  return (
    <m.article
      className={styles.card}
      data-state={state}
      data-drawn={drawn || Boolean(reduce)}
      aria-labelledby={titleId}
      style={{ "--i": index } as CSSProperties}
      initial={reduce ? false : { opacity: 0, y: 64, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      onViewportEnter={() => setDrawn(true)}
      transition={{ duration: 1.2, delay: (index % 3) * 0.12, ease: EASE }}
    >
      <div className={styles.plate}>
        {product.imageUrl ? (
          <>
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(min-width: 64rem) 30vw, (min-width: 36rem) 45vw, 92vw"
              className={styles.photo}
              unoptimized
            />
            <span className={styles.wash} aria-hidden="true" />
          </>
        ) : (
          <Cover kind={product.kind} drawn={drawn || Boolean(reduce)} className={styles.cover} />
        )}

        {product.tag ? <span className={styles.label}>{product.tag}</span> : null}

        <span className={styles.number} aria-hidden="true">
          no. {String(number).padStart(2, "0")}
        </span>

        {/* The swing tag. The price is read from the caption below, so this is decorative. */}
        <div className={styles.hang} aria-hidden="true">
          <span className={styles.thread} />
          <div className={styles.tag}>
            <span className={styles.hole} />
            <span className={styles.priceNow}>{price}</span>
            {was ? <span className={styles.priceWas}>{was}</span> : null}
          </div>
        </div>

        {state === "soldout" || state === "soon" ? (
          <span className={styles.stamp} aria-hidden="true">
            {state === "soldout" ? "sold out" : "coming soon"}
          </span>
        ) : null}
      </div>

      <div className={styles.meta}>
        <p className={styles.format}>{product.format}</p>
        <h3 id={titleId} className={styles.name}>
          {product.name}
        </h3>
        <p className={styles.note}>{product.note}</p>
        <p className="sr-only">
          {price}
          {was ? `, was ${was}` : ""}
        </p>
        {stockNote ? <p className={styles.stock}>{stockNote}</p> : null}
      </div>

      <div className={styles.buy}>
        <AnimatePresence initial={false} mode="wait">
          {qty > 0 && canBuy ? (
            <m.div
              key="stepper"
              className={styles.buyPane}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.32, ease: EASE }}
            >
              <Stepper
                qty={qty}
                max={max}
                name={product.name}
                caption="in your bag"
                onInc={handleInc}
                onDec={handleDec}
                plusRef={(element) => {
                  if (element && focusStepper.current) {
                    focusStepper.current = false;
                    element.focus({ preventScroll: true });
                  }
                }}
              />
            </m.div>
          ) : (
            <m.div
              key="add"
              className={styles.buyPane}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.32, ease: EASE }}
            >
              <button
                ref={(element) => {
                  if (element && focusAdd.current) {
                    focusAdd.current = false;
                    element.focus({ preventScroll: true });
                  }
                }}
                type="button"
                className={styles.add}
                disabled={!canBuy}
                onClick={handleAdd}
                aria-describedby={titleId}
              >
                <span className={styles.addLabel}>{label}</span>
              </button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.article>
  );
}
