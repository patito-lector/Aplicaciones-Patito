import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ensureGsap, prefersReducedMotion } from "@/components/motion/gsap";
import { OakMark } from "@/components/site/OakMark";
import { images } from "@/data/images";

const titleLines = ["El arte de", "vivir el vino."];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      const scrollTrigger = { trigger: el, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-hero-media]", { yPercent: 18, scale: 1.08, ease: "none", scrollTrigger });
      gsap.to("[data-hero-content]", { yPercent: -18, autoAlpha: 0, ease: "none", scrollTrigger });
      gsap.to("[data-hero-shade]", { opacity: 1, ease: "none", scrollTrigger });
    }, el);
    return () => ctx.revert();
  }, []);

  let wordIndex = 0;

  return (
    <section ref={root} className="grain relative isolate h-svh min-h-[40rem] overflow-hidden bg-carbon text-cream">
      <div data-hero-media className="absolute inset-0 -z-20">
        <img
          src={images.hero}
          alt="Viñedos al atardecer con la casona de la viña y la cordillera de los Andes al fondo"
          fetchPriority="high"
          width={1792}
          height={1008}
          className="size-full animate-hero-zoom object-cover"
        />
      </div>
      <div className="absolute inset-0 -z-10 animate-fade-in bg-linear-to-b from-carbon/60 via-carbon/20 to-carbon/85" />
      <div data-hero-shade className="absolute inset-0 -z-10 bg-carbon opacity-0" />

      <div data-hero-content className="mx-auto flex h-full max-w-[92rem] flex-col justify-end px-6 pb-28 lg:px-10 lg:pb-32">
        <div className="flex animate-fade-in items-center gap-4 text-linen" style={{ animationDelay: "0.5s", animationDuration: "2.4s" }}>
          <OakMark className="size-10" />
          <p className="eyebrow">Viña boutique · Valle de Colchagua</p>
        </div>

        <h1 aria-label="El arte de vivir el vino." className="mt-6 font-display text-[clamp(3.1rem,11vw,10.5rem)] uppercase leading-[0.88]">
          {titleLines.map((line) => (
            <span key={line} aria-hidden="true" className="block">
              {line.split(" ").map((word) => {
                const delay = 0.9 + wordIndex++ * 0.13;
                return (
                  <span key={word} className="mr-[0.2em] inline-block overflow-hidden pb-[0.1em] align-bottom last:mr-0">
                    <span className="inline-block animate-word-rise" style={{ animationDelay: `${delay}s` }}>
                      {word}
                    </span>
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <p className="max-w-xl animate-fade-up text-base leading-relaxed text-cream/90 md:text-lg" style={{ animationDelay: "1.9s" }}>
            Descubre la esencia de nuestros viñedos, vinos de autor y experiencias entre montañas, barricas y atardeceres.
          </p>
          <div className="flex animate-fade-up flex-col gap-3 sm:flex-row" style={{ animationDelay: "2.15s" }}>
            <Link to="/nuestra-vina" className="btn border border-cream/70 text-cream hover:bg-cream hover:text-carbon">
              Descubrir la viña
            </Link>
            <Link to="/contacto" className="btn bg-cream text-carbon hover:bg-terracotta hover:text-cream">
              Reservar experiencia
            </Link>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex animate-fade-in items-center justify-center gap-4 text-cream/80" style={{ animationDelay: "2.6s" }}>
        <span className="relative block h-10 w-px overflow-hidden bg-cream/25">
          <span className="absolute inset-0 animate-scroll-dot bg-cream" />
        </span>
        <span className="text-[0.62rem] font-medium uppercase tracking-[0.34em]">Scroll to explore ↓</span>
      </div>
    </section>
  );
}
