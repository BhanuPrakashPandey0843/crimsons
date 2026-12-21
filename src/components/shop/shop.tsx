import { Reveal } from "@/components/motion/reveal";
import { getCatalog, getShopSettings } from "@/lib/shop/catalog";
import { ShopView } from "./shop-view";
import styles from "./shop.module.css";

/**
 * The counter: everything in the shop, with add to bag. Products and settings
 * come from the catalogue seam (lib/shop/catalog.ts), which is what the admin
 * panel will control, so the shelves here change when the studio changes them.
 */
export async function Shop() {
  const [products, settings] = await Promise.all([getCatalog(), getShopSettings()]);

  return (
    <section id="shop" className={styles.section} data-tone="light" aria-labelledby="shop-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <Reveal>
            <h2 id="shop-title" className={styles.title}>
              take it <em className={styles.em}>home</em>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className={styles.sub}>
              everything in the shop, ready when you are. the studio changes these shelves, so
              what hangs here changes too.
            </p>
          </Reveal>
        </div>

        <ShopView products={products} settings={settings} />
      </div>
    </section>
  );
}
