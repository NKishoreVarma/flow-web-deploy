"use client";

// The /manifesto experience — a scroll-driven cinematic film in five acts.
// No UI, no object-detection, no logos: painterly dust in a dim museum space
// that fragments, drifts into isolated worlds, flows in organic currents, then
// converges into the FLOW mark. The visitor feels the problem before reading.
//
// Rendered on a Canvas 2D particle system (not WebGL): light, leak-free (one
// rAF + one resize listener, both torn down on unmount), reduced-motion aware,
// and faithful to the painterly/filmic intent. Scroll drives one progress value
// across all acts — reversible, no cuts.
//
// Act V ends on the formed FLOW mark. The camera-through-the-O handoff into the
// Hero is a separate, gated step (reusing the /lab/portal prototype) — not wired
// here yet.

import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { makeRng } from "@/components/ParticleField";

// Reduced-motion (lint-clean, SSR-safe): server snapshot false, client reads it.
function rmSubscribe(cb) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener?.("change", cb);
  return () => mq.removeEventListener?.("change", cb);
}
const rmSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const useReducedMotion = () => useSyncExternalStore(rmSubscribe, rmSnapshot, () => false);

const ACTS = [
  { key: "fragment", top: "Work isn't broken.", bottom: "It became fragmented." },
  { key: "worlds", top: "Every system remembers something.", bottom: "None understands everything." },
  { key: "currents", top: "Information isn't intelligence.", bottom: "Understanding changes everything." },
  { key: "converge", top: "Intelligence doesn't replace work.", bottom: "It gives work continuity." },
  { key: "flow", top: "", bottom: "" }, // the mark forms; words fall silent
];

