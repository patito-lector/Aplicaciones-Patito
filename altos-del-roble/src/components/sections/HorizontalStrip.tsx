import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ensureGsap, prefersReducedMotion } from "@/components/motion/gsap";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { gallery } from "@/data/gallery";
import { cn } from "@/lib/utils";

const picks = [0, 2, 9, 4, 12, 6, 7].flatMap((i) => {
  const item = gallery[i];
  return item ? [item] : [];
});

/** A row of photographs that travels sideways as the page scrolls. */
export function HorizontalStrip() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-track]",
        { x: () => window.innerWidth * 0.12 },
        {
          x: () => {
            const track = el.querySelector<HTMLElement>("[data-track]");
            return track ? -(track.scrollWidth - window.innerWidth * 0.88) : 0;
          },
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="overflow-hidden bg-background py-24 md:py-36">
      <div className="mx-auto grid max-w-[92rem] gap-6 px-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end lg:px-10">
        <div>
          <p className="eyebrow text-terracotta">Galería</p>
          <SplitHeading lines={["El universo", "de la viña."]} className="mt-6 text-[clamp(2.8rem,8vw,7rem)] text-burgundy" />
        </div>
        <Link to="/galeria" className="btn border border-burgundy text-burgundy hover:bg-burgundy hover:text-cream">
          Recorrer la galería
        </Link>
      </div>
      <div className="mt-14 overflow-x-auto md:mt-20 md:overflow-visible">
        <div data-track className="flex w-max items-end gap-4 px-6 will-change-transform md:gap-8">
          {picks.map((item, i) => (
            <figure key={item.src} className={cn("shrink-0", i % 2 === 1 && "md:mb-16")}>
              <div className={cn("overflow-hidden", i % 3 === 0 ? "h-[52vw] w-[70vw] md:h-[30vw] md:w-[42vw]" : "h-[62vw] w-[48vw] md:h-[34vw] md:w-[25vw]")}>
                <img src={item.src} alt={item.alt} loading="lazy" decoding="async" width={1200} height={900} className="size-full object-cover" />
              </div>
              <figcaption className="eyebrow mt-4 text-muted-foreground">{item.category}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
