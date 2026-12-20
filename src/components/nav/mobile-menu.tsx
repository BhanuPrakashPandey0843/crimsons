"use client";

import { useEffect, useRef } from "react";
import { m, useReducedMotion, type Variants } from "motion/react";
import { NAV_LINKS, SITE } from "@/lib/site";
import styles from "./mobile-menu.module.css";

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Full-screen menu for small viewports. The panel opens as a circle that grows
 * from the menu toggle in the top-right corner; the links then rise out of
 * masks, one after another. It is always mounted and made inert while closed,
 * so focus and screen readers never reach it.
 */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const reduce = useReducedMotion();
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    firstLinkRef.current?.focus({ preventScroll: true });

    return () => {
      root.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const panel: Variants = {
    closed: {
      clipPath: "circle(0% at 100% 0%)",
      transition: { duration: reduce ? 0.2 : 0.8, ease: EASE },
    },
    open: {
      clipPath: "circle(150% at 100% 0%)",
      transition: { duration: reduce ? 0.2 : 1.05, ease: EASE },
    },
  };

  const list: Variants = {
    closed: {},
    open: {
      transition: {
        delayChildren: reduce ? 0 : 0.35,
        staggerChildren: reduce ? 0 : 0.075,
      },
    },
  };

  const rise: Variants = {
    closed: { y: "110%" },
    open: { y: "0%", transition: { duration: reduce ? 0.2 : 1.1, ease: EASE } },
  };

  const fade: Variants = {
    closed: { opacity: 0, y: 12 },
    open: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, delay: reduce ? 0 : 0.7, ease: EASE },
    },
  };

  return (
    <m.div
      id="site-menu"
      className={styles.menu}
      variants={panel}
      initial={false}
      animate={open ? "open" : "closed"}
      inert={!open}
    >
      <nav aria-label="Menu">
        <m.ul className={styles.list} variants={list}>
          {NAV_LINKS.map((link, index) => (
            <li key={link.href} className={styles.item}>
              <span className={styles.mask}>
                <m.a
                  ref={index === 0 ? firstLinkRef : undefined}
                  className={styles.link}
                  href={link.href}
                  variants={rise}
                  onClick={onClose}
                >
                  {link.label}
                </m.a>
              </span>
            </li>
          ))}
        </m.ul>
      </nav>

      <m.footer className={styles.foot} variants={fade}>
        <p>{SITE.byline}</p>
        <p>© {SITE.year}</p>
      </m.footer>
    </m.div>
  );
}
