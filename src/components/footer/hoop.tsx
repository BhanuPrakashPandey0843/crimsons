"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { useInView, useReducedMotion } from "motion/react";
import styles from "./footer.module.css";

type Stitch = {
  /** Positions are fractions of the hoop's width, so they survive a resize. */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  born: number;
  /** Embroidered stitches stay. Sewn-by-you stitches fade. */
  keep: boolean;
};

type Point = { x: number; y: number };

const INK = "151, 7, 43";
/** Distance between stitches and length of each, as fractions of the hoop. */
const STEP = 0.04;
const DASH = 0.026;
/** A stitch holds for this long, then fades over the next. */
const HOLD_MS = 9000;
const FADE_MS = 6000;
const MAX_MINE = 2400;
const DEMO_INTERVAL_MS = 55;

/** The "c" that is already embroidered in the hoop: dashes along an open arc. */
function buildDemo(): Pick<Stitch, "x1" | "y1" | "x2" | "y2">[] {
  const radius = 0.27;
  const start = Math.PI * 0.25;
  const end = Math.PI * 1.75;
  const count = Math.round((radius * (end - start)) / STEP);
  const stitches: Pick<Stitch, "x1" | "y1" | "x2" | "y2">[] = [];

  for (let index = 0; index <= count; index += 1) {
    const theta = start + ((end - start) * index) / count;
    const cx = 0.5 + radius * Math.cos(theta);
    const cy = 0.5 + radius * Math.sin(theta);
    const tx = -Math.sin(theta);
    const ty = Math.cos(theta);
    stitches.push({
      x1: cx - (tx * DASH) / 2,
      y1: cy - (ty * DASH) / 2,
      x2: cx + (tx * DASH) / 2,
      y2: cy + (ty * DASH) / 2,
    });
  }
  return stitches;
}

const DEMO = buildDemo();

/**
 * An embroidery hoop you can sew in. A crimson "c" stitches itself the first
 * time the hoop scrolls into view; after that, dragging across the fabric adds
 * dashed stitches of your own, which hold for a few seconds and then fade, so
 * the hoop is never full. "unpick" clears yours at once. Under reduced motion
 * the "c" is simply there and your stitches stay until you unpick them.
 */
