import type { BagLine } from "./types";

/**
 * The bag lives in the browser, in localStorage, and is read through
 * `useSyncExternalStore`. That keeps the server render and the first client
 * render identical (an empty bag) and then fills in the saved one, so there is
 * never a hydration mismatch. Changes in another tab arrive through the
 * `storage` event. If storage is blocked the bag still works for the visit.
 */

const KEY = "crimson.bag.v1";
const KINDS: ReadonlySet<string> = new Set(["diary", "book", "print", "set"]);

const EMPTY: readonly BagLine[] = [];

let current: readonly BagLine[] | null = null;
const listeners = new Set<() => void>();
let watching = false;

function isLine(value: unknown): value is BagLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;

  return (
    typeof line.id === "string" &&
    typeof line.name === "string" &&
    typeof line.format === "string" &&
    typeof line.kind === "string" &&
    KINDS.has(line.kind) &&
    (line.imageUrl === null || typeof line.imageUrl === "string") &&
    Number.isInteger(line.unitPrice) &&
    Number.isInteger(line.qty) &&
    Number.isInteger(line.max) &&
    (line.qty as number) >= 1 &&
    (line.max as number) >= 1
  );
}

function parse(raw: string | null): readonly BagLine[] {
  if (!raw) return EMPTY;

  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isLine) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function load(): readonly BagLine[] {
  try {
    return parse(window.localStorage.getItem(KEY));
  } catch {
    return EMPTY;
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function commit(next: readonly BagLine[]) {
  current = next;

  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked or full. The bag keeps working in memory.
  }

  notify();
}

function onStorage(event: StorageEvent) {
  // A null key means the whole store was cleared.
  if (event.key !== null && event.key !== KEY) return;
  current = event.key === null ? EMPTY : parse(event.newValue);
  notify();
}

export function subscribeBag(listener: () => void): () => void {
  listeners.add(listener);

  if (!watching) {
    window.addEventListener("storage", onStorage);
    watching = true;
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0 && watching) {
      window.removeEventListener("storage", onStorage);
      watching = false;
    }
  };
}

export function getBag(): readonly BagLine[] {
  if (current === null) current = load();
  return current;
}

export function getServerBag(): readonly BagLine[] {
  return EMPTY;
}

/** Adds a piece, or tops up its line. Quantity is held at what can be ordered. */
export function addToBag(line: Omit<BagLine, "qty">, qty = 1) {
  if (line.max < 1) return;

  const bag = getBag();
  const existing = bag.find((item) => item.id === line.id);

  if (existing) {
    const next = Math.min(existing.qty + qty, line.max);
    commit(bag.map((item) => (item.id === line.id ? { ...item, ...line, qty: next } : item)));
    return;
  }

  commit([...bag, { ...line, qty: Math.min(qty, line.max) }]);
}

/** Sets a line's quantity. Zero or less removes the line. */
export function setBagQty(id: string, qty: number) {
  const bag = getBag();

  if (qty < 1) {
    commit(bag.filter((item) => item.id !== id));
    return;
  }

  commit(
    bag.map((item) =>
      item.id === id ? { ...item, qty: Math.min(Math.floor(qty), item.max) } : item,
    ),
  );
}

export function removeFromBag(id: string) {
  commit(getBag().filter((item) => item.id !== id));
}

export function clearBag() {
  commit(EMPTY);
}
