import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { ensureGsap, prefersReducedMotion } from "./gsap";

type Props = {
  /** One entry per line of the headline. */
  lines: string[];
  as?: "h1" | "h2" | "h3";
  className?: string;
};

/** Editorial headline whose words rise into place when it enters the screen. */
export function SplitHeading({ lines, as: Tag = "h2", className }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-word]"),
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1.15,
          ease: "power4.out",
          stagger: 0.07,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        },
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <Tag ref={ref} aria-label={lines.join(" ")} className={cn("font-display uppercase", className)}>
      {lines.map((line) => (
        <span key={line} aria-hidden="true" className="block">
          {line.split(" ").map((word, i) => (
            <span key={`${word}-${i}`} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0">
              <span data-word className="inline-block will-change-transform">
                {word}
              </span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
