import { Reveal } from "@/components/motion/reveal";
import { PRODUCTS } from "@/lib/site";
import { ProductCard } from "./product-card";
import styles from "./edition.module.css";

/**
 * The shelf: diaries, books, art and desk things on a white ground. The nav
 * reads data-tone="light" and switches to crimson ink while this section is
 * under it.
 */
export function Edition() {
  return (
    <section
      id="edition"
      className={styles.section}
      data-tone="light"
      aria-labelledby="edition-title"
    >
      <div className={styles.inner}>
        <div className={styles.head}>
          <Reveal>
            <h2 id="edition-title" className={styles.title}>
              the <em className={styles.em}>edition</em>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className={styles.sub}>
              diaries, books, art and a few small things for the desk. made slowly, in one crimson.
            </p>
          </Reveal>
        </div>

        <ul className={styles.grid}>
          {PRODUCTS.map((product, index) => (
            <li key={product.slug} className={styles.item}>
              <ProductCard product={product} index={index} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
