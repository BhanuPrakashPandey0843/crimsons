"use client";

import { useReducedMotion } from "motion/react";
import styles from "./footer.module.css";

/** Scrolls back to the top. The arrow is a stitched line that keeps climbing. */
export function BackToTop() {
  const reduce = useReducedMotion() === true;

  return (
    <button
      type="button"
      className={styles.top}
      onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
    >
      <span>back to the top</span>
      <svg className={styles.topArrow} viewBox="0 0 16 28" fill="none" aria-hidden="true">
        <path d="M8 27 V4" />
        <path d="M2 10 L8 4 L14 10" />
      </svg>
    </button>
  );
}
