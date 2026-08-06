"use client";

// The Hero's "product moment": below the gradient fold, FLOW converges into a
// giant centered O — the portal. This REUSES only the approved, real-hardware-
// confirmed mechanics from /lab/portal: DOM→WebGL FLOW alignment, the dolly,
// and O-centering. It deliberately does NOT pull in Phase C/D (the fragmented-
// work / clustering interior, still mid-review) — the camera dollies to the
// O-fill and holds, a bounded visual moment, not a scroll takeover.
//
// Contained in its own sticky section (not fixed, not a page takeover). One
// scroll value t drives it → reversible. __setHP(t) is a deterministic test hook.

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

const FONT = "/fonts/fraunces-latin-600-normal.woff";
const FOV = 45;
const WORD = "FLOW";
const fontPx = (w) => Math.min(Math.max(56, 0.1 * w), 112);
const camZ = (h) => h / (2 * Math.tan((FOV * Math.PI) / 180 / 2));
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const remap = (v, a, b) => clamp01((v - a) / (b - a));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// viewport (lint-clean, SSR-safe)
let vp = { vw: 1440, vh: 900, px: 112, reduced: false, key: "" };
function sub(cb) {
  window.addEventListener("resize", cb);
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener?.("change", cb);
  return () => {
    window.removeEventListener("resize", cb);
    mq.removeEventListener?.("change", cb);
  };
}
function snap() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const key = `${vw}x${vh}/${reduced}`;
  if (key !== vp.key) vp = { vw, vh, px: fontPx(vw), reduced, key };
  return vp;
}
const useVp = () => useSyncExternalStore(sub, snap, () => vp);

function useDotTexture() {
  return useMemo(() => {
    const s = 64;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, "rgba(90,130,255,0.9)");
    grad.addColorStop(0.4, "rgba(60,100,240,0.35)");
    grad.addColorStop(1, "rgba(60,100,240,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    return new THREE.CanvasTexture(c);
  }, []);
}

// Troika FLOW — pixel-matched to the DOM overlay (proven alignment).
function FlowText({ px, oRef }) {
  return (
    <Text
      font={FONT}
      fontSize={px}
      letterSpacing={-0.025}
      anchorX="center"
      anchorY="middle"
      color="#111111"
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

// A soft ultramarine glow visible through the O counter as the camera nears —
// a hint of depth (the intelligence beyond), NOT the fragmented-work interior.
function PortalGlow({ tRef, oRef, reduced }) {
  const ref = useRef(null);
  const tex = useDotTexture();
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    // Glow sits just behind the O counter and grows as we approach — the O
    // reads as a lit doorway. Centered on the O (oRef truck offset).
    const o = oRef.current;
    m.position.set(o.x, o.y, -34);
    m.material.opacity = reduced ? 0.35 : remap(tRef.current, 0.25, 0.95) * 0.8;
  });
  return (
    <sprite ref={ref} position={[9, 0, -34]} scale={[70, 70, 1]}>
      <spriteMaterial map={tex} transparent opacity={0} depthWrite={false} />
    </sprite>
  );
}

// Camera: rest → dolly toward the O counter (trucking so the O centers) → hold
// at the O-fill threshold. No crossing into an empty interior.
function Rig({ tRef, oRef, reduced, vh }) {
  useFrame((state) => {
    const cam = state.camera;
    const t = tRef.current;
    const zRest = camZ(vh);
    if (reduced) {
      cam.position.set(0, 0, zRest);
      cam.lookAt(0, 0, -1);
      cam.updateProjectionMatrix();
      return;
    }
    const { x: ox, y: oy } = oRef.current;
    const uxy = easeInOut(remap(t, 0.1, 0.7));
    const cx = ox * uxy;
    const cy = oy * uxy;
    // Log-linear approach (perceived size ∝ 1/z grows evenly), power3 so the
    // O-fill lands late; ends at Z_HOLD where the O ring FRAMES the viewport
    // (the counter's soft-blue depth showing through), not engulfing it.
    const Z_HOLD = 35;
    let cz;
    if (t < 0.1) cz = zRest;
    else {
      const u = remap(t, 0.1, 1) ** 3;
      cz = zRest * Math.pow(Z_HOLD / zRest, u);
    }
    cam.position.set(cx, cy, cz);
    cam.lookAt(cx, cy, cz - 1);
    cam.far = zRest * 4;
    cam.updateProjectionMatrix();
  });
  return null;
}

export default function HeroPortal() {
  const { vw, vh, px, reduced } = useVp();
  const wrapRef = useRef(null);
  const domRef = useRef(null);
  const tRef = useRef(0);
  const oRef = useRef({ x: 9, y: 0 });

  useEffect(() => {
    const apply = (t) => {
      tRef.current = clamp01(t);
      // DOM FLOW crossfades out the instant motion begins (alignment handoff).
      if (domRef.current) domRef.current.style.opacity = String(1 - remap(t, 0.02, 0.1));
    };
    window.__setHP = (t) => apply(t);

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
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      delete window.__setHP;
    };
  }, []);

  return (
    <section ref={wrapRef} style={{ height: "260vh" }} className="relative bg-bg">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* label */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center pt-28 sm:pt-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-muted">
            Enter the intelligence
          </p>
        </div>

        {/* DOM FLOW at rest (accessible + crisp), aligned to the WebGL one */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            ref={domRef}
            className="font-serif font-semibold leading-none tracking-tight text-fg"
            style={{ fontSize: `${px}px` }}
          >
            {WORD}
          </span>
        </div>

        <Canvas
          className="!absolute inset-0"
          gl={{ antialias: true, alpha: true }}
          dpr={vw < 500 ? [1, 1.5] : [1, 2]}
          camera={{ fov: FOV, position: [0, 0, camZ(900)], near: 1, far: 6000 }}
          frameloop="always"
        >
          <Rig tRef={tRef} oRef={oRef} reduced={reduced} vh={vh} />
          <PortalGlow tRef={tRef} oRef={oRef} reduced={reduced} />
          <FlowText px={px} oRef={oRef} />
        </Canvas>

        <span className="sr-only">FLOW — enter the intelligence.</span>
      </div>
    </section>
  );
}
