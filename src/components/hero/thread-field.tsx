"use client";

import { useEffect, useRef } from "react";

/** Hairline strands drawn across the hero. */
const STRANDS = 15;
/** Points per strand: enough for smooth curves. */
const SAMPLES = 96;
/** Largest pull, in CSS pixels, a strand receives from the pointer. */
const PULL = 46;
/** Resting wave amplitude, in CSS pixels. */
const WAVE = 7;
/** Crimson as an RGB triplet, so each strand can take its own alpha. */
const INK = "151, 7, 43";

type Strand = {
  base: number;
  phase: number;
  speed: number;
  dashed: boolean;
  pull: Float32Array;
};

type ThreadFieldProps = {
  className?: string;
};

/**
 * Crimson hairlines that bend toward the pointer and settle back with a slight
 * lag, like thread under tension. The canvas is decorative: it is hidden from
 * assistive technology and ignores pointer events, so the parent section
 * receives the input. The loop only runs while the hero is on screen, and a
 * reduced-motion preference leaves a single still frame.
 */
export function ThreadField({ className }: ThreadFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let onScreen = true;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let strands: Strand[] = [];

    let raf = 0;
    let last = 0;

    // Where the pointer is, and where the eased pointer has got to.
    const aim = { x: -1e4, y: -1e4, strength: 0 };
    const eased = { x: -1e4, y: -1e4, strength: 0 };

    const render = (time: number) => {
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      context.lineWidth = 1;
      context.lineJoin = "round";

      for (const strand of strands) {
        let peak = 0;
        context.beginPath();

        for (let j = 0; j < SAMPLES; j++) {
          const x = (j / (SAMPLES - 1)) * width;
          const wave = reduced ? 0 : Math.sin(x * 0.0042 + strand.phase + time * strand.speed) * WAVE;
          const offset = strand.pull[j];
          const y = strand.base + wave + offset;

          if (Math.abs(offset) > peak) peak = Math.abs(offset);

          if (j === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }

        // Strands that the pointer is tugging glow darker.
        const alpha = 0.14 + Math.min(0.5, peak / 28);
        context.strokeStyle = `rgba(${INK}, ${alpha.toFixed(3)})`;
        context.setLineDash(strand.dashed ? [2, 6] : []);
        context.stroke();
      }
    };

    const step = (dt: number) => {
      // Frame-rate-independent easing: the pointer follows quickly...
      const follow = 1 - Math.pow(0.0008, dt);
      eased.x += (aim.x - eased.x) * follow;
      eased.y += (aim.y - eased.y) * follow;
      eased.strength += (aim.strength - eased.strength) * follow;

      // ...while the thread settles back more slowly, which gives it weight.
      const settle = 1 - Math.pow(0.02, dt);
      const reach = Math.max(140, Math.min(width, height) * 0.24);
      const falloff = 2 * reach * reach;

      for (const strand of strands) {
        for (let j = 0; j < SAMPLES; j++) {
          const x = (j / (SAMPLES - 1)) * width;
          const dx = x - eased.x;
          const dy = strand.base - eased.y;
          const influence = eased.strength * Math.exp(-(dx * dx + dy * dy) / falloff);
          const goal = -Math.sign(dy) * influence * PULL;
          strand.pull[j] += (goal - strand.pull[j]) * settle;
        }
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      render(now / 1000);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduced || !onScreen || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const layout = () => {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));

      strands = Array.from({ length: STRANDS }, (_, index) => ({
        base: ((index + 0.5) / STRANDS) * height,
        phase: index * 0.91,
        speed: 0.16 + (index % 4) * 0.045,
        dashed: index % 3 === 1,
        pull: new Float32Array(SAMPLES),
      }));

      render(performance.now() / 1000);
    };

    const track = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      aim.x = event.clientX - rect.left;
      aim.y = event.clientY - rect.top;
      aim.strength = 1;
    };

    const release = () => {
      aim.strength = 0;
    };

    const resizeObserver = new ResizeObserver(() => layout());
    resizeObserver.observe(host);

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      if (onScreen) start();
      else stop();
    });
    visibility.observe(host);

    const onMotionChange = () => {
      reduced = motionQuery.matches;
      if (reduced) {
        stop();
        render(0);
      } else {
        start();
      }
    };
    motionQuery.addEventListener("change", onMotionChange);

    host.addEventListener("pointermove", track, { passive: true });
    host.addEventListener("pointerdown", track, { passive: true });
    host.addEventListener("pointerleave", release);
    host.addEventListener("pointercancel", release);

    layout();
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      host.removeEventListener("pointermove", track);
      host.removeEventListener("pointerdown", track);
      host.removeEventListener("pointerleave", release);
      host.removeEventListener("pointercancel", release);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
