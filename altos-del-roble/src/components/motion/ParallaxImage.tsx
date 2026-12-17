import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { ensureGsap, prefersReducedMotion } from "./gsap";

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** How far the photo travels inside its frame, in percent. */
  strength?: number;
  priority?: boolean;
  width?: number;
  height?: number;
};

/** A photo that drifts inside its frame as the page scrolls. */
export function ParallaxImage({ src, alt, className, strength = 10, priority = false, width = 1600, height = 1000 }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!frame.current || !img.current || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        img.current,
        { yPercent: -strength, scale: 1.24 },
        {
          yPercent: strength,
          scale: 1.24,
          ease: "none",
          scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
    return () => ctx.revert();
  }, [strength]);

  return (
    <div ref={frame} className={cn("overflow-hidden bg-wood/15", className)}>
      <img
        ref={img}
        src={src}
        alt={alt}
        width={width}
        height={height}
        {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        decoding="async"
        className="size-full object-cover will-change-transform"
      />
    </div>
  );
}
