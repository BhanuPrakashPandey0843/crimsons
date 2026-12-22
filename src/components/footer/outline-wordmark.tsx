"use client";

import { m, useReducedMotion } from "motion/react";
import styles from "./footer.module.css";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * The brand name, huge and outlined along the bottom edge. It is the hero's
 * solid wordmark turned inside out: the letters begin as empty outlines, rise
 * in one after another as the footer arrives, and each one fills crimson and
 * tips over when you point at it. The motion sits on the inner span and the
 * hover on the outer, so the two never fight over the same transform.
 * Decorative: the name is already in the navigation.
 */
export function OutlineWordmark({ text }: { text: string }) {
  const reduce = useReducedMotion();

  return (
    <p className={styles.wordmark} aria-hidden="true">
      {text.split("").map((letter, index) => (
        <span key={`${letter}-${index}`} className={styles.wordmarkSlot}>
          <m.span
            className={styles.wordmarkLetter}
            initial={reduce ? false : { y: "38%", opacity: 0, filter: "blur(14px)" }}
            whileInView={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.4, delay: index * 0.08, ease: EASE }}
          >
            {letter}
          </m.span>
        </span>
      ))}
    </p>
  );
}
