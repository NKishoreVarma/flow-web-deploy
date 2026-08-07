"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Buttery smooth scroll (Locomotive-style) via Lenis, integrated with GSAP
// ScrollTrigger so pin+scrub sections read the SMOOTHED scroll position, not the
// raw one. The recommended wiring: Lenis is driven off GSAP's own ticker (single
// rAF for both), and every Lenis scroll frame calls ScrollTrigger.update() so
// scrubbed timelines track the eased position with no lag/drift. Disabled under
// prefers-reduced-motion (ScrollTrigger then just uses native scroll). Fails
// open — any error leaves native scrolling intact.
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;

    gsap.registerPlugin(ScrollTrigger);

    let lenis;
    let onTick;
    try {
      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
      });
      // Keep ScrollTrigger in sync with the eased scroll position.
      lenis.on("scroll", ScrollTrigger.update);
      // Drive Lenis from GSAP's ticker (one rAF loop; ticker time is seconds).
      onTick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    } catch {
      // fail open: native scroll remains
    }

    return () => {
      try {
        if (onTick) gsap.ticker.remove(onTick);
        lenis?.destroy();
      } catch {}
    };
  }, []);

  return null;
}
