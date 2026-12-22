import { Archive } from "@/components/archive/archive";
import { Edition } from "@/components/edition/edition";
import { SiteFooter } from "@/components/footer/site-footer";
import { Hero } from "@/components/hero/hero";
import { MotionRoot } from "@/components/motion/motion-root";
import { SiteNav, SkipLink } from "@/components/nav/site-nav";
import { Newsletter } from "@/components/newsletter/newsletter";
import { Shop } from "@/components/shop/shop";
import { Statement } from "@/components/statement/statement";

export default function Home() {
  return (
    <>
      <SkipLink />
      <SiteNav />
      <main id="main">
        <Hero />
        <MotionRoot>
          <Statement />
          <Edition />
          <Archive />
          <Shop />
          <Newsletter />
        </MotionRoot>
      </main>
      <MotionRoot>
        <SiteFooter />
      </MotionRoot>
    </>
  );
}
