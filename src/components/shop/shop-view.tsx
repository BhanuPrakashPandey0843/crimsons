"use client";

import { useMemo, useState } from "react";
import type { ProductKind } from "@/lib/site";
import type { ShopProduct, ShopSettings } from "@/lib/shop/types";
import { ShopCard } from "./shop-card";
import styles from "./shop.module.css";

type Filter = "all" | ProductKind;

const FILTERS: readonly { id: Filter; label: string }[] = [
  { id: "all", label: "everything" },
  { id: "diary", label: "diaries" },
  { id: "book", label: "books" },
  { id: "print", label: "art" },
  { id: "set", label: "desk things" },
];

type ShopViewProps = {
  products: readonly ShopProduct[];
  settings: ShopSettings;
};

/**
 * The counter itself: a row of filters and the grid of plates. Filters that
 * match nothing are left out, so a kind the admin has emptied simply vanishes.
 * Changing the filter re-seats the cards, so each one rises in again.
 */
export function ShopView({ products, settings }: ShopViewProps) {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: products.length };
    for (const product of products) result[product.kind] = (result[product.kind] ?? 0) + 1;
    return result;
  }, [products]);

  const visible = useMemo(
    () => (filter === "all" ? products : products.filter((product) => product.kind === filter)),
    [products, filter],
  );

  const available = FILTERS.filter((item) => (counts[item.id] ?? 0) > 0);

  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label="Filter the counter">
          {available.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.filter}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              <span>{item.label}</span>
              <span className={styles.filterCount} aria-hidden="true">
                {counts[item.id]}
              </span>
            </button>
          ))}
        </div>

        <p className={styles.total} aria-live="polite">
          {visible.length} {visible.length === 1 ? "piece" : "pieces"}
        </p>
      </div>

      {visible.length > 0 ? (
        <ul className={styles.grid}>
          {visible.map((product, index) => (
            <li key={`${filter}-${product.id}`} className={styles.item}>
              <ShopCard product={product} index={index} settings={settings} />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>nothing is hung here yet.</p>
      )}
    </>
  );
}
