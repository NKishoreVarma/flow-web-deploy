"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { setDimmer } from "@/lib/fieldStore";

// An art-directed purpose statement (Meng & Ashworth-style): eyebrow + top
// rule, a small intro paragraph in the top-left margin, giant staggered words
// spread across the canvas (regular / regular / italic in one uniform light
// warm-gray), a closing paragraph + pill CTA bottom-left, and a bottom rule.
// The whole thing is one quiet, confident composition — the calm counterweight
// to the loud convergence moments, so the field dims behind it.

// Giant lines, staggered horizontally on desktop. `align` sets the desktop
// justification; mobile always left-aligns.
const LINES = [
  { text: "One mind", align: "right", italic: false },
  { text: "for all", align: "left", italic: false },
  { text: "your work.", align: "right", italic: true, pad: true },
];

export default function Philosophy() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const dimObs = new IntersectionObserver(
      ([entry]) => setDimmer("philosophy", entry.isIntersecting),
      { rootMargin: "-12% 0px -12% 0px" }
    );
    dimObs.observe(el);

    const revealObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.25 }
    );
    revealObs.observe(el);

    return () => {
      dimObs.disconnect();
      revealObs.disconnect();
      setDimmer("philosophy", false);
    };
  }, []);

  const reveal = (i) =>
    `transition-all duration-[900ms] ease-out motion-reduce:transition-none ${
      visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
    }`;

  return (
    <section ref={sectionRef} className="relative z-10 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        {/* top rule + eyebrow */}
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
            Our purpose
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
            Philosophy
          </span>
        </div>

        {/* composition canvas */}
        <div className="relative py-14 sm:min-h-[86vh] sm:py-0">
          {/* intro paragraph — top-left margin */}
          <p
            className={`max-w-[17rem] text-sm leading-relaxed text-muted sm:absolute sm:left-0 sm:top-[7%] sm:z-10 ${reveal(0)}`}
          >
            Every tool you own can recall a fact. None can tell you what it means
            for the work in front of you right now. That gap — between storing and
            understanding — is the whole reason we exist.
          </p>

          {/* giant staggered statement */}
          <div className="mt-10 sm:mt-0 sm:absolute sm:inset-0 sm:flex sm:flex-col sm:justify-center">
            {/* Soft warm gray, darkened from the pure reference tone to clear
                large-text WCAG AA (3.0:1) while still reading light/expressive. */}
            <div
              className="font-serif font-normal leading-[0.82] tracking-[-0.04em] text-[clamp(2.6rem,14vw,12rem)]"
              style={{ color: "#8f887c" }}
            >
              {LINES.map((line, i) => (
                <span
                  key={line.text}
                  className={`block text-left ${
                    line.align === "right" ? "sm:text-right" : "sm:text-left"
                  } ${line.pad ? "sm:pr-[8%]" : ""} ${line.italic ? "italic" : ""} ${reveal(i)}`}
                  style={{ transitionDelay: visible ? `${0.1 + i * 0.12}s` : "0s" }}
                >
                  {line.text}
                </span>
              ))}
            </div>
          </div>

          {/* closing paragraph + CTA — bottom-left margin */}
          <div
            className={`mt-10 max-w-[18rem] sm:absolute sm:bottom-[7%] sm:left-0 sm:z-10 sm:mt-0 ${reveal(2)}`}
          >
            <p className="text-sm leading-relaxed text-muted">
              Not a launcher. Not another dashboard. The intelligence underneath
              everything — one that knows what you&rsquo;re trying to do, and
              quietly clears the path.
            </p>
            <Link
              href="/manifesto"
              className="group mt-6 inline-flex items-center gap-2.5 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-transform duration-300 hover:-translate-y-0.5"
            >
              Read the manifesto
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>

        {/* bottom rule */}
        <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
            <span className="sm:hidden">FLOW</span>
            <span className="hidden sm:inline">FLOW — The Operating System for Work</span>
          </span>
          <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
            Est. 2026
          </span>
        </div>
      </div>
    </section>
  );
}
