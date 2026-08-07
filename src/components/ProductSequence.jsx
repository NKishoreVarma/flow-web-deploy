"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setDimmer } from "@/lib/fieldStore";
import useReducedMotion from "@/lib/useReducedMotion";
import SectionFrame from "@/components/SectionFrame";

// The cinematic product sequence. A single signal, born from the converged
// particle point above, travels down a living, curved spine — a comet with a
// trailing glow, not a straight loading bar — and acts across a person's tools.
//
// Scroll-driven (rAF-throttled, no React state per frame). Each beat's words
// build in with a staggered GSAP reveal (Locomotive-style) the moment it
// becomes active. One evocative headline + one grounding sub-line per beat.

const BEATS = [
  {
    code: "SIGNAL · inbound",
    phrase: "A notification arrives.",
    sub: "One of a thousand, across six tools.",
  },
  {
    code: "OBSERVE",
    phrase: "FLOW notices.",
    sub: "Every signal starts with knowing what to ignore.",
  },
  {
    code: "ANALYZE",
    phrase: "It reads the context.",
    sub: "The thread, the history, the intent behind it.",
  },
  {
    code: "DECIDE",
    phrase: "It knows what matters.",
    sub: "Context first. Action second.",
  },
  {
    code: "ACT · pull request",
    phrase: "Reviews the code.",
    sub: "Reads the diff, checks the intent, leaves the note.",
  },
  {
    code: "ACT · calendar",
    phrase: "Schedules the meeting.",
    sub: "One slot that fits everyone, found in seconds.",
  },
  {
    code: "ACT · mail",
    phrase: "Drafts the email.",
    sub: "In your voice, ready before you'd have begun.",
  },
  {
    code: "BROADCAST",
    phrase: "Updates the team.",
    sub: "The right people, in the right place, automatically.",
  },
];

const N_TAIL = 16; // comet tail particles
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

// Smooth Catmull-Rom path through sample points → a gently drifting vertical
// curve (organic, never perfectly straight).
function buildSpinePath(w, h) {
  const cx = w / 2;
  const top = h * 0.15;
  const bot = h * 0.85;
  const amp = Math.min(w * 0.05, 48);
  const N = 5;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const y = top + (bot - top) * (i / N);
    const x = cx + amp * Math.sin(i * 0.9 + 0.5) * (i === 0 ? 0.2 : 1);
    pts.push([x, y]);
  }
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

