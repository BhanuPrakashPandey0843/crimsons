import type { Ref } from "react";
import styles from "./stepper.module.css";

type StepperProps = {
  qty: number;
  /** The most that can be held. The plus button is disabled at this number. */
  max: number;
  /** The piece's name, so screen readers hear what each button changes. */
  name: string;
  onInc: () => void;
  onDec: () => void;
  /** Words after the number, for example "in your bag". Leave out for the bare number. */
  caption?: string;
  size?: "wide" | "compact";
  /** Lets a parent move focus here after the stepper takes the add button's place. */
  plusRef?: Ref<HTMLButtonElement>;
};

/**
 * A quantity control drawn in hairlines. The minus button at one removes the
 * piece, so the same control serves the card and the bag.
 */
export function Stepper({
  qty,
  max,
  name,
  onInc,
  onDec,
  caption,
  size = "wide",
  plusRef,
}: StepperProps) {
  return (
    <div className={styles.stepper} data-size={size} role="group" aria-label={`quantity of ${name}`}>
      <button
        type="button"
        className={styles.step}
        onClick={onDec}
        aria-label={`remove one ${name}`}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M1.5 6H10.5" />
        </svg>
      </button>

      <p className={styles.count} aria-live="polite" aria-atomic="true">
        <span className={styles.num}>{qty}</span>
        {caption ? <span className={styles.caption}>{caption}</span> : null}
      </p>

      <button
        ref={plusRef}
        type="button"
        className={styles.step}
        onClick={onInc}
        disabled={qty >= max}
        aria-label={`add one ${name}`}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M1.5 6H10.5M6 1.5V10.5" />
        </svg>
      </button>
    </div>
  );
}
