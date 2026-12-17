import { useEffect, useRef } from "react";
import { ensureGsap, prefersReducedMotion } from "./gsap";

/** A figure that counts up the first time it is seen. */
export function StatCounter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const counter = { v: 0 };
    const ctx = gsap.context(() => {
      gsap.to(counter, {
        v: value,
        duration: 2,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onStart: () => {
          el.textContent = "0";
        },
        onUpdate: () => {
          el.textContent = String(Math.round(counter.v));
        },
      });
    });
    return () => {
      ctx.revert();
      el.textContent = String(value);
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}
