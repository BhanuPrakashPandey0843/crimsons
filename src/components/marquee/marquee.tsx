"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useAnimationFrame, useReducedMotion, useScroll, useVelocity } from "motion/react";
import styles from "./marquee.module.css";

/** Resting speed in pixels per second. */
const BASE_SPEED = 80;

type MarqueeProps = {
  items: readonly string[];
  /** -1 moves left, 1 moves right. */
  direction?: -1 | 1;
  variant?: "ivory" | "crimson";
  /** Tilt in degrees. */
  tilt?: number;
};

/**
 * A tilted band of type that scrolls endlessly. Scrolling the page speeds it
 * up, so the band reacts to how you read. Solid and outlined words alternate.
 * Decorative, so it is hidden from assistive technology.
 */
export function Marquee({ items, direction = -1, variant = "ivory", tilt = -2 }: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const halfWidth = useRef(0);
  const reduce = useReducedMotion();

  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      halfWidth.current = track.scrollWidth / 2;
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    const track = trackRef.current;
    if (!track || reduce || !halfWidth.current) return;

    const boost = Math.min(Math.abs(velocity.get()) / 600, 4);
    offset.current += direction * BASE_SPEED * (1 + boost) * (delta / 1000);

    if (offset.current <= -halfWidth.current) offset.current += halfWidth.current;
    if (offset.current >= 0) offset.current -= halfWidth.current;

    track.style.transform = `translate3d(${offset.current}px, 0, 0)`;
  });

  const group = items.map((text, index) => (
    <span
      key={`${index}-${text}`}
      className={`${styles.word} ${index % 2 === 1 ? styles.outline : styles.solid}`}
    >
      {text}
      <span className={styles.sep} />
    </span>
  ));

  return (
    <div
      className={`${styles.band} ${variant === "ivory" ? styles.ivory : styles.crimson}`}
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
      aria-hidden="true"
    >
      <div ref={trackRef} className={styles.track}>
        <div className={styles.group}>{group}</div>
        <div className={styles.group}>{group}</div>
      </div>
    </div>
  );
}
