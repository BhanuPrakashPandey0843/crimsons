import styles from "./garments.module.css";

export type GarmentKind = "slip" | "blouse" | "wrap" | "carry";

type Drawing = {
  /** The main silhouette: filled on hover and outlined. */
  body: string;
  /** Extra outlines drawn on top (a bow, a handle). */
  lines?: string[];
  /** Dashed stitch lines. */
  seams: string[];
};

/* Drawn on a 200 x 280 grid. */
const DRAWINGS: Record<GarmentKind, Drawing> = {
  slip: {
    body: "M80 40 L72 82 Q66 118 74 150 Q52 200 36 262 Q100 272 164 262 Q148 200 126 150 Q134 118 128 82 L120 40 Q100 52 80 40 Z",
    seams: ["M44 248 Q100 258 156 248", "M80 150 Q92 204 62 258"],
  },
  blouse: {
    body: "M72 48 L40 74 L24 132 L56 144 L58 258 L142 258 L144 144 L176 132 L160 74 L128 48 Q100 66 72 48 Z",
    lines: ["M96 66 L104 66 L108 104 L100 116 L92 104 Z"],
    seams: ["M58 176 L142 176", "M100 120 L100 258"],
  },
  wrap: {
    body: "M68 52 L132 52 L144 150 L172 268 L28 268 L56 150 Z",
    seams: ["M62 74 L138 74", "M88 92 Q112 170 130 266"],
  },
  carry: {
    body: "M48 118 L152 118 L160 250 L40 250 Z",
    lines: ["M78 118 Q78 58 100 58 Q122 58 122 118"],
    seams: ["M56 140 L144 140", "M52 232 L148 232"],
  },
};

type GarmentProps = {
  kind: GarmentKind;
  /** When false, the outline is held back and draws in once the piece is in view. */
  drawn?: boolean;
  className?: string;
};

export function Garment({ kind, drawn = true, className }: GarmentProps) {
  const { body, lines = [], seams } = DRAWINGS[kind];
  const classes = [styles.svg, className].filter(Boolean).join(" ");

  return (
    <svg
      className={classes}
      viewBox="0 0 200 280"
      data-drawn={drawn}
      aria-hidden="true"
      focusable="false"
    >
      <path className={styles.fill} d={body} />
      <path className={styles.line} pathLength={1} d={body} />
      {lines.map((d) => (
        <path key={d} className={styles.line} pathLength={1} d={d} />
      ))}
      {seams.map((d) => (
        <path key={d} className={styles.seam} d={d} />
      ))}
    </svg>
  );
}
