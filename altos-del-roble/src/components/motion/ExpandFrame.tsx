import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ensureGsap, prefersReducedMotion } from "./gsap";

/** A rounded, inset window that opens to the full width as it scrolls into place. */
export function ExpandFrame({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: "inset(9% 7% 9% 7% round 28px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 15%", scrub: 0.5 } },
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={cn("will-change-[clip-path]", className)}>
      {children}
    </div>
  );
}
