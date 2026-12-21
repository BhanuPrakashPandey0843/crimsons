"use client";

import { useCallback, useRef, useState } from "react";
import {
  LazyMotion,
  domAnimation,
  m,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { Wordmark } from "@/components/brand/wordmark";
import { NAV_LINKS } from "@/lib/site";
import { openBag, useBag } from "@/lib/shop/bag-store";
import { useNavTone } from "@/lib/use-nav-tone";
import { MobileMenu } from "./mobile-menu";
import styles from "./site-nav.module.css";

/** Scroll distance, in pixels, after which the bar compacts and takes a ground colour. */
const COMPACT_AFTER = 24;

export function SkipLink() {
  return (
    <a href="#main" className={styles.skip}>
      Skip to content
    </a>
  );
}

export function SiteNav() {
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [compact, setCompact] = useState(false);

  const { scrollY, scrollYProgress } = useScroll();
  const { count: bagCount } = useBag();
  const progressWidth = useTransform(scrollYProgress, (value) => `${value * 100}%`);

  useMotionValueEvent(scrollY, "change", (y) => setCompact(y > COMPACT_AFTER));
  useNavTone(headerRef);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <header
        ref={headerRef}
        className={styles.header}
        data-scrolled={compact}
        data-menu={menuOpen ? "open" : "closed"}
      >
        <div className={styles.bar}>
          <a href="#" className={styles.brand} aria-label="crimson, back to top">
            <Wordmark className={styles.wordmark} />
          </a>

          <nav aria-label="Primary" className={styles.nav}>
            <ul className={styles.list}>
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a className={styles.link} href={link.href}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.bag}
              aria-label={`Bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
              aria-haspopup="dialog"
              onClick={openBag}
            >
              <span>bag</span>
              <m.span
                key={bagCount}
                className={styles.count}
                aria-hidden="true"
                initial={bagCount > 0 ? { scale: 1.7 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {bagCount}
              </m.span>
            </button>

            <button
              ref={toggleRef}
              type="button"
              className={styles.toggle}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className={styles.toggleLabel}>{menuOpen ? "close" : "menu"}</span>
              <span className={styles.toggleMark} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        <m.span className={styles.progress} style={{ width: progressWidth }} aria-hidden="true" />
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </LazyMotion>
  );
}
