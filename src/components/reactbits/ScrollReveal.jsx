"use client";

// Vendored from React Bits (reactbits.dev) — TextAnimations/ScrollReveal.
// Adapted for Next app router: "use client", ScrollTrigger registered inside
// the effect, opinionated typography removed (pass styling via textClassName).
// Word-by-word blur + opacity reveal tied to scroll.
import { useEffect, useRef, useMemo } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const ScrollReveal = ({
  children,
  enableBlur = true,
  baseOpacity = 0.12,
  baseRotation = 2,
  blurStrength = 4,
  containerClassName = "",
  textClassName = "",
  rotationEnd = "bottom bottom",
  wordAnimationEnd = "bottom bottom",
}) => {
  const containerRef = useRef(null);

  const splitText = useMemo(() => {
    const text = typeof children === "string" ? children : "";
    return text.split(/(\s+)/).map((word, index) => {
      if (word.match(/^\s+$/)) return word;
      return (
        <span className="word" key={index}>
          {word}
        </span>
      );
    });
  }, [children]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = containerRef.current;
    if (!el) return;

    const rotationTween = gsap.fromTo(
      el,
      { transformOrigin: "0% 50%", rotate: baseRotation },
      {
        ease: "none",
        rotate: 0,
        scrollTrigger: { trigger: el, start: "top bottom", end: rotationEnd, scrub: true },
      }
    );

    const wordElements = el.querySelectorAll(".word");

    const opacityTween = gsap.fromTo(
      wordElements,
      { opacity: baseOpacity, willChange: "opacity" },
      {
        ease: "none",
        opacity: 1,
        stagger: 0.05,
        scrollTrigger: { trigger: el, start: "top bottom-=20%", end: wordAnimationEnd, scrub: true },
      }
    );

    let blurTween;
    if (enableBlur) {
      blurTween = gsap.fromTo(
        wordElements,
        { filter: `blur(${blurStrength}px)` },
        {
          ease: "none",
          filter: "blur(0px)",
          stagger: 0.05,
          scrollTrigger: { trigger: el, start: "top bottom-=20%", end: wordAnimationEnd, scrub: true },
        }
      );
    }

    return () => {
      rotationTween.scrollTrigger?.kill();
      rotationTween.kill();
      opacityTween.scrollTrigger?.kill();
      opacityTween.kill();
      blurTween?.scrollTrigger?.kill();
      blurTween?.kill();
    };
  }, [enableBlur, baseRotation, baseOpacity, rotationEnd, wordAnimationEnd, blurStrength]);

  return (
    <h2 ref={containerRef} className={`scroll-reveal ${containerClassName}`}>
      <span className={`scroll-reveal-text ${textClassName}`}>{splitText}</span>
    </h2>
  );
};

export default ScrollReveal;