export function Hoop() {
  const reduce = useReducedMotion() === true;

  const fabric = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stitches = useRef<Stitch[]>([]);
  const metrics = useRef({ size: 0, dpr: 1 });
  const frame = useRef<number | null>(null);
  const loopRef = useRef<() => void>(() => {});
  const demo = useRef<{ start: number; added: number } | null>(null);
  const pen = useRef<{ last: Point; carry: number } | null>(null);

  const [hasMine, setHasMine] = useState(false);
  const seen = useInView(fabric, { once: true, amount: 0.5 });

  /** Draws one frame. Returns true while something is still moving or fading. */
  const render = useCallback(
    (now: number): boolean => {
      const el = canvas.current;
      const ctx = el?.getContext("2d");
      const { size, dpr } = metrics.current;
      if (!el || !ctx || size === 0) return false;

      // The embroidered "c" appears one stitch at a time.
      const embroidery = demo.current;
      if (embroidery && embroidery.added < DEMO.length) {
        const target = reduce
          ? DEMO.length
          : Math.min(DEMO.length, Math.floor((now - embroidery.start) / DEMO_INTERVAL_MS) + 1);
        while (embroidery.added < target) {
          stitches.current.push({ ...DEMO[embroidery.added], born: now, keep: true });
          embroidery.added += 1;
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.lineCap = "round";
      ctx.lineWidth = Math.max(1.6, size * 0.0065);

      let fading = false;
      const alive: Stitch[] = [];

      for (const stitch of stitches.current) {
        let alpha = 1;
        if (!stitch.keep && !reduce) {
          fading = true;
          const over = now - stitch.born - HOLD_MS;
          alpha = over <= 0 ? 1 : 1 - over / FADE_MS;
          if (alpha <= 0) continue;
        }
        alive.push(stitch);
        ctx.strokeStyle = `rgba(${INK}, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(stitch.x1 * size, stitch.y1 * size);
        ctx.lineTo(stitch.x2 * size, stitch.y2 * size);
        ctx.stroke();
      }

      stitches.current = alive;
      return fading || (embroidery !== null && embroidery.added < DEMO.length);
    },
    [reduce],
  );

  // The frame loop only runs while there is something to animate.
  useEffect(() => {
    loopRef.current = () => {
      frame.current = null;
      if (render(performance.now())) {
        frame.current = requestAnimationFrame(() => loopRef.current());
      }
    };
  }, [render]);

  const kick = useCallback(() => {
    if (frame.current === null) {
      frame.current = requestAnimationFrame(() => loopRef.current());
    }
  }, []);

  // Keep the canvas sharp and square as the hoop resizes.
  useEffect(() => {
    const host = fabric.current;
    const el = canvas.current;
    if (!host || !el) return;

    const measure = () => {
      const size = Math.round(host.getBoundingClientRect().width);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      metrics.current = { size, dpr };
      el.width = size * dpr;
      el.height = size * dpr;
      kick();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);

    return () => {
      observer.disconnect();
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, [kick]);

  // Begin embroidering the "c" the first time the hoop is seen.
  useEffect(() => {
    if (!seen || demo.current) return;
    demo.current = { start: performance.now(), added: 0 };
    kick();
  }, [seen, kick]);

  function toPoint(event: PointerEvent<HTMLCanvasElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
  }

  function handleDown(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pen.current = { last: toPoint(event), carry: 0 };
  }

  function handleMove(event: PointerEvent<HTMLCanvasElement>) {
    const state = pen.current;
    if (!state) return;

    const next = toPoint(event);
    const dx = next.x - state.last.x;
    const dy = next.y - state.last.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0) return;

    const ux = dx / distance;
    const uy = dy / distance;
    const now = performance.now();
    let travelled = 0;

    // Lay a stitch every STEP along the path, however fast the pointer moves.
    while (state.carry + (distance - travelled) >= STEP) {
      travelled += STEP - state.carry;
      state.carry = 0;
      const cx = state.last.x + ux * travelled;
      const cy = state.last.y + uy * travelled;
      stitches.current.push({
        x1: cx - (ux * DASH) / 2,
        y1: cy - (uy * DASH) / 2,
        x2: cx + (ux * DASH) / 2,
        y2: cy + (uy * DASH) / 2,
        born: now,
        keep: false,
      });
    }

    state.carry += distance - travelled;
    state.last = next;

    // Never let the pile grow without limit: drop the oldest of yours first.
    let mine = stitches.current.filter((stitch) => !stitch.keep).length;
    while (mine > MAX_MINE) {
      const oldest = stitches.current.findIndex((stitch) => !stitch.keep);
      if (oldest < 0) break;
      stitches.current.splice(oldest, 1);
      mine -= 1;
    }

    setHasMine(true);
    kick();
  }

  function handleUp(event: PointerEvent<HTMLCanvasElement>) {
    pen.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function unpick() {
    stitches.current = stitches.current.filter((stitch) => stitch.keep);
    setHasMine(false);
    kick();
  }

  return (
    <div className={styles.hoopArea}>
      <div className={styles.hoop}>
        <span className={styles.clamp} aria-hidden="true" />
        <div ref={fabric} className={styles.fabric}>
          <canvas
            ref={canvas}
            className={styles.canvas}
            role="img"
            aria-label="An embroidery hoop with a stitched letter c. Drag across it to sew stitches of your own."
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
          />
        </div>
      </div>

      <div className={styles.hoopNote}>
        <p className={styles.hoopHint}>drag across it to sew a stitch. they fade by morning.</p>
        <button type="button" className={styles.unpick} onClick={unpick} disabled={!hasMine}>
          unpick
        </button>
      </div>
    </div>
  );
}
