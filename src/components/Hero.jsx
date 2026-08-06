"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";

// Gradient Hero (FLOW's own take on the Supaste treatment): a full-bleed
// vertical sapphire gradient — deep at top, lightening toward the off-white
// site below so the hand-off into ToolConvergence is seamless. Mixed-weight
// headline (Fraunces SemiBold "FLOW" + Fraunces italic tagline). All chrome
// adapted to light-on-dark. This bold Hero is intentional contrast against the
// quiet off-white rest of the site — the gradient does NOT continue past here.
export default function Hero() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      const ctx = gsap.context(() => {
        gsap.set([".hero-fade", ".scroll-cue"], { opacity: 1, y: 0 });
        gsap.set(".tagline-word", { opacity: 1, yPercent: 0 });
      }, rootRef);
      return () => ctx.revert();
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-fade",
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", stagger: 0.12, delay: 0.2 }
      );
      gsap.fromTo(
        ".tagline-word",
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.07, delay: 0.55 }
      );
      gsap.fromTo(
        ".scroll-cue",
        { opacity: 0 },
        { opacity: 1, duration: 1, delay: 1.4, ease: "power1.out" }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const tagline = "The Operating System for Work.".split(" ");

  return (
    <section
      ref={rootRef}
      className="relative h-screen w-full overflow-hidden flex flex-col items-center justify-center px-6"
    >
      {/* Full-bleed sapphire gradient — deep top → light bottom (blends into
          the off-white site below). Sits above the fixed particle field. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-0"
        style={{
          background:
            "linear-gradient(180deg, #16306f 0%, #22439f 42%, #2547b8 60%, #7f95d9 82%, #eef1f9 100%)",
        }}
      />
      {/* soft top glow for depth */}
      <div
        aria-hidden
        className="absolute inset-0 -z-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% -10%, rgba(120,150,255,0.45), transparent 60%)",
        }}
      />

      {/* Corner registration marks — light against the gradient */}
      <span aria-hidden className="pointer-events-none absolute left-6 top-24 h-4 w-4 border-l border-t border-white/30 sm:left-10 sm:top-28" />
      <span aria-hidden className="pointer-events-none absolute right-6 top-24 h-4 w-4 border-r border-t border-white/30 sm:right-10 sm:top-28" />
      <span aria-hidden className="pointer-events-none absolute bottom-24 left-6 h-4 w-4 border-b border-l border-white/25 sm:bottom-28 sm:left-10" />
      <span aria-hidden className="pointer-events-none absolute bottom-24 right-6 h-4 w-4 border-b border-r border-white/25 sm:bottom-28 sm:right-10" />

      {/* Edition markers on the frame edges */}
      <span aria-hidden className="hero-fade absolute left-6 top-1/2 hidden -translate-y-1/2 -rotate-90 font-mono text-[10px] uppercase tracking-[0.4em] text-white/55 sm:left-10 sm:block">
        Est. 2026
      </span>
      <span aria-hidden className="hero-fade absolute right-6 top-1/2 hidden -translate-y-1/2 rotate-90 font-mono text-[10px] uppercase tracking-[0.4em] text-white/55 sm:right-10 sm:block">
        Edition 01
      </span>

      <div className="relative z-10 flex flex-col items-center text-center gap-6">
        {/* Pre-launch status badge with a live pulse (light on gradient) */}
        <span className="hero-fade mb-2 inline-flex items-center gap-2.5 rounded-full border border-white/25 px-3.5 py-1.5">
          <span className="pulse-dot relative inline-block h-1.5 w-1.5 rounded-full bg-white" />
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/80">
            Private beta · 2026
          </span>
        </span>

        <h1 className="hero-fade font-serif font-semibold text-[clamp(3.5rem,11vw,8rem)] leading-none tracking-tight text-white">
          FLOW
        </h1>
        <p className="font-serif italic text-[clamp(1.15rem,2.4vw,1.9rem)] text-white/90">
          <span className="sr-only">The Operating System for Work.</span>
          {tagline.map((w, i) => (
            <span
              key={i}
              className="inline-block overflow-hidden align-top pb-[0.14em] -mb-[0.14em]"
              aria-hidden="true"
            >
              <span className="tagline-word inline-block">
                {w}
                {i < tagline.length - 1 ? " " : ""}
              </span>
            </span>
          ))}
        </p>
        <div className="hero-fade flex flex-col gap-1 mt-1 text-white/65 text-[15px] sm:text-base">
          <span>Work is changing.</span>
          <span>We&rsquo;re building what comes next.</span>
        </div>

        {/* Honest CTA — no download exists yet; this is a private beta. */}
        <Link
          href="#request-access"
          className="hero-fade group mt-4 inline-flex items-center gap-2.5 rounded-full bg-[#111111] px-6 py-3 text-sm font-medium text-white shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-transform duration-300 hover:-translate-y-0.5"
        >
          Request Private Access
          <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </Link>
      </div>

      <div className="scroll-cue absolute bottom-10 z-10 flex flex-col items-center gap-2 opacity-0">
        <span className="text-white/80 text-[11px] tracking-[0.25em] font-medium">SCROLL</span>
        <span className="text-white/80 text-base animate-bounce motion-reduce:animate-none">↓</span>
      </div>
    </section>
  );
}
