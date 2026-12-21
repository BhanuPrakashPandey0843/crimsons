"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type PointerEvent,
} from "react";
import {
  animate,
  m,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Cover } from "@/components/art/covers";
import { EMAIL_PATTERN, subscribe } from "@/lib/newsletter";
import { NEWSLETTER } from "@/lib/site";
import { Envelope } from "./envelope";
import styles from "./newsletter.module.css";

export type NewsletterStat = { value: number; label: string };

type Phase = "idle" | "sending" | "sent";

const MESSAGES = {
  invalid: "that doesn't look like an email address yet. have a look for typos.",
  not_configured:
    "sign-ups aren't switched on yet, so we haven't saved your address. please try again soon.",
  failed: "something went wrong on our side. your address is still here, so try again in a moment.",
} as const;

/** A number that counts up from zero the first time it scrolls into view. */
function Stat({ value, label, delay }: NewsletterStat & { delay: number }) {
  const node = useRef<HTMLSpanElement>(null);
  const seen = useInView(node, { once: true, amount: 0.8 });
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = node.current;
    if (!seen || reduce || !el) return;
    el.textContent = "0";
    const controls = animate(0, value, {
      duration: 1.8,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        el.textContent = String(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [seen, reduce, value, delay]);

  return (
    <div className={styles.stat}>
      <span ref={node} className={styles.statValue}>
        {value}
      </span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  );
}

type NewsletterPostProps = {
  stats: readonly NewsletterStat[];
};

/**
 * The whole section: heading, form, a strip of live numbers from the shop, and
 * the 3D envelope that answers the form. The envelope opens while the email
 * field is in use, shakes on a mistake, and seals itself once a sign-up lands.
 *
 * Motion: the envelope tilts toward the pointer (springs), eases in as the
 * section scrolls into view, and turns a little as it scrolls past. Touch
 * devices, which have no pointer to follow, get the scroll turn alone. Under
 * reduced motion none of this runs and the envelope is simply shown.
 */
export function NewsletterPost({ stats }: NewsletterPostProps) {
  const reduce = useReducedMotion() === true;

  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const shake = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [focused, setFocused] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);

  const seen = useInView(scene, { once: true, amount: 0.25 });

  /* ---------- Pointer tilt, scroll entrance ---------- */

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const springX = useSpring(pointerX, { stiffness: 90, damping: 18, mass: 0.6 });
  const springY = useSpring(pointerY, { stiffness: 90, damping: 18, mass: 0.6 });

  const { scrollYProgress: arrive } = useScroll({
    target: section,
    offset: ["start 95%", "start 35%"],
  });
  const { scrollYProgress: pass } = useScroll({
    target: section,
    offset: ["start end", "end start"],
  });

  const rotateX = useTransform([springY, arrive], (values: number[]) => {
    const [y, entered] = values;
    return (0.5 - y) * 18 + (1 - entered) * 52;
  });
  const rotateY = useTransform([springX, pass], (values: number[]) => {
    const [x, passed] = values;
    return (x - 0.5) * 28 + (0.5 - passed) * 24;
  });
  const riseY = useTransform(arrive, [0, 1], [90, 0]);
  const riseOpacity = useTransform(arrive, [0, 0.55], [0, 1]);

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (reduce || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width);
    pointerY.set((event.clientY - rect.top) / rect.height);
  }

  function handlePointerLeave() {
    pointerX.set(0.5);
    pointerY.set(0.5);
  }

  /* ---------- Form ---------- */

  function nudge() {
    if (reduce) return;
    shake.current?.animate(
      [
        { transform: "translateX(0) rotate(0deg)" },
        { transform: "translateX(-14px) rotate(-1.6deg)" },
        { transform: "translateX(11px) rotate(1.2deg)" },
        { transform: "translateX(-7px) rotate(-0.7deg)" },
        { transform: "translateX(3px) rotate(0.3deg)" },
        { transform: "translateX(0) rotate(0deg)" },
      ],
      { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
    if (error) setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === "sending") return;

    const address = email.trim();
    if (!EMAIL_PATTERN.test(address)) {
      setError(MESSAGES.invalid);
      input.current?.focus();
      nudge();
      return;
    }

    setError(null);
    setPhase("sending");
    const result = await subscribe(address, company);

    if (result.ok) {
      setPhase("sent");
      setEmail("");
      return;
    }

    setPhase("idle");
    setError(MESSAGES[result.reason]);
    nudge();
  }

  function postAnother() {
    setPhase("idle");
    setError(null);
    requestAnimationFrame(() => input.current?.focus());
  }

  const sent = phase === "sent";
  const open = !sent && (focused || email.length > 0);

  return (
    <section
      ref={section}
      id="letter"
      className={styles.section}
      data-tone="dark"
      aria-labelledby="letter-title"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className={styles.inner}>
        <div className={styles.headArea}>
          <h2 id="letter-title" className={styles.title}>
            the <em className={styles.em}>letter</em>
          </h2>
          <p className={styles.lede}>{NEWSLETTER.lede}</p>
        </div>

        <div className={styles.sceneArea}>
          <div ref={scene} className={styles.scene}>
            <m.div
              className={styles.rise}
              style={reduce ? undefined : { y: riseY, opacity: riseOpacity }}
            >
              <div ref={shake} className={styles.shake}>
                <div className={styles.float}>
                  <div className={styles.stage3d}>
                    <m.div
                      className={styles.world}
                      style={reduce ? undefined : { rotateX, rotateY }}
                    >
                      <span className={styles.orbit} aria-hidden="true" />

                      <div className={`${styles.satellite} ${styles.satelliteBook}`} aria-hidden="true">
                        <Cover kind="book" drawn={seen || reduce} />
                      </div>

                      <Envelope
                        open={open}
                        sent={sent}
                        title={NEWSLETTER.title}
                        promises={NEWSLETTER.promises}
                        cadence={NEWSLETTER.cadence}
                      />

                      <div className={`${styles.satellite} ${styles.satellitePrint}`} aria-hidden="true">
                        <Cover kind="print" drawn={seen || reduce} />
                      </div>
                    </m.div>
                  </div>
                </div>
              </div>
            </m.div>
            <span className={styles.floor} aria-hidden="true" />
          </div>
        </div>

        <div className={styles.formArea}>
          {sent ? (
            <div className={styles.thanks} role="status">
              <svg className={styles.thanksMark} viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="21" />
                <path d="M14 25 L21 32 L34 17" />
              </svg>
              <p className={styles.thanksTitle}>you&rsquo;re on the list.</p>
              <p className={styles.thanksText}>
                your first letter is on its way. it will arrive from the studio, sealed in crimson.
              </p>
              <button type="button" className={styles.again} onClick={postAnother}>
                post another
              </button>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <label className={styles.label} htmlFor="letter-email">
                your email
              </label>

              <div className={styles.field} data-invalid={Boolean(error)}>
                <input
                  ref={input}
                  id="letter-email"
                  className={styles.input}
                  type="email"
                  name="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="name@example.com"
                  required
                  value={email}
                  onChange={handleChange}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "letter-hint letter-status" : "letter-hint"}
                />
                <button type="submit" className={styles.send} disabled={phase === "sending"}>
                  {phase === "sending" ? "sealing" : "join the letter"}
                </button>
              </div>

              {/* Honeypot: hidden from people and from assistive technology. */}
              <input
                className={styles.honey}
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
              />

              <p id="letter-hint" className={styles.hint}>
                {NEWSLETTER.cadence} leave any time, in one click.
              </p>
              <p id="letter-status" className={styles.error} role="status" aria-live="polite">
                {error ?? ""}
              </p>
            </form>
          )}
        </div>

        {stats.length > 0 ? (
          <div className={styles.statsArea}>
            <p className={styles.statsTitle}>on the counter right now</p>
            <div className={styles.stats}>
              {stats.map((stat, index) => (
                <Stat key={`${stat.label}-${stat.value}`} {...stat} delay={index * 0.12} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
