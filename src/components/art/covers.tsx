import type { CSSProperties, JSX } from "react";
import type { ProductKind } from "@/lib/site";
import styles from "./covers.module.css";

type CoverProps = {
  kind: ProductKind;
  /** Flips to true when the tile scrolls into view, which draws the strokes. */
  drawn: boolean;
  className?: string;
};

/** A stroke that draws itself. `n` staggers it behind the strokes before it. */
function Stroke({ d, n, tone = "line" }: { d: string; n: number; tone?: "line" | "ink" }) {
  return (
    <path
      d={d}
      pathLength={1}
      className={`${styles.draw} ${tone === "ink" ? styles.ink : styles.line}`}
      style={{ "--n": n } as CSSProperties}
    />
  );
}

/** A dashed stitch line. It fades in rather than drawing, so the dashes stay even. */
function Stitch({ d, n, tone = "line" }: { d: string; n: number; tone?: "line" | "ink" }) {
  return (
    <path
      d={d}
      className={`${styles.stitch} ${tone === "ink" ? styles.ink : styles.line}`}
      style={{ "--n": n } as CSSProperties}
    />
  );
}

/** A filled block that fades up before the strokes begin. */
function Block({ d, n = 0 }: { d: string; n?: number }) {
  return <path d={d} className={styles.block} style={{ "--n": n } as CSSProperties} />;
}

function Diary() {
  return (
    <>
      <Block d="M56 30 H258 a6 6 0 0 1 6 6 V344 a6 6 0 0 1 -6 6 H56 Z" />
      <Stroke d="M82 30 V350" n={1} />
      <Stitch d="M69 52 V328" n={2} />
      <Stroke d="M236 30 V350" n={2} />
      <Stroke d="M118 96 H218 V160 H118 Z" n={3} />
      <Stroke d="M134 118 H202" n={4} />
      <Stroke d="M134 134 H182" n={5} />
      <Stroke d="M200 350 V374 L208 366 L216 374 V350" n={6} />
    </>
  );
}

function Book() {
  return (
    <>
      <Block d="M64 24 H252 V356 H64 Z" />
      <Stroke d="M252 32 H262 V348 H252" n={1} tone="ink" />
      <Stroke d="M84 24 V356" n={1} />
      <Stroke d="M102 150 a56 56 0 1 0 112 0 a56 56 0 1 0 -112 0" n={2} />
      <Stroke d="M102 150 a56 56 0 0 1 112 0" n={3} />
      <Stroke d="M100 232 H216" n={4} />
      <Stroke d="M100 246 H216" n={5} />
      <Stroke d="M100 260 H184" n={6} />
      <Stroke d="M100 308 H206" n={7} />
      <Stroke d="M100 324 H160" n={8} />
    </>
  );
}

function Print() {
  return (
    <>
      <Block d="M50 30 H250 V350 H50 Z" />
      <Stroke d="M50 30 H250 V350 H50 Z" n={0} tone="ink" />
      <Stroke d="M70 50 H230 V290 H70 Z" n={1} tone="ink" />
      <Stroke d="M100 170 a50 50 0 1 0 100 0 a50 50 0 1 0 -100 0" n={2} tone="ink" />
      <Stroke d="M116 170 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0" n={3} tone="ink" />
      <Stroke d="M132 170 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0" n={4} tone="ink" />
      <Stroke d="M70 232 H230" n={5} tone="ink" />
      <Stroke d="M70 256 C100 240 130 272 160 256 S210 240 230 256" n={6} tone="ink" />
      <Stroke d="M150 322 H226" n={7} tone="ink" />
      <Stroke d="M74 322 H104" n={8} tone="ink" />
    </>
  );
}

function DeskSet() {
  return (
    <>
      <g transform="rotate(-5 150 190)">
        <Block d="M64 62 H214 V300 H64 Z" />
        <Stroke d="M192 62 V300" n={1} />
        <Stroke d="M86 98 H162" n={2} />
        <Stroke d="M86 114 H134" n={3} />
        <Stitch d="M76 76 V286" n={2} />
      </g>
      <g transform="rotate(30 190 200)">
        <Stroke d="M183 70 H197 V292 H183 Z" n={4} tone="ink" />
        <Stroke d="M183 292 L190 316 L197 292" n={5} tone="ink" />
        <Stroke d="M183 96 H197" n={5} tone="ink" />
      </g>
      <g>
        <Block d="M118 262 H258 V336 H118 Z" n={4} />
        <Stroke d="M134 288 H222" n={6} />
        <Stroke d="M134 304 H190" n={7} />
      </g>
    </>
  );
}

const ART: Record<ProductKind, () => JSX.Element> = {
  diary: Diary,
  book: Book,
  print: Print,
  set: DeskSet,
};

/**
 * Drawn covers for the shelf: a diary, a book, an art print and a desk set.
 * Colours come from --cover-solid and --cover-line, which the product tile
 * swaps on hover, so the whole object inverts against its ground. The art is
 * decorative; the product name next to it carries the meaning.
 */
export function Cover({ kind, drawn, className }: CoverProps) {
  const Art = ART[kind];

  return (
    <svg
      className={`${styles.cover} ${className ?? ""}`}
      data-kind={kind}
      data-drawn={drawn}
      viewBox="0 0 300 380"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <Art />
    </svg>
  );
}
