"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setFieldState, useFieldStore } from "@/lib/fieldStore";
import useReducedMotion from "@/lib/useReducedMotion";
import SectionFrame from "@/components/SectionFrame";
import { TOOLS } from "@/lib/flowData";

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

// What FLOW does with each tool — same phrasing the persistent Integrations
// grid uses (shared source), so the story and the reference list agree.
const ACTIONS = Object.fromEntries(TOOLS.map((t) => [t.name, t.action]));

export default function ToolConvergence({ tools }) {
  const reduced = useReducedMotion();
  const stageRef = useRef(null);
  const blockRefs = useRef([]);
  const dotRefs = useRef([]);
  const flowRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const n = tools.length;

    // Everything is a pure function of the ScrollTrigger scrub value (0..1). The
    // SAME value drives the crossfading tool blocks, the progress dots, the final
    // FLOW reveal, AND the shared particle-field convergence — one source of
    // truth, owned by ScrollTrigger's pin lifecycle (no hand-rolled scroll math).
    // Scroll budget: the tools sweep across the first ~78%, then the field
    // converges and FLOW resolves over the last ~22% — a real, unhurried payoff
    // instead of a reveal crammed into the final pixels of the pin.
    const TOOL_SPAN = 0.78;
    const apply = (sp) => {
      // Continuous tool index over the sweep window; past 1.0 during convergence
      // so every tool has faded before FLOW arrives.
      const ci = sp <= 0 ? -1 : (sp / TOOL_SPAN) * n;
      // Field converges to full a touch before the very end so the bloom is
      // settled while FLOW holds.
      const progress = 0.04 + clamp(sp / 0.92, 0, 1) * 0.96;

      tools.forEach((_, i) => {
        const el = blockRefs.current[i];
        if (el) {
          const opacity = clamp(1 - Math.abs(ci - i) * 2, 0, 1);
          const scale = 0.94 + 0.06 * opacity;
          el.style.opacity = String(opacity);
          el.style.transform = `scale(${scale})`;
        }
        const dot = dotRefs.current[i];
        if (dot) {
          // The nearest tool is the accent; already-passed tools stay lit faint.
          const active = Math.round(ci) === i && ci >= 0;
          const passed = ci >= i && ci >= 0;
          dot.style.width = active ? "20px" : "6px";
          dot.style.background = active
            ? "var(--color-accent)"
            : passed
              ? "rgba(37,64,224,0.45)"
              : "var(--color-border)";
        }
      });

      // FLOW resolves over the convergence window (sp 0.78 → 0.96).
      const flowOpacity = clamp((sp - TOOL_SPAN) / 0.18, 0, 1);
      if (flowRef.current) {
        flowRef.current.style.opacity = String(flowOpacity);
        flowRef.current.style.filter = `drop-shadow(0 0 ${24 * flowOpacity}px rgba(37,64,224,0.35))`;
      }

      // Drive the shared particle field and request one frame (demand loop).
      setFieldState(progress, ci);
      useFieldStore.getState().invalidate?.();
    };

    // Reduced motion: no pin, no scrub, no scroll listener — just settle the
    // scene on its resting payoff (FLOW converged, tools faded, field lit). Same
    // DOM as the animated version, so nothing reparents and nothing can overlap.
    if (reduced) {
      apply(1);
      return undefined;
    }

    const st = ScrollTrigger.create({
      trigger: stageRef.current,
      start: "top top",
      end: `+=${n * 100}%`, // one viewport of scroll per tool, plus convergence
      pin: true,
      scrub: 1,
      // This is the FIRST of two stacked pinned sections. It must refresh before
      // ProductSequence so the latter's start/end accounts for this pin's spacer
      // (higher refreshPriority = refreshed earlier). Keeps the two pins from
      // overlapping when a layout shift forces a re-measure.
      refreshPriority: 2,
      onUpdate: (self) => apply(self.progress),
      onRefresh: (self) => apply(self.progress),
    });
    apply(0);
    return () => st.kill();
  }, [tools, reduced]);

  return (
    <section className="relative">
      <div ref={stageRef} className="relative h-screen w-full overflow-hidden">
        <SectionFrame left="Convergence" right="Your stack" />

        {/* First narrative beat — not a count, a truth. */}
        <div className="absolute inset-x-0 top-0 flex justify-center pt-28 sm:pt-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-muted">
            Work happens <span className="text-accent">everywhere.</span>
          </p>
        </div>

        {/* Crossfading tool blocks — index / name / category, centered */}
        <div className="absolute inset-0 flex items-center justify-center">
          {tools.map((tool, i) => (
            <div
              key={tool}
              ref={(el) => {
                blockRefs.current[i] = el;
              }}
              className="absolute flex flex-col items-center gap-3"
              style={{ opacity: 0, transform: "scale(0.94)" }}
            >
              {/* No fixed denominator — these are examples, not the whole set. */}
              <span className="font-mono text-[11px] tracking-[0.35em] text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-sans font-medium uppercase tracking-[0.35em] text-fg text-[clamp(1.4rem,3.4vw,2.4rem)]">
                {tool}
              </span>
              <span className="max-w-[22ch] font-sans text-[13px] leading-snug text-muted sm:text-sm">
                {ACTIONS[tool] ?? ""}
              </span>
            </div>
          ))}

          {/* Final convergence — FLOW + supporting line */}
          <div
            ref={flowRef}
            className="absolute flex flex-col items-center gap-3"
            style={{ opacity: 0 }}
          >
            <span className="font-serif font-semibold text-[clamp(3rem,8vw,6rem)] tracking-tight text-fg">
              FLOW
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
              understands it together
            </span>
          </div>
        </div>

        {/* Sweep progress indicator — trailing "+ more" so the set reads as
            open-ended (representative examples, not a fixed count of six). */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 pb-14 sm:pb-16">
          <div className="flex items-center gap-2.5">
            {tools.map((tool, i) => (
              <span
                key={tool}
                ref={(el) => {
                  dotRefs.current[i] = el;
                }}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{ width: 6, background: "var(--color-border)" }}
              />
            ))}
            <span className="ml-1 font-mono text-[10px] uppercase tracking-[0.3em] text-muted/70">
              + more
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
            GitHub · Slack · Teams · Jira · Notion · CRM · and everywhere else you work
          </span>
        </div>
      </div>
    </section>
  );
}
