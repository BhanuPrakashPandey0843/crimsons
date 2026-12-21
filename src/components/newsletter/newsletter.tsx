import { getCatalog } from "@/lib/shop/catalog";
import { NewsletterPost, type NewsletterStat } from "./post";

/**
 * The newsletter. The numbers in its strip come from the live catalogue, so
 * they move when the studio changes the shelves: nothing here is typed in by
 * hand. Zero counts are left out, so the strip never boasts about nothing.
 */
export async function Newsletter() {
  const products = await getCatalog();

  const kinds = new Set(products.map((product) => product.kind)).size;
  const arrivingSoon = products.filter((product) => product.comingSoon).length;
  const almostGone = products.filter(
    (product) => !product.comingSoon && product.stock > 0 && product.stock <= 5,
  ).length;
  const fresh = products.filter((product) => product.tag === "new").length;

  const candidates: NewsletterStat[] = [
    { value: products.length, label: "pieces on the counter" },
    { value: kinds, label: "kinds of making" },
    { value: arrivingSoon, label: "arriving soon" },
    { value: almostGone, label: "almost gone" },
    { value: fresh, label: "new this season" },
  ];

  const stats = candidates.filter((stat) => stat.value > 0).slice(0, 3);

  return <NewsletterPost stats={stats} />;
}
