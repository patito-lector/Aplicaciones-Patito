import { useEffect, useRef } from "react";
import { ensureGsap, prefersReducedMotion } from "@/components/motion/gsap";

type Props = {
  image: string;
  imageAlt: string;
  eyebrow: string;
  title: string[];
  subtitle?: string;
};

/** Dark photographic header shared by the inner pages. */
export function PageHero({ image, imageAlt, eyebrow, title, subtitle }: Props) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.to("[data-hero-media]", {
        yPercent: 16,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-carbon text-cream">
      <div data-hero-media className="absolute inset-0 -z-10">
        <img src={image} alt={imageAlt} fetchPriority="high" width={1792} height={1008} className="size-full animate-hero-zoom object-cover" />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-carbon/70 via-carbon/30 to-carbon/85" />
      <div className="mx-auto w-full max-w-[92rem] px-6 pb-16 pt-40 lg:px-10 lg:pb-24">
        <p className="eyebrow animate-fade-up text-linen" style={{ animationDelay: "0.3s" }}>
          {eyebrow}
        </p>
        <h1 aria-label={title.join(" ")} className="mt-6 font-display text-[clamp(2.7rem,8vw,7.5rem)] uppercase leading-[0.92]">
          {title.map((line, li) => (
            <span key={line} aria-hidden="true" className="block overflow-hidden pb-[0.08em]">
              <span className="block animate-word-rise" style={{ animationDelay: `${0.45 + li * 0.14}s` }}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        {subtitle ? (
          <p className="mt-7 max-w-xl animate-fade-up text-base leading-relaxed text-cream/85 md:text-lg" style={{ animationDelay: "0.9s" }}>
            {subtitle}
          </p>
        ) : null}
      </div>
    </section>
  );
}