// One line, split into word-masks for the staggered slide-up reveal.
function WordLine({ text, groupClass, className }) {
  const words = text.split(" ");
  return (
    <span className={`${groupClass} ${className}`}>
      {/* Full phrase for screen readers; the split words below are decorative */}
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden align-top pb-[0.14em] -mb-[0.14em]"
          aria-hidden="true"
        >
          <span className="ps-word inline-block">
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

export default function ProductSequence() {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const pathRef = useRef(null);
  const headCoreRef = useRef(null);
  const headGlowRef = useRef(null);
  const tailRefs = useRef([]);
  const nodeRefs = useRef([]);
  const beatRefs = useRef([]);

  const geomRef = useRef({ L: 0, nodePts: [] });
  const activeRef = useRef(-1);
  const tlRef = useRef(null);
  const reduceRef = useRef(false);

  const [dims, setDims] = useState({ w: 1440, h: 900 });
  const spineD = useMemo(() => buildSpinePath(dims.w, dims.h), [dims]);

  // Measure the sticky stage; rebuild the path on resize.
  useEffect(() => {
    const measure = () => {
      const el = stageRef.current;
      if (el) setDims({ w: el.clientWidth, h: el.clientHeight });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // After the path renders, cache its length + fixed node points, and place the
  // node circles. Reveal words with GSAP (unless reduced motion).
  useEffect(() => {
    reduceRef.current =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

    const path = pathRef.current;
    if (!path) return;
    const L = path.getTotalLength();
    const nodePts = BEATS.map((_, i) => path.getPointAtLength((i / (BEATS.length - 1)) * L));
    geomRef.current = { L, nodePts };

    nodePts.forEach((pt, i) => {
      const node = nodeRefs.current[i];
      if (node) {
        node.setAttribute("cx", pt.x);
        node.setAttribute("cy", pt.y);
      }
    });

    // Prime word reveal state.
    beatRefs.current.forEach((block, i) => {
      if (!block) return;
      const words = block.querySelectorAll(".ps-word");
      const sub = block.querySelector(".ps-sub");
      if (reduceRef.current) {
        gsap.set(words, { yPercent: 0, opacity: 1 });
        if (sub) gsap.set(sub, { opacity: 1, y: 0 });
      } else if (i !== activeRef.current) {
        gsap.set(words, { yPercent: 120, opacity: 0 });
        if (sub) gsap.set(sub, { opacity: 0, y: 10 });
      }
    });
  }, [spineD]);

  const revealBeat = (i) => {
    const block = beatRefs.current[i];
    if (!block || reduceRef.current) return;
    const codeWords = block.querySelectorAll(".ps-code .ps-word");
    const headWords = block.querySelectorAll(".ps-head .ps-word");
    const sub = block.querySelector(".ps-sub");
    tlRef.current?.kill();
    const tl = gsap.timeline();
    tl.fromTo(
      codeWords,
      { yPercent: 120, opacity: 0 },
      { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.4, ease: "power3.out" },
      0
    )
      .fromTo(
        headWords,
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, stagger: 0.07, duration: 0.6, ease: "power3.out" },
        0.12
      )
      .fromTo(
        sub,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
        0.42
      );
    tlRef.current = tl;
  };

  const hideBeat = (i) => {
    const block = beatRefs.current[i];
    if (!block || reduceRef.current) return;
    gsap.set(block.querySelectorAll(".ps-word"), { yPercent: 120, opacity: 0 });
    gsap.set(block.querySelector(".ps-sub"), { opacity: 0, y: 10 });
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Pure function of the ScrollTrigger scrub value (0..1). The comet head,
    // tail, beat nodes, conveyor blocks, and kinetic word reveals are all driven
    // from this single value — ScrollTrigger owns the pin lifecycle.
    const update = (headP) => {
      const path = pathRef.current;
      const { L, nodePts } = geomRef.current;
      if (!path || !L) return;

      const continuousIndex = headP * (BEATS.length - 1);

      // Comet head + big convergence glow, pulsing to a peak as it lands on
      // each beat (same energy as the Hero/ToolConvergence convergence point).
      const s = headP * L;
      const hp = path.getPointAtLength(s);
      const frac = Math.abs(continuousIndex - Math.round(continuousIndex));
      const pulse = 1 - frac; // 0..1, peaks on a beat
      if (headCoreRef.current) {
        headCoreRef.current.setAttribute("cx", hp.x);
        headCoreRef.current.setAttribute("cy", hp.y);
      }
      if (headGlowRef.current) {
        headGlowRef.current.setAttribute("cx", hp.x);
        headGlowRef.current.setAttribute("cy", hp.y);
        headGlowRef.current.setAttribute("r", String(24 + pulse * 22));
        headGlowRef.current.setAttribute("opacity", String(0.4 + pulse * 0.5));
      }

      // Comet tail — particles trailing behind the head along the path, fading.
      // Brighter (toward white) near the head so the comet reads distinctly
      // against the soft particle field behind it.
      const step = 9;
      for (let k = 0; k < N_TAIL; k++) {
        const dot = tailRefs.current[k];
        if (!dot) continue;
        const sk = s - (k + 1) * step;
        if (sk <= 0) {
          dot.setAttribute("opacity", "0");
          continue;
        }
        const p = path.getPointAtLength(sk);
        const f = 1 - k / N_TAIL;
        dot.setAttribute("cx", p.x);
        dot.setAttribute("cy", p.y);
        dot.setAttribute("r", String(0.6 + f * 2.8));
        dot.setAttribute("opacity", String(f * f * 0.7));
        dot.setAttribute("fill", f > 0.66 ? "#cdd9ff" : "#2540e0");
      }

      // Nodes: passed ones dissolve; only current + next read at real opacity.
      nodePts.forEach((_, i) => {
        const node = nodeRefs.current[i];
        if (!node) return;
        const d = i - continuousIndex; // >0 ahead, <0 passed
        let op;
        if (d >= 0) op = clamp(1 - d * 0.6, 0.04, 1);
        else op = clamp(1 + d * 1.5, 0, 1); // passed: gone within ~0.7 beat
        const isCurrent = Math.abs(d) < 0.5;
        node.setAttribute("opacity", String(op));
        node.setAttribute("r", String(isCurrent ? 3.4 : 2.2));
      });

      // Conveyor: beats drift vertically, only the near one foregrounded. The
      // block is offset upward so the headline sits ABOVE the traveling comet
      // (which threads through the sub-line gap) — glow energizes, never buries.
      beatRefs.current.forEach((block, i) => {
        if (!block) return;
        const delta = continuousIndex - i;
        const dist = Math.abs(delta);
        block.style.opacity = String(clamp(1 - dist * 1.9, 0, 1));
        block.style.transform = `translateY(${-delta * 108 - 96}px) scale(${0.96 + clamp(1 - dist, 0, 1) * 0.04})`;
      });

      // Kinetic reveal: when the active beat changes, build its words in.
      const active = clamp(Math.round(continuousIndex), 0, BEATS.length - 1);
      if (active !== activeRef.current) {
        if (activeRef.current >= 0) hideBeat(activeRef.current);
        activeRef.current = active;
        revealBeat(active);
      }
    };

    // Reduced motion: no pin, no scrub, no scroll listener — settle on a single
    // representative beat (the comet resting on "FLOW notices."). Same DOM as the
    // animated version, so nothing reparents and nothing can overlap.
    if (reduced) {
      update(1 / (BEATS.length - 1));
      return undefined;
    }

    const st = ScrollTrigger.create({
      trigger: stageRef.current,
      start: "top top",
      end: `+=${(BEATS.length - 1) * 42}%`, // ~one 0.42-viewport per beat
      pin: true,
      scrub: 1,
      // SECOND of two stacked pinned sections — must refresh AFTER ToolConvergence
      // (lower refreshPriority) so its start/end includes that pin's spacer.
      refreshPriority: 1,
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => update(self.progress),
    });
    update(0);
    return () => {
      st.kill();
      tlRef.current?.kill();
    };
  }, [spineD, reduced]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setDimmer("sequence", entry.isIntersecting),
      { rootMargin: "-15% 0px -15% 0px" }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      setDimmer("sequence", false);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="sequence"
      className="relative"
      aria-label="How FLOW works"
    >
      <div ref={stageRef} className="relative h-screen w-full overflow-hidden">
        <SectionFrame left="The sequence" right="08 Beats" />

        {/* Living signal spine — curved comet path, not a straight bar */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          width={dims.w}
          height={dims.h}
          viewBox={`0 0 ${dims.w} ${dims.h}`}
          fill="none"
          aria-hidden
        >
          <defs>
            <radialGradient id="ps-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2540e0" stopOpacity="0.85" />
              <stop offset="35%" stopColor="#2540e0" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#2540e0" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* faint full route (curved hairline — reads as a path, not a bar) */}
          <path d={spineD} ref={pathRef} stroke="var(--color-border)" strokeWidth="1.2" strokeOpacity="0.6" />

          {/* beat nodes (fixed positions; opacity driven per frame) */}
          {BEATS.map((_, i) => (
            <circle
              key={i}
              ref={(el) => {
                nodeRefs.current[i] = el;
              }}
              r="2.2"
              fill="var(--color-accent)"
              opacity="0"
            />
          ))}

          {/* comet tail particles */}
          {Array.from({ length: N_TAIL }).map((_, k) => (
            <circle
              key={k}
              ref={(el) => {
                tailRefs.current[k] = el;
              }}
              r="2"
              fill="#2540e0"
              opacity="0"
            />
          ))}

          {/* head: big convergence glow + bright core */}
          <circle ref={headGlowRef} r="30" fill="url(#ps-glow)" opacity="0.4" />
          <circle ref={headCoreRef} r="4.5" fill="#eaf0ff" />
        </svg>

        {/* Narration */}
        <div className="relative z-10 h-full w-full flex items-center justify-center px-6">
          {BEATS.map((beat, i) => (
            <div
              key={beat.phrase}
              ref={(el) => {
                beatRefs.current[i] = el;
              }}
              className="absolute flex flex-col items-center gap-3 sm:gap-4 text-center px-6"
              style={{ opacity: 0 }}
            >
              <WordLine
                text={beat.code}
                groupClass="ps-code"
                className="font-mono uppercase tracking-[0.35em] text-[11px] sm:text-xs text-accent"
              />
              <WordLine
                text={beat.phrase}
                groupClass="ps-head"
                className="font-serif text-fg text-[clamp(1.9rem,6vw,4rem)] leading-[1.05] tracking-tight max-w-[18ch]"
              />
              <p className="ps-sub max-w-[26ch] font-sans text-[13px] leading-relaxed text-muted sm:text-sm">
                {beat.sub}
              </p>
            </div>
          ))}
        </div>

        <span className="absolute top-8 left-1/2 -translate-x-1/2 font-mono uppercase tracking-[0.4em] text-[10px] text-muted">
          A day, handled
        </span>
      </div>
    </section>
  );
}
