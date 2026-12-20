"use client";

import { useMemo, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { useBag } from "@/lib/shop/bag";
import { formatMoney } from "@/lib/shop/money";
import type { ShopProduct } from "@/lib/shop/types";
import type { ProductKind } from "@/lib/site";
import { ShopCard } from "./shop-card";
import styles from "./shop.module.css";

const KIND_ORDER: readonly ProductKind[] = ["diary", "book", "print", "set"];

const KIND_LABEL: Record<ProductKind, string> = {
  diary: "diaries",
  book: "books",
  print: "prints",
  set: "sets",
};

type Filter = "all" | ProductKind;

type ShopProps = {
  /** Published pieces in counter order, from `getCatalog()`. */
  products: ShopProduct[];
};

/**
 * The last section of the page, and the one that sells. Everything on it comes
 * from the catalogue the admin panel owns: which pieces appear, their order,
 * prices, stock, tags and photographs. Visitors filter by kind, add to the
 * bag from any card, and check out from the drawer.
 *
 * It sits on white so the navigation switches back to crimson ink here.
 */
export function Shop({ products }: ShopProps) {
  const { settings } = useBag();
  const [filter, setFilter] = useState<Filter>("all");

  // Only kinds that have a published piece get a filter.
  const kinds = useMemo(
    () => KIND_ORDER.filter((kind) => products.some((product) => product.kind === kind)),
    [products],
  );

  // A piece keeps its number whichever filter is on.
  const numbers = useMemo(
    () => new Map(products.map((product, index) => [product.id, index + 1] as const)),
    [products],
  );

  const shown = filter === "all" ? products : products.filter((product) => product.kind === filter);

  const tally =
    filter === "all"
      ? `${shown.length} ${shown.length === 1 ? "piece" : "pieces"}`
      : `${shown.length} ${KIND_LABEL[filter]}`;

  const shipping =
    settings.freeShippingOver !== null
      ? `free shipping over ${formatMoney(settings.freeShippingOver, settings)}`
      : null;

  return (
    <section id="shop" className={styles.section} data-tone="light" aria-labelledby="shop-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <Reveal>
            <h2 id="shop-title" className={styles.title}>
              take one <em className={styles.em}>home</em>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className={styles.sub}>
              every piece on this page can be yours. fill your bag, and we will take it from there.
            </p>
          </Reveal>
        </div>

        {products.length === 0 ? (
          <p className={styles.empty}>the counter is being restocked. come back soon.</p>
        ) : (
          <>
            <div className={styles.toolbar}>
              <ul className={styles.filters} aria-label="Filter the counter">
                <li>
                  <button
                    type="button"
                    className={styles.filter}
                    aria-pressed={filter === "all"}
                    onClick={() => setFilter("all")}
                  >
                    all
                    <span className={styles.filterCount}>{products.length}</span>
                  </button>
                </li>
                {kinds.map((kind) => (
                  <li key={kind}>
                    <button
                      type="button"
                      className={styles.filter}
                      aria-pressed={filter === kind}
                      onClick={() => setFilter(kind)}
                    >
                      {KIND_LABEL[kind]}
                      <span className={styles.filterCount}>
                        {products.filter((product) => product.kind === kind).length}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <p className={styles.toolbarSide}>
                <span aria-live="polite">{tally}</span>
                {shipping ? <span>{shipping}</span> : null}
              </p>
            </div>

            <ul className={styles.grid}>
              {shown.map((product, index) => (
                <li key={product.id} className={styles.item}>
                  <ShopCard
                    product={product}
                    index={index}
                    number={numbers.get(product.id) ?? index + 1}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
