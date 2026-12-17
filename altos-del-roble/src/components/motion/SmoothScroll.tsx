import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import type Lenis from "lenis";
import { ensureGsap, prefersReducedMotion } from "./gsap";

/**
 * Smooth scrolling for mouse and trackpad. Touch devices and visitors who prefer
 * reduced motion keep the browser's native scrolling.
 */
export function SmoothScroll() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    const { gsap, ScrollTrigger } = ensureGsap();
    let cancelled = false;
    let tick: ((time: number) => void) | undefined;

    void import("lenis").then(({ default: LenisClass }) => {
      if (cancelled) return;
      const lenis = new LenisClass({ duration: 1.15, smoothWheel: true });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis.raf(time * 1000);
      // First in the ticker, so anything drawn from the scroll position this frame sees where Lenis put it.
      gsap.ticker.add(tick, false, true);
      gsap.ticker.lagSmoothing(0);
    });

    return () => {
      cancelled = true;
      if (tick) gsap.ticker.remove(tick);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // A new page has a new height: go to the top and re-measure every scroll animation.
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    const id = window.setTimeout(() => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(window.scrollY, { immediate: true, force: true });
      }
      ensureGsap().ScrollTrigger.refresh();
    }, 250);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
