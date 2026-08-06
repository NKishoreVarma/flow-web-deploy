"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// Buttery smooth scroll (Locomotive-style) via Lenis. Lenis lerps the real
// window scroll position, so position:sticky sections and the rAF scroll driver
// (which reads window.scrollY on native scroll events) keep working unchanged.
// Disabled under prefers-reduced-motion. Fails open — any error just leaves
// native scrolling intact.
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;

    let lenis;
    let raf;
    try {
      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
      });
      const loop = (time) => {
        lenis.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    } catch {
      // fail open: native scroll remains
    }

    return () => {
      cancelAnimationFrame(raf);
      try {
        lenis?.destroy();
      } catch {}
    };
  }, []);

  return null;
}
