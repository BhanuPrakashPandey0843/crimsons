"use client";

import { useState } from "react";
import { m, useReducedMotion } from "motion/react";
import { Cover } from "@/components/art/covers";
import { PRICE_PLACEHOLDER, type Product } from "@/lib/site";
import styles from "./edition.module.css";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type ProductCardProps = {
  product: Product;
  index: number;
};

/**
 * One piece on the shelf. It rises out of a blur as it scrolls into view, and
 * the moment it lands its cover draws itself stroke by stroke. Hovering inverts
 * the tile: white ground becomes crimson and the object flips with it. Under
 * reduced motion the card is simply shown, fully drawn.
 */
export function ProductCard({ product, index }: ProductCardProps) {
  const reduce = useReducedMotion();
  const [drawn, setDrawn] = useState(false);

  return (
    <m.article
      className={styles.card}
      initial={reduce ? false : { opacity: 0, y: 64, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      onViewportEnter={() => setDrawn(true)}
      transition={{ duration: 1.2, delay: (index % 2) * 0.14, ease: EASE }}
    >
      <div className={styles.art}>
        <span className={styles.number} aria-hidden="true">
          no. {String(index + 1).padStart(2, "0")}
        </span>
        {product.tag ? <span className={styles.tag}>{product.tag}</span> : null}
        <Cover kind={product.kind} drawn={drawn || Boolean(reduce)} className={styles.cover} />
      </div>

      <div className={styles.meta}>
        <p className={styles.format}>{product.format}</p>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.note}>{product.note}</p>
        <p className={styles.price}>{PRICE_PLACEHOLDER}</p>
      </div>
    </m.article>
  );
}
