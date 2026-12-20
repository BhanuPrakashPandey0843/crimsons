"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  addToBag,
  clearBag,
  getBag,
  getServerBag,
  removeFromBag,
  setBagQty,
  subscribeBag,
} from "./bag-store";
import type { BagLine, ShopProduct, ShopSettings } from "./types";

type Toast = { key: number; name: string };

type BagContextValue = {
  settings: ShopSettings;
  lines: readonly BagLine[];
  /** Pieces in the bag, counting quantities. */
  count: number;
  /** Sum of unit price times quantity, in minor units. */
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** The "added to your bag" note. It clears itself after a few seconds. */
  toast: Toast | null;
  dismissToast: () => void;
  add: (product: ShopProduct) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const BagContext = createContext<BagContextValue | null>(null);

/** What the bag remembers about a piece. Checkout prices it again on the server. */
function lineFor(product: ShopProduct, settings: ShopSettings): Omit<BagLine, "qty"> {
  return {
    id: product.id,
    name: product.name,
    format: product.format,
    kind: product.kind,
    imageUrl: product.imageUrl,
    unitPrice: product.price,
    max: Math.min(product.stock, settings.maxPerLine),
  };
}

type BagProviderProps = {
  settings: ShopSettings;
  children: ReactNode;
};

/**
 * Holds the bag and whether its drawer is open. It wraps the nav (which shows
 * the count and opens the drawer), the counter (which adds pieces) and the
 * drawer itself, so all three share one source of truth.
 */
export function BagProvider({ settings, children }: BagProviderProps) {
  const lines = useSyncExternalStore(subscribeBag, getBag, getServerBag);
  const [open, setOpenState] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastKey = useRef(0);

  const setOpen = useCallback((next: boolean) => {
    setOpenState(next);
    if (next) setToast(null);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const add = useCallback(
    (product: ShopProduct) => {
      addToBag(lineFor(product, settings));
      toastKey.current += 1;
      setToast({ key: toastKey.current, name: product.name });
    },
    [settings],
  );

  const { count, subtotal } = useMemo(() => {
    let pieces = 0;
    let sum = 0;
    for (const line of lines) {
      pieces += line.qty;
      sum += line.unitPrice * line.qty;
    }
    return { count: pieces, subtotal: sum };
  }, [lines]);

  const value = useMemo<BagContextValue>(
    () => ({
      settings,
      lines,
      count,
      subtotal,
      open,
      setOpen,
      toast,
      dismissToast,
      add,
      setQty: setBagQty,
      remove: removeFromBag,
      clear: clearBag,
    }),
    [settings, lines, count, subtotal, open, setOpen, toast, dismissToast, add],
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag(): BagContextValue {
  const context = useContext(BagContext);
  if (!context) throw new Error("useBag must be used inside <BagProvider>.");
  return context;
}

/** How many of one piece are in the bag right now. Zero when none. */
export function useBagQty(id: string): number {
  const { lines } = useBag();
  return lines.find((line) => line.id === id)?.qty ?? 0;
}
