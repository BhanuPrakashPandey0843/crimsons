"use client";

import { useRef } from "react";
import {
  m,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Cover } from "@/components/art/covers";
import { STATEMENT, STATEMENT_ACCENTS } from "@/lib/site";
import styles from "./statement.module.css";

const WORDS = STATEMENT.split(" ");

/** Words that switch to the italic accent face. Punctuation is ignored when matching. */
function isAccent(word: string): boolean {
  const bare = word.toLowerCase().replace(/[^a-z]/g, "");
  return (STATEMENT_ACCENTS as readonly string[]).includes(bare);
}

type WordProps = {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
};

/**
 * One word of the sentence. It sits faint until the scroll reaches its turn,
 * then fills to full white while settling up from just below its baseline.
 * Turns are spread across the first 84% of the section, so the last word has
 * landed before the section lets go of the screen.
 */
function Word({ word, index, total, progress }: WordProps) {
  const start = 0.04 + (index / total) * 0.8;
  const end = start + 0.09;
  const opacity = useTransform(progress, [start, end], [0.16, 1]);
  const y = useTransform(progress, [start, end], ["0.18em", "0em"]);

  return (
    <m.span
      className={`${styles.word} ${isAccent(word) ? styles.accent : ""}`}
      style={{ opacity, y }}
    >
      {word}
    </m.span>
  );
}

/**
 * Crimson interlude between the white hero and the white shelf. The section is
 * three screens tall, with the stage pinned to the viewport while the sentence
 * fills in. A book and a print drift past in the margins on wide screens and
 * draw themselves when the section first comes into view. Under reduced motion
 * the section is one screen with the whole sentence at full strength.
 */
export function Statement() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.25 });

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  // Margin pieces travel against the scroll, at different speeds, to give depth.
  const bookY = useTransform(scrollYProgress, [0, 1], ["22vh", "-28vh"]);
  const bookRotate = useTransform(scrollYProgress, [0, 1], [-15, -5]);
  const printY = useTransform(scrollYProgress, [0, 1], ["34vh", "-16vh"]);
  const printRotate = useTransform(scrollYProgress, [0, 1], [10, 3]);

  const hintOpacity = useTransform(scrollYProgress, [0, 0.07], [1, 0]);
  const signOpacity = useTransform(scrollYProgress, [0.86, 0.97], [0, 1]);
  const signY = useTransform(scrollYProgress, [0.86, 0.97], ["14px", "0px"]);
  const barScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="statement"
      className={styles.section}
      data-tone="dark"
      aria-label="Our approach"
    >
      <div ref={track} className={styles.track}>
        <div ref={stage} className={styles.stage}>
          {/* Margin pieces: wide screens only, and purely decorative. */}
          <m.div
            className={`${styles.piece} ${styles.bookPiece}`}
            style={{ y: bookY, rotate: bookRotate }}
            aria-hidden="true"
          >
            <Cover kind="book" drawn={seen} />
          </m.div>
          <m.div
            className={`${styles.piece} ${styles.printPiece}`}
            style={{ y: printY, rotate: printRotate }}
            aria-hidden="true"
          >
            <Cover kind="print" drawn={seen} />
          </m.div>

          <div className={styles.copy}>
            <h2 className={styles.statement}>
              <span className={styles.srOnly}>{STATEMENT}</span>
              <span className={styles.words} aria-hidden="true">
                {WORDS.map((word, index) => (
                  <Word
                    key={`${word}-${index}`}
                    word={word}
                    index={index}
                    total={WORDS.length}
                    progress={scrollYProgress}
                  />
                ))}
              </span>
            </h2>

            <m.p className={styles.sign} style={{ opacity: signOpacity, y: signY }}>
              <span className={styles.signLine} aria-hidden="true" />
              lavanya
            </m.p>
          </div>

          <m.p className={styles.hint} style={{ opacity: hintOpacity }} aria-hidden="true">
            <span className={styles.hintLine} />
            keep scrolling
          </m.p>

          <div className={styles.bar} aria-hidden="true">
            <m.span className={styles.barFill} style={{ scaleX: barScale }} />
          </div>
        </div>
      </div>
    </section>
  );
}
