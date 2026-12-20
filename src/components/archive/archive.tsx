"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  m,
  useInView,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { Cover } from "@/components/art/covers";
import { ARCHIVE, PRICE_PLACEHOLDER, type Product } from "@/lib/site";
import styles from "./archive.module.css";

const TOTAL = ARCHIVE.length;

type CardProps = {
  product: Product;
  index: number;
  /** Shared swing angle, in degrees, driven by how fast the page is scrolling. */
  swing: MotionValue<number>;
};

/**
 * One piece, pegged to the thread. Its length of thread sags between the two
 * knots either side of it; the peg sits at the lowest point of that sag. The
 * card swings with scroll speed (each at its own strength, like different
 * weights on the same line) and, when you are not scrolling, rocks gently on
 * its own. Its cover draws itself the first time the card comes into view.
 */
function Card({ product, index, swing }: CardProps) {
  const cell = useRef<HTMLLIElement>(null);
  const drawn = useInView(cell, { once: true, amount: 0.3 });

  const strength = 0.7 + (index % 3) * 0.25;
  const rotate = useTransform(swing, (angle) => angle * strength);
  const tone = index % 2 === 0 ? "paper" : "ink";

  return (
    <li
      ref={cell}
      className={styles.cell}
      data-drawn={drawn}
      style={{ "--i": index } as CSSProperties}
    >
      <svg className={styles.thread} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        <path className={styles.threadPath} d="M0 6 Q50 38 100 6" pathLength={1} />
      </svg>

      <m.div className={styles.hang} style={{ rotate, originX: 0.5, originY: 0 }}>
        <span className={styles.peg} aria-hidden="true" />
        <article className={styles.card} data-tone={tone}>
          <div className={styles.art}>
            <span className={styles.no} aria-hidden="true">
              {String(index + 5).padStart(2, "0")}
            </span>
            {product.tag ? <span className={styles.tag}>{product.tag}</span> : null}
            <Cover kind={product.kind} drawn={drawn} className={styles.cover} />
          </div>
          <div className={styles.caption}>
            <p className={styles.format}>{product.format}</p>
            <h3 className={styles.name}>{product.name}</h3>
            <p className={styles.note}>{product.note}</p>
            <p className={styles.price}>{PRICE_PLACEHOLDER}</p>
          </div>
        </article>
      </m.div>
    </li>
  );
}

/**
 * The last section: more of the shop, hung on a single crimson thread. The
 * section is pinned while vertical scrolling pulls the thread sideways, so the
 * whole line passes through the screen. Cards swing with your scroll speed.
 * Under reduced motion nothing is pinned or swung: the line becomes an
 * ordinary sideways-scrolling strip.
 */
export function Archive() {
  const track = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const reach = useRef(0);
  const [distance, setDistance] = useState(0);

  // How far the strip has to travel to bring its last card on screen.
  useEffect(() => {
    const measure = () => {
      const stripEl = strip.current;
      const railEl = rail.current;
      if (!stripEl || !railEl) return;
      const next = Math.max(0, stripEl.scrollWidth - railEl.clientWidth);
      reach.current = next;
      setDistance(next);
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (strip.current) observer.observe(strip.current);
    if (rail.current) observer.observe(rail.current);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, (progress) => -progress * reach.current);

  // Scroll speed becomes a swing: cards trail behind the line as it is pulled.
  const velocity = useVelocity(scrollYProgress);
  const smooth = useSpring(velocity, { stiffness: 110, damping: 26, mass: 0.7 });
  const swing = useTransform(smooth, [-0.6, 0, 0.6], [12, 0, -12], { clamp: true });

  const current = useTransform(scrollYProgress, (progress) =>
    String(Math.min(TOTAL, Math.floor(progress * TOTAL) + 1)).padStart(2, "0"),
  );
  const barScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="archive" className={styles.section} data-tone="dark" aria-labelledby="archive-title">
      <div ref={track} className={styles.track} style={{ height: `calc(100svh + ${distance}px)` }}>
        <div className={styles.stage}>
          <div className={styles.head}>
            <h2 id="archive-title" className={styles.title}>
              more to <em className={styles.em}>hold</em>
            </h2>
            <div className={styles.side}>
              <p className={styles.sub}>
                eight more pieces, hung on the thread so you can see them properly.
              </p>
              <p className={styles.counter} aria-hidden="true">
                <m.span>{current}</m.span>
                <span className={styles.of}> / {String(TOTAL).padStart(2, "0")}</span>
              </p>
            </div>
          </div>

          <div ref={rail} className={styles.rail}>
            <m.ul ref={strip} className={styles.strip} style={{ x }}>
              <li className={styles.lead} aria-hidden="true">
                <svg className={styles.thread} viewBox="0 0 100 40" preserveAspectRatio="none">
                  <path className={styles.leadPath} d="M0 6 H100" />
                </svg>
              </li>

              {ARCHIVE.map((product, index) => (
                <Card key={product.slug} product={product} index={index} swing={swing} />
              ))}

              <li className={styles.endCell}>
                <svg className={styles.thread} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                  <path className={styles.leadPath} d="M0 6 H100" />
                </svg>
                <div className={styles.tail}>
                  <span className={styles.peg} aria-hidden="true" />
                  <p className={styles.tailText}>
                    more on the way, hung up here as they dry.
                  </p>
                </div>
              </li>
            </m.ul>
          </div>

          <div className={styles.bar} aria-hidden="true">
            <m.span className={styles.barFill} style={{ scaleX: barScale }} />
          </div>
        </div>
      </div>
    </section>
  );
}
