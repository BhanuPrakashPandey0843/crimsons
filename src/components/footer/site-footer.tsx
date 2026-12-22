import { Reveal } from "@/components/motion/reveal";
import { FOOTER, SITE, type FooterLink } from "@/lib/site";
import { BackToTop } from "./back-to-top";
import { Hoop } from "./hoop";
import { OutlineWordmark } from "./outline-wordmark";
import { Stickers } from "./stickers";
import styles from "./footer.module.css";

/** A column of links. A link with no address yet is shown as quiet text with "soon". */
function LinkGroup({ title, links }: { title: string; links: readonly FooterLink[] }) {
  return (
    <nav aria-label={title} className={styles.group}>
      <h3 className={styles.groupTitle}>{title}</h3>
      <ul className={styles.links}>
        {links.map((link) => (
          <li key={link.label}>
            {link.href ? (
              <a className={styles.link} href={link.href}>
                {link.label}
              </a>
            ) : (
              <span className={styles.linkQuiet}>
                {link.label}
                <span className={styles.soon}>soon</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The footer, built to be played with: an embroidery hoop you can sew in, a
 * scatter of stickers you can drag, a list of what is on the desk this week,
 * and the brand name outlined across the bottom edge, filling in letter by
 * letter as you point at it. Copy lives in FOOTER (lib/site.ts). Wrap this in
 * a MotionRoot, as the reveal and the wordmark use the shared motion setup.
 */
export function SiteFooter() {
  return (
    <footer className={styles.footer} data-tone="light">
      <div className={styles.main}>
        <div className={styles.top2}>
          <Reveal>
            <h2 className={styles.headline}>
              stay a <em className={styles.em}>while</em>
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p className={styles.note}>{FOOTER.note}</p>
          </Reveal>
        </div>

        <div className={styles.body}>
          <Hoop />

          <div className={styles.cols}>
            <LinkGroup title="wander" links={FOOTER.wander} />
            <LinkGroup title="help" links={FOOTER.help} />
            <LinkGroup title="follow" links={FOOTER.follow} />

            <section className={styles.desk} aria-labelledby="footer-desk">
              <h3 id="footer-desk" className={styles.groupTitle}>
                on the desk this week
              </h3>
              <dl className={styles.deskList}>
                {FOOTER.desk.map((item) => (
                  <div key={item.label} className={styles.deskRow}>
                    <dt className={styles.deskLabel}>{item.label}</dt>
                    <dd className={styles.deskValue}>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </div>

        <Stickers />
      </div>

      <OutlineWordmark text={SITE.name} />

      <div className={styles.bar}>
        <p className={styles.copy}>
          &copy; {SITE.year} {SITE.name} {SITE.byline}. all rights reserved.
        </p>
        <BackToTop />
      </div>
    </footer>
  );
}
