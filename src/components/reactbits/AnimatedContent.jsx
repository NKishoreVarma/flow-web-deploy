"use client";

// Vendored from React Bits (reactbits.dev) — Animations/AnimatedContent.
// Adapted for Next app router: "use client", ScrollTrigger registered inside
// the effect (SSR-safe). Generic scroll-triggered reveal wrapper.
import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const AnimatedContent = ({
  children,
  distance = 60,
  direction = "vertical",
  reverse = false,
  duration = 0.9,
  ease = "power3.out",
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  threshold = 0.15,
  delay = 0,
  className = "",
  ...props
}) => {
  const ref = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el) return;

    // Reduced motion: reveal in place, no scroll-triggered movement.
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      el.style.visibility = "visible";
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    const axis = direction === "horizontal" ? "x" : "y";
    const offset = reverse ? -distance : distance;
    const startPct = (1 - threshold) * 100;

    gsap.set(el, {
      [axis]: offset,
      scale,
      opacity: animateOpacity ? initialOpacity : 1,
      visibility: "visible",
    });

    const tween = gsap.to(el, {
      [axis]: 0,
      scale: 1,
      opacity: 1,
      duration,
      ease,
      delay,
      scrollTrigger: {
        trigger: el,
        start: `top ${startPct}%`,
        once: true,
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [
    distance,
    direction,
    reverse,
    duration,
    ease,
    initialOpacity,
    animateOpacity,
    scale,
    threshold,
    delay,
  ]);

  return (
    <div ref={ref} className={className} style={{ visibility: "hidden" }} {...props}>
      {children}
    </div>
  );
};

export default AnimatedContent;
