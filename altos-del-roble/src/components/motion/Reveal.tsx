import { useEffect, useRef, type ReactNode } from "react";
import { ensureGsap, prefersReducedMotion } from "./gsap";

type Props = {
  children: ReactNode;
  className?: string | undefined;
  /** up: rises while fading in. mask: the block is unveiled from the bottom edge. */
  variant?: "up" | "mask";
  delay?: number;
};

/** Reveals its content the first time it scrolls into view. */
export function Reveal({ children, className, variant = "up", delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      const scrollTrigger = { trigger: el, start: "top 88%", once: true };
      if (variant === "mask") {
        gsap.fromTo(
          el,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power3.out", delay, scrollTrigger },
        );
      } else {
        gsap.fromTo(
          el,
          { opacity: 0, y: 44 },
          { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", delay, scrollTrigger },
        );
      }
    });
    return () => ctx.revert();
  }, [variant, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
