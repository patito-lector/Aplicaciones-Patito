import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { ensureGsap, prefersReducedMotion } from "./gsap";

type Props = {
  words: string[];
  /** 1 travels left as you scroll down, -1 travels right. */
  direction?: 1 | -1;
  className?: string;
};

/** A band of oversized words that slides with the scroll and leans with how fast you scroll. */
export function ScrollMarquee({ words, direction = 1, className }: Props) {
  const band = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = band.current;
    const row = track.current;
    if (!el || !row || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      const skew = gsap.quickTo(row, "skewX", { duration: 0.5, ease: "power3.out" });
      gsap.fromTo(
        row,
        { xPercent: direction === 1 ? 0 : -30 },
        {
          xPercent: direction === 1 ? -30 : 0,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.4,
            onUpdate: (self) => skew(gsap.utils.clamp(-12, 12, (self.getVelocity() / -260) * direction)),
          },
        },
      );
    });
    return () => ctx.revert();
  }, [direction]);

  const items = [...words, ...words, ...words];
  return (
    <div ref={band} aria-hidden="true" className={cn("overflow-hidden py-10 md:py-16", className)}>
      <div ref={track} className="flex w-max items-center gap-[0.35em] whitespace-nowrap font-display text-[clamp(3.5rem,11vw,10rem)] uppercase leading-none will-change-transform">
        {items.map((word, i) => (
          <span key={i} className="flex items-center gap-[0.35em]">
            <span className={i % 2 ? "text-transparent [-webkit-text-stroke:1px_currentColor]" : undefined}>{word}</span>
            <span className="text-[0.35em] text-terracotta">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
