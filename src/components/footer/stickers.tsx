"use client";

import { useRef, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from "react";
import styles from "./footer.module.css";

/** A starburst outline: `points` spikes between two radii, in a 200 by 200 box. */
function burst(points: number, outer: number, inner: number): string {
  const coordinates: string[] = [];
  for (let index = 0; index < points * 2; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = (Math.PI * index) / points - Math.PI / 2;
    coordinates.push(
      `${(100 + radius * Math.cos(angle)).toFixed(1)},${(100 + radius * Math.sin(angle)).toFixed(1)}`,
    );
  }
  return coordinates.join(" ");
}

const BURST = burst(14, 96, 80);
const SPARKLE =
  "M50 0 C54 30 70 46 100 50 C70 54 54 70 50 100 C46 70 30 54 0 50 C30 46 46 30 50 0 Z";

type StickerProps = {
  /** The area stickers must stay inside. */
  area: RefObject<HTMLDivElement | null>;
  /** Shared counter, so the sticker you grab always lands on top. */
  top: RefObject<number>;
  style: CSSProperties;
  children: ReactNode;
};

/**
 * One sticker. Drag it anywhere inside the footer; it stays where you put it,
 * lifts a little while held and settles with a small bounce. Moves are written
 * straight to the element (no re-render per pixel). Stickers are decoration,
 * so they are hidden from assistive technology and cannot take focus.
 */
function Sticker({ area, top, style, children }: StickerProps) {
  const node = useRef<HTMLDivElement>(null);
  const offset = useRef({ x: 0, y: 0 });
  const grab = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);

  function handleDown(event: PointerEvent<HTMLDivElement>) {
    const el = node.current;
    const box = area.current?.getBoundingClientRect();
    if (!el || !box) return;

    el.setPointerCapture(event.pointerId);
    const rect = el.getBoundingClientRect();
    const { x, y } = offset.current;

    // How far this sticker can travel before it would leave the area.
    grab.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      startX: x,
      startY: y,
      minX: x + box.left - rect.left,
      maxX: x + box.right - rect.width - rect.left,
      minY: y + box.top - rect.top,
      maxY: y + box.bottom - rect.height - rect.top,
    };

    top.current += 1;
    el.style.zIndex = String(top.current);
    el.dataset.dragging = "true";
  }

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const el = node.current;
    const held = grab.current;
    if (!el || !held) return;

    const x = Math.min(held.maxX, Math.max(held.minX, held.startX + event.clientX - held.pointerX));
    const y = Math.min(held.maxY, Math.max(held.minY, held.startY + event.clientY - held.pointerY));
    offset.current = { x, y };
    el.style.translate = `${x}px ${y}px`;
  }

  function handleUp(event: PointerEvent<HTMLDivElement>) {
    const el = node.current;
    if (!el || !grab.current) return;

    grab.current = null;
    delete el.dataset.dragging;
    if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);

    // A small bounce, like pressing a sticker down.
    el.animate([{ scale: 1.12 }, { scale: 0.96 }, { scale: 1 }], {
      duration: 460,
      easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    });
  }

  return (
    <div
      ref={node}
      className={styles.sticker}
      style={style}
      aria-hidden="true"
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
    >
      {children}
    </div>
  );
}

/**
 * A scatter of stickers laid over the footer. Everything here is the two brand
 * colours: crimson shapes with white type, and one white sticker outlined in
 * crimson.
 */
export function Stickers() {
  const top = useRef(10);
  // The layer fills the footer's main area, so it is also the boundary stickers stay inside.
  const area = useRef<HTMLDivElement>(null);

  return (
    <div ref={area} className={styles.stickerLayer}>
      {/* Round badge with a ring of type */}
      <Sticker
        area={area}
        top={top}
        style={
          {
            left: "1%",
            top: "30%",
            width: "clamp(5.5rem, 10vw, 9rem)",
            "--r": "-12deg",
          } as CSSProperties
        }
      >
        <svg viewBox="0 0 200 200" className={styles.stickerArt}>
          <circle cx="100" cy="100" r="98" className={styles.fillCrimson} />
          <circle cx="100" cy="100" r="90" className={styles.dashedIvory} />
          <defs>
            <path id="footer-sticker-ring" d="M100 100 m-66 0 a66 66 0 1 1 132 0 a66 66 0 1 1 -132 0" />
          </defs>
          <text className={styles.ringText}>
            <textPath href="#footer-sticker-ring" textLength={408} lengthAdjust="spacing">
              diaries over doomscrolling,
            </textPath>
          </text>
          <path d={SPARKLE} className={styles.fillIvory} transform="translate(75 75) scale(0.5)" />
        </svg>
      </Sticker>

      {/* Starburst with an edition number */}
      <Sticker
        area={area}
        top={top}
        style={
          {
            right: "4%",
            top: "2%",
            width: "clamp(4.75rem, 8.5vw, 7.5rem)",
            "--r": "11deg",
          } as CSSProperties
        }
      >
        <svg viewBox="0 0 200 200" className={styles.stickerArt}>
          <polygon points={BURST} className={styles.fillCrimson} />
          <text x="100" y="108" textAnchor="middle" className={styles.burstText}>
            no. 01
          </text>
        </svg>
      </Sticker>

      {/* A white pill, outlined */}
      <Sticker
        area={area}
        top={top}
        style={{ left: "34%", top: "62%", "--r": "-6deg" } as CSSProperties}
      >
        <span className={styles.pill}>made slowly</span>
      </Sticker>

      {/* A sparkle */}
      <Sticker
        area={area}
        top={top}
        style={
          {
            left: "47%",
            top: "6%",
            width: "clamp(2.5rem, 4.5vw, 4rem)",
            "--r": "8deg",
          } as CSSProperties
        }
      >
        <svg viewBox="0 0 100 100" className={styles.stickerArt}>
          <path d={SPARKLE} className={styles.fillCrimson} />
        </svg>
      </Sticker>

      {/* A strip of torn tape */}
      <Sticker
        area={area}
        top={top}
        style={{ right: "9%", top: "52%", "--r": "5deg" } as CSSProperties}
      >
        <span className={styles.tape}>handle with feelings</span>
      </Sticker>
    </div>
  );
}