// Progress bands per act (0..1 across the whole scroll).
const BANDS = [
  [0.0, 0.18],
  [0.18, 0.4],
  [0.4, 0.6],
  [0.6, 0.84],
  [0.84, 1.0],
];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const remap = (v, a, b) => clamp01((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const COUNT_DESKTOP = 620;
const COUNT_MOBILE = 260;

export default function Manifesto() {
  const router = useRouter();
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const progRef = useRef(0);
  const textRefs = useRef([]);
  const reduced = useReducedMotion();

  const exit = useCallback(() => router.push("/"), [router]);

  // Deterministic particle field: each mote has a cohesive "painting" home, an
  // isolated "world" position (one of K clusters), a flow-phase for currents,
  // and a converged position on the FLOW mark's O ring.
  const field = useMemo(() => {
    const count = typeof window !== "undefined" && window.innerWidth < 500 ? COUNT_MOBILE : COUNT_DESKTOP;
    const rng = makeRng(9);
    const K = 5; // isolated worlds
    const worlds = [];
    for (let k = 0; k < K; k++) {
      const a = (k / K) * Math.PI * 2 + 0.4;
      worlds.push({ x: Math.cos(a) * 0.34, y: Math.sin(a) * 0.26 });
    }
    const p = [];
    for (let i = 0; i < count; i++) {
      const k = i % K;
      // cohesive painting cloud (soft, centered)
      const ca = rng() * Math.PI * 2;
      const cr = Math.pow(rng(), 0.6) * 0.2;
      const hx = Math.cos(ca) * cr;
      const hy = Math.sin(ca) * cr * 0.8;
      // isolated world cluster
      const wa = rng() * Math.PI * 2;
      const wr = Math.pow(rng(), 0.7) * 0.12;
      const wx = worlds[k].x + Math.cos(wa) * wr;
      const wy = worlds[k].y + Math.sin(wa) * wr;
      // converged: ring of the "O" (right portion of FLOW), some interior dust
      const onRing = rng() > 0.22;
      const ra = rng() * Math.PI * 2;
      const rr = onRing ? 0.15 + (rng() - 0.5) * 0.012 : Math.pow(rng(), 0.5) * 0.15;
      const cx2 = Math.cos(ra) * rr;
      const cy2 = Math.sin(ra) * rr;
      p.push({
        hx, hy, wx, wy, cx: cx2, cy: cy2,
        size: 0.6 + rng() * 1.9,
        phase: rng() * Math.PI * 2,
        speed: 0.4 + rng() * 0.8,
        blue: rng(), // higher = more likely to carry intelligence-blue
      });
    }
    return { p, count, K };
  }, []);

  // Text beats: crossfade in the middle of each act, hold, fade before the next.
  const applyText = useCallback((prog) => {
    ACTS.forEach((_, i) => {
      const el = textRefs.current[i];
      if (!el) return;
      const [a, b] = BANDS[i];
      const local = remap(prog, a, b);
      // rise 0..0.35, hold, fall 0.75..1
      const o = Math.min(smooth(remap(local, 0.06, 0.34)), 1 - smooth(remap(local, 0.72, 0.98)));
      el.style.opacity = String(clamp01(o));
      el.style.transform = `translateY(${(1 - clamp01(o)) * 14}px)`;
    });
  }, []);

  // Keyboard + exit. Arrows jump between acts; Esc exits.
  useEffect(() => {
    const scrollToAct = (i) => {
      const el = wrapRef.current;
      if (!el) return;
      const total = el.scrollHeight - window.innerHeight;
      const mid = (BANDS[i][0] + BANDS[i][1]) / 2;
      window.scrollTo({ top: total * mid, behavior: "smooth" });
    };
    const curAct = () => {
      const p = progRef.current;
      return BANDS.findIndex(([a, b]) => p >= a && p < b);
    };
    const onKey = (e) => {
      if (e.key === "Escape") exit();
      else if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        scrollToAct(Math.min((curAct() < 0 ? 0 : curAct()) + 1, ACTS.length - 1));
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToAct(Math.max((curAct() < 0 ? 0 : curAct()) - 1, 0));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exit]);

  // Scroll → progress (rAF-throttled, no React state per frame).
  useEffect(() => {
    let raf = 0;
    let pending = false;
    const compute = () => {
      pending = false;
      const el = wrapRef.current;
      if (!el) return;
      const total = el.scrollHeight - window.innerHeight;
      progRef.current = total > 0 ? clamp01(window.scrollY / total) : 0;
      applyText(progRef.current);
    };
    const onScroll = () => {
      if (!pending) { pending = true; raf = requestAnimationFrame(compute); }
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [applyText]);

  // Canvas render loop — the film itself.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf = 0;
    let running = true;
    let W = 0, H = 0, DPR = 1, S = 0, CXp = 0, CYp = 0;

    // Cached soft sprite (warm) and blue sprite for glow.
    const makeSprite = (rgb) => {
      const s = 32;
      const c = document.createElement("canvas");
      c.width = c.height = s;
      const g = c.getContext("2d");
      const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grad.addColorStop(0, `rgba(${rgb},0.9)`);
      grad.addColorStop(0.4, `rgba(${rgb},0.35)`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
      return c;
    };
    const warmSprite = makeSprite("236,222,196"); // warm ivory dust
    const blueSprite = makeSprite("70,110,240"); // FLOW-blue intelligence

    const resize = () => {
      DPR = Math.min(window.devicePixelRatio || 1, 1.75);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      S = Math.min(W, H) * 0.92; // world→px scale
      CXp = W * 0.5;
      CYp = H * 0.48;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (time) => {
      if (!running) return;
      const prog = progRef.current;
      const t = time * 0.001;

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      // deep warm museum space with a soft central light
      ctx.globalCompositeOperation = "source-over";
      const bg = ctx.createRadialGradient(CXp, CYp, 0, CXp, CYp, S * 1.1);
      bg.addColorStop(0, "#191510");
      bg.addColorStop(0.55, "#141109");
      bg.addColorStop(1, "#0d0b07");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Act-driven blend factors.
      const sep = smooth(remap(prog, 0.1, 0.34)); // cohesive → isolated worlds
      const conv = smooth(remap(prog, 0.6, 0.84)); // worlds → converged O
      const currents = smooth(remap(prog, 0.4, 0.62)) * (1 - conv); // organic flow strength
      const understanding = smooth(remap(prog, 0.52, 0.92)); // gray→blue emergence
      const markGlow = smooth(remap(prog, 0.8, 1.0)); // FLOW mark brightness

      ctx.globalCompositeOperation = "lighter";
      const drift = reduced ? 0 : 1;

      for (let i = 0; i < field.count; i++) {
        const m = field.p[i];
        // base blend: painting → world → converged
        let x = lerp(m.hx, m.wx, sep);
        let y = lerp(m.hy, m.wy, sep);
        x = lerp(x, m.cx, conv);
        y = lerp(y, m.cy, conv);
        // organic currents (curl-ish) mid-film; fades as it converges
        if (currents > 0.001 && drift) {
          const fx = Math.sin(y * 6 + t * 0.5 + m.phase) * 0.03;
          const fy = Math.cos(x * 6 - t * 0.4 + m.phase) * 0.03;
          x += fx * currents;
          y += fy * currents;
        }
        // ever-present micro drift (dust never fully still) unless reduced
        if (drift) {
          x += Math.sin(t * 0.3 * m.speed + m.phase) * 0.004;
          y += Math.cos(t * 0.26 * m.speed + m.phase) * 0.004;
        }
        const px = CXp + x * S;
        const py = CYp + y * S;

        // color: warm dust, turning blue as understanding emerges (scarce)
        const isBlue = m.blue > 1 - understanding * 0.6;
        const sprite = isBlue ? blueSprite : warmSprite;
        let sz = m.size * (1 + conv * 0.6 + markGlow * 0.5);
        let alpha = 0.5 + (isBlue ? understanding * 0.4 : 0.15);
        alpha *= 0.5 + 0.5 * (1 - Math.abs(m.blue - 0.5)); // gentle variance
        ctx.globalAlpha = clamp01(alpha) * (0.55 + markGlow * 0.45);
        const d = sz * 6;
        ctx.drawImage(sprite, px - d / 2, py - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [field, reduced]);

  return (
    <div ref={wrapRef} style={{ height: "600vh" }} className="relative bg-[#0d0b07]">
      {/* Sticky cinematic stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* soft top/bottom filmic vignette for text legibility */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_50%,transparent_55%,rgba(0,0,0,0.55))]" />

        {/* Text beats — one act at a time, centered, large negative space */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          {ACTS.map((act, i) => (
            <div
              key={act.key}
              ref={(el) => {
                textRefs.current[i] = el;
              }}
              className="absolute flex flex-col items-center gap-3"
              style={{ opacity: 0 }}
            >
              {act.top ? (
                <p className="font-serif text-[clamp(1.6rem,4.4vw,3.2rem)] leading-[1.12] tracking-tight text-white/70">
                  {act.top}
                </p>
              ) : null}
              {act.bottom ? (
                <p className="font-serif italic text-[clamp(1.6rem,4.4vw,3.2rem)] leading-[1.12] tracking-tight text-white">
                  {act.bottom}
                </p>
              ) : null}
              {/* Act V: the FLOW mark forms from the particles */}
              {act.key === "flow" ? (
                <div className="flex flex-col items-center gap-4">
                  <span className="font-serif font-semibold text-[clamp(3rem,9vw,7rem)] leading-none tracking-tight text-white">
                    FLOW
                  </span>
                  <span className="font-serif italic text-[clamp(1rem,2vw,1.5rem)] text-white/75">
                    The Operating System for Work.
                  </span>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {/* Reduced-motion: a calm static reading of the five statements */}
        {reduced ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0d0b07]/95 px-6">
            <div className="max-w-lg space-y-6 text-center">
              {ACTS.filter((a) => a.bottom).map((a) => (
                <p key={a.key} className="font-serif text-lg text-white/80">
                  {a.top} <span className="italic text-white">{a.bottom}</span>
                </p>
              ))}
              <p className="font-serif text-2xl font-semibold text-white">FLOW</p>
            </div>
          </div>
        ) : null}

        {/* Chrome: label + exit + scroll cue */}
        <div className="absolute inset-x-0 top-0 z-40 flex items-center justify-between p-5 sm:p-7">
          <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/55">
            FLOW · manifesto
          </span>
          <Link
            href="/"
            aria-label="Exit manifesto"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/70 ring-1 ring-white/20 transition-colors hover:bg-white/10 hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </Link>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-7 flex justify-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/40">
            Scroll
          </span>
        </div>

        {/* Accessible full text for screen readers */}
        <div className="sr-only">
          <h1>The FLOW manifesto</h1>
          {ACTS.filter((a) => a.bottom).map((a) => (
            <p key={a.key}>{a.top} {a.bottom}</p>
          ))}
          <p>FLOW — The Operating System for Work.</p>
        </div>
      </div>
    </div>
  );
}
