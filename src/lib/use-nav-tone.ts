"use client";

import { useEffect, type RefObject } from "react";

export type NavTone = "dark" | "light";

/**
 * Keeps the navigation legible over whatever section is beneath it.
 *
 * Sections opt in with `data-tone`: "light" for a premium white ground (the bar
 * switches to crimson ink) or "dark" for a crimson ground (ivory ink). The hook
 * reads the section under the bar's midline and writes the result to the header
 * as `data-tone`. It writes straight to the DOM, so scrolling never re-renders React.
 */
export function useNavTone(headerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const probeY = header.getBoundingClientRect().bottom / 2;
      let tone: NavTone = "dark";

      for (const section of document.querySelectorAll<HTMLElement>("[data-tone]")) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          tone = section.dataset.tone === "light" ? "light" : "dark";
        }
      }

      if (header.dataset.tone !== tone) header.dataset.tone = tone;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [headerRef]);
}
