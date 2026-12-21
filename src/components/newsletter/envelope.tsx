import type { CSSProperties } from "react";
import styles from "./newsletter.module.css";

type EnvelopeProps = {
  /** The flap is back and the letter is pulled up. */
  open: boolean;
  /** The letter has gone back in, the flap is shut and the seal is stamped. */
  sent: boolean;
  title: string;
  promises: readonly string[];
  cadence: string;
};

/**
 * An envelope made of real layers in 3D space, from back to front:
 *   back panel (z 0) -> letter (z 2-3) -> front pocket (z 4) -> flap (z 5, or
 *   behind the letter when open) -> seal (z 8).
 * The flap is hinged along its top edge and has two faces: ivory outside and a
 * crimson lining that shows once it swings back. Opening runs flap first, then
 * letter; sending runs the other way round, then the seal stamps. All of it is
 * CSS transitions keyed off data-open and data-sent, so it stays cheap.
 *
 * The decorative parts are hidden from assistive technology. The letter is not:
 * its list is real content that the visible form sits beside.
 */
export function Envelope({ open, sent, title, promises, cadence }: EnvelopeProps) {
  return (
    <div className={styles.envelope} data-open={open} data-sent={sent}>
      <div className={styles.back} aria-hidden="true" />

      <div className={styles.letter}>
        <div className={styles.letterHead}>
          <p className={styles.letterTitle}>{title}</p>
          <span className={styles.letterNo} aria-hidden="true">
            no. 01
          </span>
        </div>
        <span className={styles.letterRule} aria-hidden="true" />
        <ul className={styles.letterList}>
          {promises.map((promise, index) => (
            <li key={promise} style={{ "--i": index } as CSSProperties}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8.5 L6.5 12 L13 4.5" />
              </svg>
              {promise}
            </li>
          ))}
        </ul>
        <p className={styles.letterFoot}>{cadence}</p>
      </div>

      {/* Front pocket: the whole face except the V the flap covers. */}
      <div className={styles.front} aria-hidden="true">
        <svg viewBox="0 0 300 200" fill="none">
          <polygon points="0,0 150,100 300,0 300,200 0,200" className={styles.frontFill} />
          <path d="M0 200 L150 100 L300 200" className={styles.fold} />
          {/* address lines */}
          <path d="M34 150 H118 M34 166 H92 M34 182 H108" className={styles.address} />
          {/* a postage stamp, perforated */}
          <rect x="238" y="118" width="42" height="50" className={styles.stamp} />
          <circle cx="259" cy="140" r="9" className={styles.stampMark} />
          <path d="M248 158 H270" className={styles.stampMark} />
        </svg>
      </div>

      <div className={styles.flap} aria-hidden="true">
        <div className={`${styles.flapFace} ${styles.flapOutside}`}>
          <svg viewBox="0 0 300 100" preserveAspectRatio="none">
            <polygon points="0,0 150,100 300,0" className={styles.flapOutsideFill} />
          </svg>
        </div>
        <div className={`${styles.flapFace} ${styles.flapLining}`}>
          <svg viewBox="0 0 300 100" preserveAspectRatio="none">
            <polygon points="0,0 150,100 300,0" className={styles.flapLiningFill} />
            <polygon points="22,8 150,88 278,8" className={styles.flapStitch} />
          </svg>
        </div>
      </div>

      <span className={styles.seal} aria-hidden="true">
        <span className={styles.sealRing} />
        <span className={styles.sealMark}>c</span>
      </span>
    </div>
  );
}
