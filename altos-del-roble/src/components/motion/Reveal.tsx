import { useEffect, useRef, type ReactNode } from "react";
import { ensureGsap, prefersReducedMotion } from "./gsap";

type Props = {
  children: ReactNode;
  className?: string | undefined;
  /**
   * up: rises while fading in. mask: unveiled from the bottom edge while it settles from a slight zoom.
   * left / right: wiped open from that side. zoom: grows from a smaller, rounded card.
   * tilt: swings up from a backward tilt, as if laid on the table.
   */
  variant?: "up" | "mask" | "left" | "right" | "zoom" | "tilt";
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
      const ease = "power3.out";
      if (variant === "mask") {
        gsap.fromTo(
          el,
          { clipPath: "inset(100% 0% 0% 0%)", scale: 1.12 },
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.6, ease: "power4.out", delay, scrollTrigger },
        );
      } else if (variant === "left" || variant === "right") {
        const from = variant === "left" ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
        gsap.fromTo(
          el,
          { clipPath: from, xPercent: variant === "left" ? -6 : 6 },
          { clipPath: "inset(0% 0% 0% 0%)", xPercent: 0, duration: 1.5, ease: "power4.inOut", delay, scrollTrigger },
        );
      } else if (variant === "zoom") {
        gsap.fromTo(
          el,
          { clipPath: "inset(12% 12% 12% 12% round 24px)", scale: 0.92, opacity: 0.4 },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1, opacity: 1, duration: 1.4, ease, delay, scrollTrigger },
        );
      } else if (variant === "tilt") {
        gsap.set(el, { transformPerspective: 1100, transformOrigin: "50% 100%" });
        gsap.fromTo(
          el,
          { rotateX: 32, y: 90, opacity: 0 },
          { rotateX: 0, y: 0, opacity: 1, duration: 1.35, ease, delay, scrollTrigger },
        );
      } else {
        gsap.fromTo(el, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 1.2, ease, delay, scrollTrigger });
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
