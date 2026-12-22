"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { BagLine, ShopProduct, ShopSettings } from "./types";

/**
 * The bag. A tiny external store, read with useSyncExternalStore, so it needs
 * no provider, never mismatches during hydration (the server always sees an
 * empty bag), and stays in step across tabs. Lines persist in localStorage.
 *
 * Prices in the bag are snapshots for display only. Checkout must re-price
 * every line on the server from the catalogue.
 */

const STORAGE_KEY = "crimson.bag.v1";

type State = {
  lines: readonly BagLine[];
  open: boolean;
};

const EMPTY: State = { lines: [], open: false };

let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function isLine(value: unknown): value is BagLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.id === "string" &&
    typeof line.name === "string" &&
    typeof line.format === "string" &&
    typeof line.kind === "string" &&
    (typeof line.imageUrl === "string" || line.imageUrl === null) &&
    typeof line.unitPrice === "number" &&
    typeof line.qty === "number" &&
    typeof line.max === "number" &&
    line.qty >= 1 &&
    line.max >= 1
  );
}

function parse(raw: string | null): BagLine[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(isLine).map((line) => ({ ...line, qty: Math.min(line.qty, line.max) }));
  } catch {
    return [];
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const lines = parse(window.localStorage.getItem(STORAGE_KEY));
    if (lines.length > 0) state = { ...state, lines };
  } catch {
    // Storage can be blocked (private mode, policy). The bag still works in memory.
  }
}

function persist(lines: readonly BagLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Ignored on purpose: see load().
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function setLines(lines: readonly BagLine[]) {
  load();
  state = { ...state, lines };
  persist(lines);
  emit();
}

/** Another tab changed the bag: take its version. */
function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  state = { ...state, lines: parse(event.newValue) };
  emit();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): State {
  load();
  return state;
}

function getServerSnapshot(): State {
  return EMPTY;
}

/* ---------- Actions ---------- */

/** Largest quantity of this product an order can hold. */
export function maxFor(product: Pick<ShopProduct, "stock">, settings: Pick<ShopSettings, "maxPerLine">) {
  return Math.max(0, Math.min(product.stock, settings.maxPerLine));
}

export type AddResult = "added" | "limit" | "unavailable";

/**
 * Adds one of a product. "limit" means the bag already holds as many as can be
 * ordered; "unavailable" means the piece cannot be bought at all.
 */
export function addItem(
  product: ShopProduct,
  settings: Pick<ShopSettings, "maxPerLine">,
): AddResult {
  const max = maxFor(product, settings);
  if (product.comingSoon || max < 1) return "unavailable";

  load();
  const existing = state.lines.find((line) => line.id === product.id);

  if (existing) {
    if (existing.qty >= max) return "limit";
    setLines(
      state.lines.map((line) =>
        line.id === product.id
          ? {
              ...line,
              name: product.name,
              format: product.format,
              kind: product.kind,
              imageUrl: product.imageUrl,
              unitPrice: product.price,
              max,
              qty: Math.min(line.qty + 1, max),
            }
          : line,
      ),
    );
    return "added";
  }

  setLines([
    ...state.lines,
    {
      id: product.id,
      name: product.name,
      format: product.format,
      kind: product.kind,
      imageUrl: product.imageUrl,
      unitPrice: product.price,
      qty: 1,
      max,
    },
  ]);
  return "added";
}

/** Sets a line's quantity. Zero or less removes it. */
export function setQuantity(id: string, qty: number) {
  load();
  if (qty < 1) {
    setLines(state.lines.filter((line) => line.id !== id));
    return;
  }
  setLines(
    state.lines.map((line) =>
      line.id === id ? { ...line, qty: Math.min(Math.floor(qty), line.max) } : line,
    ),
  );
}

export function removeItem(id: string) {
  load();
  setLines(state.lines.filter((line) => line.id !== id));
}

export function clearBag() {
  setLines([]);
}

export function setBagOpen(open: boolean) {
  load();
  if (state.open === open) return;
  state = { ...state, open };
  emit();
}

export function openBag() {
  setBagOpen(true);
}

export function closeBag() {
  setBagOpen(false);
}

/* ---------- Reading ---------- */

export function useBag() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return useMemo(() => {
    let count = 0;
    let subtotal = 0;
    for (const line of snapshot.lines) {
      count += line.qty;
      subtotal += line.qty * line.unitPrice;
    }
    return { lines: snapshot.lines, open: snapshot.open, count, subtotal };
  }, [snapshot]);
}

/* ---------- Provider-style access ---------- */

/*
  The names below are the lower-level surface that BagProvider (lib/shop/bag.tsx)
  builds on. They share this one store, so the bag is the same bag whichever way
  it is reached.
*/

export const subscribeBag = subscribe;

/** The lines as a stable array: the same reference until the bag actually changes. */
export function getBag(): readonly BagLine[] {
  return getSnapshot().lines;
}

/** What the server renders: always an empty bag, so hydration never mismatches. */
export function getServerBag(): readonly BagLine[] {
  return EMPTY.lines;
}

/** Adds one of a piece, given the snapshot the bag should remember about it. */
export function addToBag(line: Omit<BagLine, "qty">) {
  if (line.max < 1) return;

  load();
  const existing = state.lines.find((item) => item.id === line.id);

  if (existing) {
    if (existing.qty >= line.max) return;
    setLines(
      state.lines.map((item) =>
        item.id === line.id ? { ...item, ...line, qty: Math.min(item.qty + 1, line.max) } : item,
      ),
    );
    return;
  }

  setLines([...state.lines, { ...line, qty: 1 }]);
}

export const setBagQty = setQuantity;
export const removeFromBag = removeItem;
