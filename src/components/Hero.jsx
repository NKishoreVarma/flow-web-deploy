"use client";

// The Hero IS the animation. At rest it's the gradient landing hero (nav,
// Private Beta badge, FLOW, tagline, description, CTA, corner marks, scroll cue
// — all kept, none duplicated). As the user scrolls, the SAME FLOW word becomes
// a living scene: a brief lighting shift (sapphire → the calm off-white
// intelligence space), then the camera pushes through the O — the approved
// /lab/portal tunnel (receding O-rings = real 3D depth) — and emerges into the
// site. One uninterrupted shot. No second FLOW section.
//
// Reuses the real-hardware-confirmed mechanics from /lab/portal: DOM↔WebGL FLOW
// alignment, the dolly, O-centering, and the tunnel crossing (Phase B). It does
// NOT include Phase C/D (fragmented-work/clustering) — the interior is calm
// atmosphere only.

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { makeRng } from "@/components/ParticleField";

const FONT = "/fonts/fraunces-latin-600-normal.woff";
const FOV = 45;
const WORD = "FLOW";
const Z_INTERIOR = 400;
const TUNNEL_LAYERS = 14;
const TUNNEL_SPACING = 9;

const fontPx = (w) => Math.min(Math.max(56, 0.1 * w), 112);
const camZ = (h) => h / (2 * Math.tan((FOV * Math.PI) / 180 / 2));
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const remap = (v, a, b) => clamp01((v - a) / (b - a));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 2);

// viewport (lint-clean, SSR-safe)
let vp = { vw: 1440, vh: 900, px: 112, reduced: false, key: "" };
function vpSub(cb) {
  window.addEventListener("resize", cb);
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener?.("change", cb);
  return () => {
    window.removeEventListener("resize", cb);
    mq.removeEventListener?.("change", cb);
  };
}
function vpSnap() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const key = `${vw}x${vh}/${reduced}`;
  if (key !== vp.key) vp = { vw, vh, px: fontPx(vw), reduced, key };
  return vp;
}
const useVp = () => useSyncExternalStore(vpSub, vpSnap, () => vp);

