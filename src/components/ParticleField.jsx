"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { useFieldStore } from "@/lib/fieldStore";
import FieldMesh from "@/components/FieldMesh";

// Rough device tier. hardwareConcurrency / deviceMemory are cheap proxies;
// reduced-motion always drops to low. Low tier renders fewer particles, skips
// bloom (the expensive full-screen pass), and caps DPR at 1.
function detectTier() {
  if (typeof navigator === "undefined") return "high";
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  // Reduced motion → "still": no autonomous drift, no continuous render; the
  // field only updates in response to scroll. Also uses the lighter settings.
  if (reduced) return "still";
  const cores = navigator.hardwareConcurrency || 8;
  const mem = navigator.deviceMemory || 8;
  if (cores <= 4 || mem <= 4) return "low";
  return "high";
}

// --- Shader material -------------------------------------------------

export const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress; // 0 = scattered ambient field, 1 = fully converged
  uniform vec2 uMouse;

  attribute vec3 aTarget;
  attribute float aRandom;

  varying float vRandom;
  varying float vFocus; // 0 = in focus (sharp), 1 = far out of focus (bokeh)

  void main() {
    vRandom = aRandom;

    // gentle ambient drift for the scattered state
    vec3 drift = position;
    drift.x += sin(uTime * 0.15 + aRandom * 6.2831) * 0.25;
    drift.y += cos(uTime * 0.12 + aRandom * 6.2831) * 0.25;
    drift.z += sin(uTime * 0.1 + aRandom * 3.0) * 0.2;

    // subtle mouse parallax, stronger for particles nearer camera
    drift.x += uMouse.x * 0.6 * (1.0 - aRandom * 0.5);
    drift.y += uMouse.y * 0.4 * (1.0 - aRandom * 0.5);

    vec3 pos = mix(drift, aTarget, uProgress);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

    // --- Depth of field ---------------------------------------------------
    // Distance from camera (~5–11 scattered, ~6 converged). The focal plane
    // sits on the convergence point, so mid-depth motes are crisp and both the
    // nearest and farthest fall out of focus — real z-depth, like a title
    // sequence rather than a flat scatter.
    float depth = -mvPosition.z;
    vFocus = clamp(abs(depth - 6.0) / 4.5, 0.0, 1.0);

    // Base size still attenuates with distance (nearer = bigger). Out-of-focus
    // motes swell slightly into softer bokeh discs.
    float size = mix(1.3, 2.8, aRandom) * (1.0 + uProgress * 2.2) * (1.0 + vFocus * 0.7);
    gl_PointSize = clamp(size * (12.0 / depth), 1.0, 30.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const fragmentShader = /* glsl */ `
  uniform float uProgress;
  varying float vRandom;
  varying float vFocus;

  void main() {
    vec2 uv = gl_PointCoord.xy - 0.5;
    float d = length(uv);

    // Focus drives edge softness: in-focus motes are crisp discs, out-of-focus
    // ones dissolve into soft bokeh. Also dim the out-of-focus motes so the
    // sharp ones read as the foreground.
    float soft = mix(0.05, 0.42, vFocus);
    float alpha = 1.0 - smoothstep(0.5 - soft, 0.5, d);
    float focusAlpha = mix(1.0, 0.42, vFocus);

    // Converged motes push toward a luminous ultramarine (brighter than the
    // resting charcoal) so the FLOW core reads as vivid blue LIGHT, not a dim
    // navy dot. Nearly all motes turn blue at full convergence.
    vec3 charcoal = vec3(0.102, 0.102, 0.102);
    vec3 blue = vec3(0.22, 0.36, 1.0);
    float toBlue = clamp(uProgress * 1.8, 0.0, 1.0) * (0.55 + vRandom * 0.45);
    vec3 color = mix(charcoal, blue, toBlue);
    // extra brightness lift on the converged core for a rich bloom
    color += blue * toBlue * uProgress * 0.6;

    gl_FragColor = vec4(color, alpha * focusAlpha * mix(0.35, 1.0, uProgress));
  }
`;

// Deterministic PRNG (mulberry32) — React's purity rules flag Math.random
// inside useMemo as an impure call, so we seed our own generator instead.
// Same seed always produces the same field layout.
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Field({ count, still }) {
  const materialRef = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });
  const invalidate = useThree((s) => s.invalidate);

  // Geometry is built ONCE per count and never recreated on re-render.
  const { positions, targets, randoms } = useMemo(() => {
    const rng = makeRng(1337);
    const positions = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const randoms = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // scattered starting field — wide, shallow box
      positions[i * 3] = (rng() - 0.5) * 14;
      positions[i * 3 + 1] = (rng() - 0.5) * 8;
      positions[i * 3 + 2] = (rng() - 0.5) * 6 - 2;

      // convergence target — tight glowing sphere at origin
      const r = 0.15 + rng() * 0.25;
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      targets[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      targets[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      targets[i * 3 + 2] = r * Math.cos(phi);

      randoms[i] = rng();
    }

    return { positions, targets, randoms };
  }, [count]);

  // Uniforms object is created ONCE (stable reference, one Vector2). The old
  // build recreated this literal every render, thrashing the material.
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0.04 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  // Expose invalidate so the scroll driver can request a single frame when the
  // loop is otherwise idle (frameloop="demand").
  useEffect(() => {
    useFieldStore.setState({ invalidate });
  }, [invalidate]);

  useFrame((state) => {
    const u = materialRef.current?.uniforms;
    if (!u) return;

    // Read the scroll-driven target from the store — no prop, no re-render.
    const target = useFieldStore.getState().progress;

    // Reduced motion: no autonomous animation. uTime stays frozen (no drift),
    // mouse parallax off, and progress snaps to the scroll target. We don't
    // self-invalidate, so the field only re-renders when the scroll driver
    // requests a frame — scroll response without perpetual motion.
    if (still) {
      u.uProgress.value = target;
      u.uMouse.value.set(0, 0);
      return;
    }

    u.uTime.value = state.clock.elapsedTime;
    u.uProgress.value = THREE.MathUtils.lerp(u.uProgress.value, target, 0.04);

    mouse.current.x = THREE.MathUtils.lerp(mouse.current.x, state.pointer.x, 0.05);
    mouse.current.y = THREE.MathUtils.lerp(mouse.current.y, state.pointer.y, 0.05);
    u.uMouse.value.set(mouse.current.x, mouse.current.y);

    // Keep the demand loop alive only while there's something to animate:
    // the scattered field drifts, and the convergence lerp is still settling.
    // Once converged and settled, we stop requesting frames → the GPU idles.
    const settling = Math.abs(u.uProgress.value - target) > 0.001;
    const scattered = target < 0.82;
    if (scattered || settling) invalidate();
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aTarget" args={[targets, 3]} />
        <bufferAttribute attach="attributes-aRandom" args={[randoms, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </points>
  );
}

const noopSubscribe = () => () => {};

export default function ParticleField() {
  // Resolve device tier without set-state-in-effect and without a hydration
  // mismatch: the server snapshot is "high", the client reads the real tier.
  const tier = useSyncExternalStore(noopSubscribe, detectTier, () => "high");
  const still = tier === "still"; // reduced motion → frozen, scroll-only
  const low = tier === "low" || still; // both use the lighter render settings
  const count = low ? 700 : 1400;

  // Dim ONLY the particle orb (Canvas) when a section requests it — NOT the
  // gradient-mesh atmosphere. The mesh is the sapphire "light behind the page"
  // and must stay present the full scroll; only the bright converged core is
  // quieted behind copy-heavy sections. Read imperatively (no Canvas re-render).
  const orbRef = useRef(null);
  useEffect(() => {
    const apply = (state) => {
      if (orbRef.current) orbRef.current.style.opacity = String(state.dim);
    };
    apply(useFieldStore.getState());
    return useFieldStore.subscribe(apply);
  }, []);

  return (
    <div className="fixed inset-0 -z-10">
      {/* Atmospheric sapphire depth — NEVER dimmed, present the whole page */}
      <FieldMesh />

      {/* The particle orb — this alone dims behind Philosophy/ProductSequence */}
      <div
        ref={orbRef}
        className="absolute inset-0 transition-opacity duration-700 ease-out"
      >
        <Canvas
          className="!absolute inset-0"
          frameloop="demand"
          camera={{ position: [0, 0, 6], fov: 45 }}
          gl={{ antialias: !low, alpha: true, powerPreference: "high-performance" }}
          dpr={low ? 1 : [1, 1.5]}
        >
          <Field count={count} still={still} />
          {/* Bloom is the expensive pass — skipped entirely on low-tier GPUs. */}
          {low ? null : (
            <EffectComposer>
              {/* Threshold still gates the scattered charcoal dots (they stay
                  crisp), but intensity is raised and the threshold lowered so the
                  densely-overlapping CONVERGED sapphire core blooms into a rich,
                  visible deep-blue glow — the Hermès-sapphire "light" moment. */}
              <Bloom
                intensity={1.9}
                luminanceThreshold={0.28}
                luminanceSmoothing={0.75}
                radius={0.85}
                mipmapBlur
              />
            </EffectComposer>
          )}
        </Canvas>
      </div>

      {/* Soft vignette over the particles for depth (off-white still dominant) */}
      <div className="field-vignette" />
    </div>
  );
}
