"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { makeRng } from "@/components/ParticleField";

// A calm, always-drifting ambient particle field for the quiet routes so they
// feel alive instead of dead off-white — the same convergence motif from home,
// but with no convergence: just soft charcoal/blue motes drifting with a gentle
// mouse parallax. No bloom (calmer + cheaper). NormalBlending so the dots read
// as subtle darkening on the light background.

function detectTier() {
  if (typeof navigator === "undefined") return "high";
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const cores = navigator.hardwareConcurrency || 8;
  const mem = navigator.deviceMemory || 8;
  if (cores <= 4 || mem <= 4) return "low";
  return reduced ? "still" : "high";
}

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  attribute float aRandom;
  varying float vRandom;
  void main() {
    vRandom = aRandom;
    vec3 p = position;
    // slow, layered ambient drift
    p.x += sin(uTime * 0.12 + aRandom * 6.2831) * 0.5;
    p.y += cos(uTime * 0.09 + aRandom * 6.2831) * 0.5;
    p.z += sin(uTime * 0.07 + aRandom * 3.0) * 0.35;
    // depth-scaled mouse parallax (nearer motes move more)
    p.x += uMouse.x * 0.9 * (0.4 + aRandom * 0.6);
    p.y += uMouse.y * 0.6 * (0.4 + aRandom * 0.6);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(mix(1.4, 3.6, aRandom) * (12.0 / -mv.z), 1.0, 7.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `
  varying float vRandom;
  void main() {
    vec2 uv = gl_PointCoord.xy - 0.5;
    float d = length(uv);
    float alpha = smoothstep(0.5, 0.0, d);
    vec3 charcoal = vec3(0.102, 0.102, 0.102);
    vec3 blue = vec3(0.145, 0.255, 0.878);
    // a minority of motes carry the accent tint
    vec3 color = mix(charcoal, blue, step(0.82, vRandom));
    gl_FragColor = vec4(color, alpha * (0.16 + vRandom * 0.24));
  }
`;

function Motes({ count, still }) {
  const matRef = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });
  const invalidate = useThree((s) => s.invalidate);

  const { positions, randoms } = useMemo(() => {
    const rng = makeRng(24);
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Wide + shallow so the motes spread evenly across the viewport instead
      // of clustering toward the center under perspective.
      positions[i * 3] = (rng() - 0.5) * 22;
      positions[i * 3 + 1] = (rng() - 0.5) * 13;
      positions[i * 3 + 2] = (rng() - 0.5) * 2.5;
      randoms[i] = rng();
    }
    return { positions, randoms };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((state) => {
    const u = matRef.current?.uniforms;
    if (!u) return;
    u.uTime.value = state.clock.elapsedTime;
    mouse.current.x = THREE.MathUtils.lerp(mouse.current.x, state.pointer.x, 0.04);
    mouse.current.y = THREE.MathUtils.lerp(mouse.current.y, state.pointer.y, 0.04);
    u.uMouse.value.set(mouse.current.x, mouse.current.y);
    if (!still) invalidate(); // self-sustaining continuous drift
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aRandom" args={[randoms, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </points>
  );
}

const noopSubscribe = () => () => {};

export default function AmbientField() {
  const tier = useSyncExternalStore(noopSubscribe, detectTier, () => "high");
  const still = tier === "still"; // reduced motion → static field, no drift
  const low = tier === "low";
  const count = low ? 260 : 520;

  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <Canvas
        frameloop="demand"
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: !low, alpha: true, powerPreference: "high-performance" }}
        dpr={low ? 1 : [1, 1.5]}
      >
        <Motes count={count} still={still} />
      </Canvas>
    </div>
  );
}