function useDotTexture(rgb) {
  return useMemo(() => {
    const s = 64;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, `rgba(${rgb},0.95)`);
    grad.addColorStop(0.45, `rgba(${rgb},0.35)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    return new THREE.CanvasTexture(c);
  }, [rgb]);
}

// Aligned WebGL FLOW (dark ink on the off-white portal space). Hidden until the
// DOM→WebGL handoff. onSync caches the O-counter offset (camera fly-through axis).
function FlowText({ px, oRef, tpRef }) {
  const ref = useRef(null);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    // Appears exactly as the DOM FLOW fades (invisible handoff, same window),
    // then fades once we're well into the tunnel so the walls take over.
    m.fillOpacity = remap(tpRef.current, 0.1, 0.18) * (1 - remap(tpRef.current, 0.55, 0.72));
  });
  return (
    <Text
      ref={ref}
      font={FONT}
      fontSize={px}
      letterSpacing={-0.025}
      anchorX="center"
      anchorY="middle"
      color="#ffffff"
      fillOpacity={0}
      transparent
      depthWrite={false}
      onSync={(t) => {
        const gb = t.textRenderInfo?.glyphBounds;
        const bb = t.textRenderInfo?.blockBounds;
        if (gb && bb && gb.length >= 12) {
          const bcx = (bb[0] + bb[2]) / 2;
          const bcy = (bb[1] + bb[3]) / 2;
          oRef.current = { x: (gb[8] + gb[10]) / 2 - bcx, y: (gb[9] + gb[11]) / 2 - bcy };
        }
      }}
    >
      {WORD}
    </Text>
  );
}

// The tunnel — receding stack of identical FLOW copies. Their shared O counters
// form a real corridor the camera flies through (the 3D depth). Invisible at
// rest; fades in for the crossing.
function TunnelText({ px, tpRef, reduced }) {
  const group = useRef(null);
  const layers = useMemo(() => Array.from({ length: TUNNEL_LAYERS }, (_, i) => i), []);
  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const tp = tpRef.current;
    const camZpos = state.camera.position.z;
    const tunnelIn = reduced ? 0 : remap(tp, 0.5, 0.75) * (1 - remap(tp, 0.97, 1));
    for (let i = 0; i < g.children.length; i++) {
      const mesh = g.children[i];
      const dist = camZpos - mesh.position.z;
      const nearFade = THREE.MathUtils.clamp((dist - 2) / 14, 0, 1);
      const depthFade = 0.35 + 0.65 * (1 - i / TUNNEL_LAYERS);
      const op = tunnelIn * nearFade * depthFade * 0.55;
      mesh.visible = op > 0.003;
      if (mesh.material) mesh.material.opacity = op;
    }
  });
  return (
    <group ref={group}>
      {layers.map((i) => (
        <Text
          key={i}
          position={[0, 0, -TUNNEL_SPACING * (i + 1)]}
          font={FONT}
          fontSize={px}
          letterSpacing={-0.025}
          anchorX="center"
          anchorY="middle"
          color="#eaf0ff"
          fillOpacity={1}
          transparent
          depthWrite={false}
        >
          {WORD}
        </Text>
      ))}
    </group>
  );
}

// Calm dimensional atmosphere inside the O — soft depth motes + a beckoning
// blue light. Not the Phase C work-cards; just volumetric depth so entering the
// O feels three-dimensional, then settles quiet.
function Atmosphere({ tpRef, reduced }) {
  const ptsRef = useRef(null);
  const glowRef = useRef(null);
  const dot = useDotTexture("235,238,255");
  const glowTex = useDotTexture("110,140,255");

  const geo = useMemo(() => {
    const rng = makeRng(11);
    const n = 340;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const depth = 40 + Math.pow(rng(), 1.5) * 900;
      const spread = 120 + depth * 0.7;
      pos[i * 3] = (rng() - 0.5) * spread;
      pos[i * 3 + 1] = (rng() - 0.5) * spread * 0.7;
      pos[i * 3 + 2] = -depth;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((state) => {
    const tp = tpRef.current;
    // The blue interior settles to nothing right at the end so the space resolves
    // to the off-white site with no seam — the next section emerges from within.
    const settle = 1 - remap(tp, 0.92, 1);
    if (ptsRef.current) {
      ptsRef.current.material.opacity = (reduced ? 0.4 : remap(tp, 0.55, 0.95)) * 0.7 * settle;
      ptsRef.current.rotation.z = state.clock.elapsedTime * 0.01;
    }
    if (glowRef.current) {
      const rise = remap(tp, 0.55, 0.85);
      glowRef.current.material.opacity = (reduced ? 0.3 : rise) * 0.5 * settle;
    }
  });

  return (
    <group>
      <sprite ref={glowRef} position={[0, 0, -Z_INTERIOR - 60]} scale={[520, 520, 1]}>
        <spriteMaterial map={glowTex} transparent opacity={0} depthWrite={false} />
      </sprite>
      <points ref={ptsRef} geometry={geo}>
        <pointsMaterial size={5} map={dot} transparent opacity={0} depthWrite={false} sizeAttenuation />
      </points>
    </group>
  );
}

// Camera: rest → push toward the O counter (trucking so it centers) → cross the
// tunnel → settle in the interior. Pure function of tp (portal progress).
function Rig({ tpRef, oRef, yOffRef, reduced, vh }) {
  useFrame((state) => {
    const cam = state.camera;
    const tp = tpRef.current;
    const zRest = camZ(vh);
    if (reduced) {
      cam.position.set(0, 0, zRest);
      cam.lookAt(0, 0, -1);
      cam.updateProjectionMatrix();
      return;
    }
    const { x: ox, y: oy } = oRef.current;
    // Rest camera sits so world-origin FLOW projects onto the DOM FLOW (which is
    // above centre). At z=0, 1 world unit ≈ 1px, so restCy = -yOff. The push
    // doesn't start until 0.15 — the DOM→WebGL handoff (0.1→0.18) happens while
    // the camera is still at rest, so the swap can't jump.
    const yOff = yOffRef.current;
    const uxy = easeInOut(remap(tp, 0.15, 0.62));
    const cx = ox * uxy;
    const cy = THREE.MathUtils.lerp(-yOff, oy, uxy);
    const Z_EDGE = 5;
    const Z_TUNNEL_END = -(TUNNEL_SPACING * (TUNNEL_LAYERS + 1));
    let cz;
    if (tp < 0.15) cz = zRest;
    else if (tp < 0.72) {
      const u = remap(tp, 0.15, 0.72);
      cz = zRest * Math.pow(Z_EDGE / zRest, u * u * u);
    } else if (tp < 0.94) {
      cz = THREE.MathUtils.lerp(Z_EDGE, Z_TUNNEL_END, easeInOut(remap(tp, 0.72, 0.94)));
    } else {
      cz = THREE.MathUtils.lerp(Z_TUNNEL_END, -Z_INTERIOR, easeOut(remap(tp, 0.94, 1)));
    }
    cam.position.set(cx, cy, cz);
    cam.lookAt(cx, cy, cz - 1);
    cam.far = zRest * 4;
    cam.updateProjectionMatrix();
  });
  return null;
}

export default function Hero() {
  const { vw, vh, px, reduced } = useVp();
  const wrapRef = useRef(null);
  const gradientRef = useRef(null);
  const diveRef = useRef(null);
  const domFlowRef = useRef(null);
  const chromeRefs = useRef([]);
  const tRef = useRef(0); // full scroll progress 0..1
  const tpRef = useRef(0); // portal progress (== scroll)
  const oRef = useRef({ x: 9, y: 0 });
  // The DOM FLOW sits slightly above viewport centre (badge above, tagline/CTA
  // below it in the column). We measure that offset so the WebGL FLOW can start
  // at the exact same spot — the handoff must not jump vertically.
  const yOffRef = useRef(0);

  useEffect(() => {
    const apply = (t) => {
      tRef.current = clamp01(t);
      tpRef.current = reduced ? 0 : t; // portal progress == scroll (no offset)

      // The background NEVER flips sapphire→white mid-dive. It stays in the blue
      // family the whole way: the vertical gradient holds, a deep-blue radial
      // fades IN behind the tunnel so the light rings have contrast (blue→blue,
      // imperceptible), and only at the very end does everything resolve to the
      // off-white site — masked by the emergence into the next section.
      const diveIn = remap(t, 0.08, 0.5); // deep-blue core fades in for the dive
      const resolve = remap(t, 0.9, 1); // final hand-off to off-white

      if (gradientRef.current) gradientRef.current.style.opacity = String(1 - resolve);
      if (diveRef.current) diveRef.current.style.opacity = String(diveIn * (1 - resolve));
      if (domFlowRef.current) {
        // Stays white the whole time — only fades on the WebGL handoff (no color
        // change, so nothing to notice).
        domFlowRef.current.style.opacity = String(1 - remap(t, 0.1, 0.18));
      }
      chromeRefs.current.forEach((el) => {
        if (el) {
          const o = 1 - remap(t, 0.02, 0.16);
          el.style.opacity = String(o);
          el.style.transform = `translateY(${(1 - o) * -12}px)`;
        }
      });
    };
    window.__setHero = (t) => apply(clamp01(t));

    // Measure where the DOM FLOW actually sits so the WebGL FLOW / tunnel share
    // its exact centre (invisible handoff). Re-measured on resize + font load.
    const measure = () => {
      const el = domFlowRef.current;
      if (!el) return;
      const b = el.getBoundingClientRect();
      yOffRef.current = window.innerHeight / 2 - (b.top + b.height / 2);
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});

    let raf = 0;
    let pending = false;
    const compute = () => {
      pending = false;
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      apply(total > 0 ? scrolled / total : 0);
    };
    const onScroll = () => {
      if (!pending) {
        pending = true;
        raf = requestAnimationFrame(compute);
      }
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
      delete window.__setHero;
    };
  }, [reduced]);

  const tagline = "The Operating System for Work.".split(" ");
  return (
    <section ref={wrapRef} style={{ height: reduced ? "100vh" : "320vh" }} className="relative">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Off-white site base — only revealed at the very end (the emergence) */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-bg" />

        {/* Full-bleed sapphire gradient — holds through the whole dive, fades to
            the off-white site only at the very end */}
        <div
          ref={gradientRef}
          aria-hidden
          className="absolute inset-0 -z-0"
          style={{
            background:
              "linear-gradient(180deg, #16306f 0%, #22439f 42%, #2547b8 60%, #7f95d9 82%, #eef1f9 100%)",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-0"
          style={{ background: "radial-gradient(120% 80% at 50% -10%, rgba(120,150,255,0.4), transparent 60%)" }}
        />

        {/* Deep-blue dive core — fades IN behind the tunnel so the light rings
            have contrast. Edges match the gradient's sapphire, center deepens to
            navy: a blue→blue crossfade that reads as depth, not a colour change. */}
        <div
          ref={diveRef}
          aria-hidden
          className="absolute inset-0 -z-0"
          style={{
            opacity: 0,
            background:
              "radial-gradient(90% 90% at 50% 50%, #0a1a52 0%, #12256e 34%, #1a2f80 68%, #22439f 100%)",
          }}
        />

        {/* WebGL scene: aligned FLOW + tunnel + calm atmosphere */}
        <Canvas
          className="!absolute inset-0"
          gl={{ antialias: true, alpha: true }}
          dpr={vw < 500 ? [1, 1.5] : [1, 2]}
          camera={{ fov: FOV, position: [0, 0, camZ(900)], near: 1, far: 6000 }}
          frameloop="always"
        >
          <Rig tpRef={tpRef} oRef={oRef} yOffRef={yOffRef} reduced={reduced} vh={vh} />
          <Atmosphere tpRef={tpRef} reduced={reduced} />
          <TunnelText px={px} tpRef={tpRef} reduced={reduced} />
          <FlowText px={px} oRef={oRef} tpRef={tpRef} />
        </Canvas>

        {/* Corner registration marks (chrome) */}
        <span ref={(el) => { chromeRefs.current[0] = el; }} aria-hidden className="pointer-events-none absolute left-6 top-24 h-4 w-4 border-l border-t border-white/30 sm:left-10 sm:top-28" />
        <span ref={(el) => { chromeRefs.current[1] = el; }} aria-hidden className="pointer-events-none absolute right-6 top-24 h-4 w-4 border-r border-t border-white/30 sm:right-10 sm:top-28" />
        <span ref={(el) => { chromeRefs.current[2] = el; }} aria-hidden className="pointer-events-none absolute bottom-24 left-6 h-4 w-4 border-b border-l border-white/25 sm:bottom-28 sm:left-10" />
        <span ref={(el) => { chromeRefs.current[3] = el; }} aria-hidden className="pointer-events-none absolute bottom-24 right-6 h-4 w-4 border-b border-r border-white/25 sm:bottom-28 sm:right-10" />
        <span ref={(el) => { chromeRefs.current[4] = el; }} aria-hidden className="absolute left-6 top-1/2 hidden -translate-y-1/2 -rotate-90 font-mono text-[10px] uppercase tracking-[0.4em] text-white/55 sm:left-10 sm:block">
          Est. 2026
        </span>
        <span ref={(el) => { chromeRefs.current[5] = el; }} aria-hidden className="absolute right-6 top-1/2 hidden -translate-y-1/2 rotate-90 font-mono text-[10px] uppercase tracking-[0.4em] text-white/55 sm:right-10 sm:block">
          Edition 01
        </span>

        {/* Center column: badge, FLOW (DOM, aligned to WebGL), tagline, desc, CTA */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span ref={(el) => { chromeRefs.current[6] = el; }} className="mb-2 inline-flex items-center gap-2.5 rounded-full border border-white/25 px-3.5 py-1.5">
            <span className="pulse-dot relative inline-block h-1.5 w-1.5 rounded-full bg-white" />
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/80">Private beta · 2026</span>
          </span>

          {/* DOM FLOW — centered ALONE so its center == viewport center == the
              WebGL FLOW's projected center (the proven alignment). */}
          <span
            ref={domFlowRef}
            className="font-serif font-semibold leading-none tracking-tight text-white"
            style={{ fontSize: `${px}px` }}
          >
            {WORD}
          </span>

          <p ref={(el) => { chromeRefs.current[7] = el; }} className="mt-6 font-serif italic text-[clamp(1.15rem,2.4vw,1.9rem)] text-white/90">
            {tagline.join(" ")}
          </p>
          <div ref={(el) => { chromeRefs.current[8] = el; }} className="mt-3 flex flex-col gap-1 text-white/65 text-[15px] sm:text-base">
            <span>Work is changing.</span>
            <span>We&rsquo;re building what comes next.</span>
          </div>
          <div ref={(el) => { chromeRefs.current[9] = el; }} className="pointer-events-auto mt-6">
            <Link
              href="#request-access"
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#111111] px-6 py-3 text-sm font-medium text-white shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              Request Private Access
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>

        {/* Scroll cue (chrome) */}
        <div ref={(el) => { chromeRefs.current[10] = el; }} className="pointer-events-none absolute inset-x-0 bottom-10 flex flex-col items-center gap-2">
          <span className="text-white/80 text-[11px] tracking-[0.25em] font-medium">SCROLL</span>
          <span className="text-white/80 text-base animate-bounce motion-reduce:animate-none">↓</span>
        </div>

        <span className="sr-only">FLOW — The Operating System for Work.</span>
      </div>
    </section>
  );
}
