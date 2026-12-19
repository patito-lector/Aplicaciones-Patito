import { useEffect, useRef, type ReactNode } from "react";
import { ensureGsap, prefersReducedMotion } from "./gsap";

type Props = {
  children: ReactNode;
  className?: string | undefined;
  /** Drift across the screen, in % of its own height: negative rises faster than the page. */
  speed?: number;
  /** Slight turn while drifting, in degrees. */
  rotate?: number;
};

/** Moves its content at its own pace while scrolling, so neighbouring blocks separate in depth. */
export function Depth({ children, className, speed = -10, rotate = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: -speed / 2, rotate: -rotate / 2 },
        { yPercent: speed / 2, rotate: rotate / 2, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } },
      );
    });
    return () => ctx.revert();
  }, [speed, rotate]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
