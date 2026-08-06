"use client";

// PHASE A · sub-gate 2 — FLOW → O → PORTAL → interior (isolated prototype).
// The FLOW text is at world z=0; work-fragments live behind it (z<0). The
// camera dollies forward AND trucks toward the O's counter center, so the O
// centers as F·L·W exit frame, then the camera passes THROUGH the counter (a
// real hole in the glyph) into the fragment field. Everything is a pure
// function of one scroll value t (0→1) → scroll-up reconstructs perfectly.
//
// Alignment (proven in sub-gate 1) is the t=0 rest state: DOM FLOW crisp on
// top, pixel-matched WebGL FLOW beneath; DOM cross-fades out the instant t>0.
//
// window.__setT(t) forces a deterministic state for screenshots/testing.

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { makeRng } from "@/components/ParticleField";

const FONT = "/fonts/fraunces-latin-600-normal.woff";
const FOV = 45;
const WORD = "FLOW";
const Z_INTERIOR = 400; // where the camera settles inside the work field
// Nearest depth any work object may occupy. The camera settles at z=-Z_INTERIOR
// and flies from the O plane down to it, so every object must stay this far
// AHEAD of the settled camera — otherwise 1/z perspective blows near cards up
// to screen-dominating bars. Enforced on scatter, centroids, AND gather.
const MIN_AHEAD = 400;
const Z_FLOOR = Z_INTERIOR + MIN_AHEAD; // 800: min allowed object depth
// Tunnel = many pixel-identical FLOW copies receding in z. Because they share
// the exact O counter shape, the stacked holes form a real tunnel the camera
// flies through; the ink walls sweep past frame edges. Invisible at rest.
const TUNNEL_LAYERS = 14;
const TUNNEL_SPACING = 9; // world units between layers (z: -9 … -126)

const fontPx = (w) => Math.min(Math.max(56, 0.1 * w), 112);
const camZ = (h) => h / (2 * Math.tan((FOV * Math.PI) / 180 / 2));
const easeInOut = gsap.parseEase("power2.inOut");
const easeIn = gsap.parseEase("power2.in");
const easeOut = gsap.parseEase("power2.out");
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const remap = (v, a, b) => clamp01((v - a) / (b - a));

// ── viewport (lint-clean, SSR-safe via useSyncExternalStore) ────────────────
let vpCache = { vw: 1440, vh: 900, px: 112, reduced: false, key: "" };
function vpSubscribe(cb) {
  window.addEventListener("resize", cb);
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener?.("change", cb);
  return () => {
    window.removeEventListener("resize", cb);
    mq.removeEventListener?.("change", cb);
  };
}
function vpSnapshot() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const key = `${vw}x${vh}/${reduced}`;
  if (key !== vpCache.key) vpCache = { vw, vh, px: fontPx(vw), reduced, key };
  return vpCache; // stable ref unless changed
}
const vpServer = () => vpCache;
const useViewport = () => useSyncExternalStore(vpSubscribe, vpSnapshot, vpServer);

function useDotTexture() {
  return useMemo(() => {
    const s = 64;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.5)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    return new THREE.CanvasTexture(c);
  }, []);
}

// Abstract "work card" — a document/message/ticket stand-in. No logos: a
// rounded panel with a title bar and a few content lines, neutral ink on paper.
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function useCardTexture() {
  return useMemo(() => {
    const w = 168;
    const h = 116;
    const c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    const g = c.getContext("2d");
    g.scale(2, 2);
    g.clearRect(0, 0, w, h);
    // Outlined "wireframe" card — barely-there fill so it reads on off-white,
    // crisp charcoal border + content lines (on-brand with the frame system).
    roundRect(g, 5, 5, w - 10, h - 10, 9);
    g.fillStyle = "rgba(28,28,30,0.10)"; // faint fill so the shape reads when small
    g.fill();
    g.strokeStyle = "rgba(26,26,26,0.6)";
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = "rgba(26,26,26,0.42)"; // title bar
    roundRect(g, 16, 22, w - 60, 9, 3);
    g.fill();
    g.fillStyle = "rgba(26,26,26,0.22)"; // content lines
    for (const [ly, lw] of [[46, w - 32], [61, w - 32], [76, w - 54]]) {
      roundRect(g, 16, ly, lw, 6, 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }, []);
}


// Shared field data — the SAME cards + cluster assignments feed both the cards
// (WorkCards) and the connection lines/nodes (Relationships), so relationships
// align exactly with the objects they connect. Each card is scattered globally
// (fragmentation) but assigned to its NEAREST cluster centroid, so on CONNECT it
// gathers locally into a tidy structure rather than flying across the space.
function buildField(count, seed) {
  const rng = makeRng(seed);
  const K = Math.max(6, Math.round(count / 6.5));
  const clusters = [];
  for (let k = 0; k < K; k++) {
    // Centroids kept a touch beyond the floor so gathering never pulls cards
    // in front of it toward the camera.
    const depth = Z_FLOOR + 120 + rng() * 1000;
    const spread = 130 + depth * 0.4;
    clusters.push({ x: (rng() - 0.5) * spread, y: (rng() - 0.5) * spread * 0.7, z: -depth });
  }
  const cards = [];
  for (let i = 0; i < count; i++) {
    const depth = Z_FLOOR + Math.pow(rng(), 1.25) * 1400;
    const spread = 200 + depth * 0.5;
    const x = (rng() - 0.5) * spread;
    const y = (rng() - 0.5) * spread * 0.72;
    const z = -depth;
    // nearest cluster
    let ci = 0;
    let best = Infinity;
    for (let k = 0; k < K; k++) {
      const dx = clusters[k].x - x, dy = clusters[k].y - y, dz = clusters[k].z - z;
      const d = dx * dx + dy * dy + dz * dz;
      if (d < best) { best = d; ci = k; }
    }
    cards.push({
      x, y, z,
      rx: (rng() - 0.5) * 0.5, ry: (rng() - 0.5) * 0.7, rz: (rng() - 0.5) * 0.3,
      s: 48 + rng() * 82,
      cluster: ci,
      blue: rng() > 0.88,
    });
  }
  return { cards, clusters, K };
}

// How far a card travels toward its cluster centroid at full connect. Higher =
// tighter, more legible clusters (the CONNECT moment reads clearly). Shared by
// cards + lines so relationships stay attached to the objects.
const GATHER = 0.74;
const cardPos = (card, cl, connect, out) => {
  const g = GATHER * connect;
  out.set(
    card.x + (cl.x - card.x) * g,
    card.y + (cl.y - card.y) * g,
    card.z + (cl.z - card.z) * g
  );
  // Hard floor: never let a card come closer than Z_FLOOR to the origin/camera,
  // in any connect state — the guarantee against perspective blow-up.
  if (out.z > -Z_FLOOR) out.z = -Z_FLOOR;
  return out;
};

// Instanced work cards. Built imperatively (matrices baked in) + <primitive> +
// frustumCulled=false — sidesteps R3F's args-recreation zeroing instanceMatrix
// and the base-geometry frustum cull. On CONNECT the cards gather toward their
// clusters and shift color neutral → recognized-blue (the color-state story).
const _CARD_NEUTRAL = new THREE.Color("#ffffff");
const _CARD_BLUE = new THREE.Color("#6f8dff");
function WorkCards({ field, tRef, connectRef, reduced }) {
  const tex = useCardTexture();
  const count = field.cards.length;

  const mesh = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      map: tex, side: THREE.DoubleSide, transparent: true, opacity: 0,
      depthWrite: false, toneMapped: false,
    });
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.frustumCulled = false;
    const obj = new THREE.Object3D();
    field.cards.forEach((c, i) => {
      obj.position.set(c.x, c.y, c.z);
      obj.rotation.set(c.rx, c.ry, c.rz);
      obj.scale.set(c.s, c.s * 0.68, 1);
      obj.updateMatrix();
      m.setMatrixAt(i, obj.matrix);
      m.setColorAt(i, c.blue ? _CARD_BLUE : _CARD_NEUTRAL);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    return m;
  }, [field, tex, count]);

  const meshRef = useRef(null);
  const obj = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const lastConnect = useRef(-1);

  useEffect(() => () => {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }, [mesh]);

  useFrame(() => {
    const m = meshRef.current;
    if (!m) return;
    const t = tRef.current;
    m.material.opacity = (reduced ? t : remap(t, 0.72, 0.99)) * 0.8;

    // Gather + recolor only while connect is changing (cheap; ~80 instances).
    const connect = connectRef.current;
    if (Math.abs(connect - lastConnect.current) > 0.0005) {
      lastConnect.current = connect;
      field.cards.forEach((c, i) => {
        const cl = field.clusters[c.cluster];
        cardPos(c, cl, connect, pos);
        obj.position.copy(pos);
        obj.rotation.set(c.rx, c.ry, c.rz);
        obj.scale.set(c.s, c.s * 0.68, 1);
        obj.updateMatrix();
        m.setMatrixAt(i, obj.matrix);
        col.copy(c.blue ? _CARD_BLUE : _CARD_NEUTRAL).lerp(_CARD_BLUE, connect);
        m.setColorAt(i, col);
      });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  });

  return <primitive object={mesh} ref={meshRef} />;
}

// Relationships — the CONNECT visualization. As `connect` grows, thin lines
// draw from each card to its cluster centroid (recognition → connection), and a
// small FLOW-blue node brightens at each centroid (the emergent structure, a
// synthesized "project"). Line endpoints follow the cards as they gather.
function Relationships({ field, connectRef }) {
  const linesRef = useRef(null);
  const nodesRef = useRef(null);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const dot = useDotTexture();

  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(field.cards.length * 2 * 3), 3));
    return g;
  }, [field]);

  const nodeMesh = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      map: dot, color: "#2a5fff", transparent: true, opacity: 0,
      depthWrite: false, toneMapped: false, blending: THREE.NormalBlending,
    });
    const m = new THREE.InstancedMesh(geo, mat, field.K);
    m.frustumCulled = false;
    const obj = new THREE.Object3D();
    field.clusters.forEach((cl, k) => {
      obj.position.set(cl.x, cl.y, cl.z);
      obj.scale.set(46, 46, 1);
      obj.updateMatrix();
      m.setMatrixAt(k, obj.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    return m;
  }, [field, dot]);

  useEffect(() => () => {
    lineGeo.dispose();
    nodeMesh.geometry.dispose();
    nodeMesh.material.dispose();
  }, [lineGeo, nodeMesh]);

  useFrame(() => {
    const connect = connectRef.current;
    const lines = linesRef.current;
    if (lines) {
      const arr = lines.geometry.attributes.position.array;
      field.cards.forEach((c, i) => {
        const cl = field.clusters[c.cluster];
        cardPos(c, cl, connect, pos);
        arr[i * 6] = pos.x; arr[i * 6 + 1] = pos.y; arr[i * 6 + 2] = pos.z;
        arr[i * 6 + 3] = cl.x; arr[i * 6 + 4] = cl.y; arr[i * 6 + 5] = cl.z;
      });
      lines.geometry.attributes.position.needsUpdate = true;
      lines.material.opacity = remap(connect, 0.05, 0.45) * 0.9;
    }
    if (nodesRef.current) nodesRef.current.material.opacity = remap(connect, 0.3, 1) * 0.95;
  });

  return (
    <group>
      <lineSegments ref={linesRef} geometry={lineGeo} frustumCulled={false}>
        <lineBasicMaterial color="#3f77ff" transparent opacity={0} depthWrite={false} toneMapped={false} />
      </lineSegments>
      <primitive object={nodeMesh} ref={nodesRef} />
    </group>
  );
}

// Sparse "thread" fragments — thin disconnected line-segments (a message trail,
// a half-relationship) among the cards. Disconnected = neutral gray.
function WorkLines({ count, tRef, connectRef, reduced }) {
  const mesh = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: "#6b6b6b",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.frustumCulled = false;
    const obj = new THREE.Object3D();
    const rng = makeRng(77);
    for (let i = 0; i < count; i++) {
      const depth = Z_FLOOR + Math.pow(rng(), 1.25) * 1400; // kept ahead of camera
      const spread = 200 + depth * 0.5;
      obj.position.set((rng() - 0.5) * spread, (rng() - 0.5) * spread * 0.72, -depth);
      obj.rotation.set(0, 0, rng() * Math.PI);
      obj.scale.set(34 + rng() * 90, 1.1, 1);
      obj.updateMatrix();
      m.setMatrixAt(i, obj.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    return m;
  }, [count]);

  const meshRef = useRef(null);
  useEffect(() => () => {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }, [mesh]);

  useFrame(() => {
    const t = tRef.current;
    // Ambient disconnected threads fade out as real relationships form, so the
    // CONNECT moment isn't cluttered by the "noise" of the fragmented state.
    const fade = 1 - remap(connectRef.current, 0.05, 0.5);
    if (meshRef.current) meshRef.current.material.opacity = (reduced ? t : remap(t, 0.74, 0.99)) * 0.22 * fade;
  });

  return <primitive object={mesh} ref={meshRef} />;
}

// Fine metadata dust — the far-field texture behind the cards. Neutral gray
// dominant, a few faint blue (state = disconnected).
function Fragments({ count, tRef, reduced }) {
  const ref = useRef(null);
  const dot = useDotTexture();

  const geometry = useMemo(() => {
    const rng = makeRng(20);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const gray = new THREE.Color("#8a8a8a");
    const blue = new THREE.Color("#2a5fff");
    for (let i = 0; i < count; i++) {
      const depth = Z_FLOOR + Math.pow(rng(), 1.7) * 2200; // kept ahead of camera
      const spread = 260 + depth * 0.75;
      positions[i * 3] = (rng() - 0.5) * spread;
      positions[i * 3 + 1] = (rng() - 0.5) * spread * 0.72;
      positions[i * 3 + 2] = -depth;
      const c = rng() > 0.86 ? blue : gray;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, [count]);

  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const t = tRef.current;
    const target = reduced ? t : remap(t, 0.08, 0.6);
    m.material.opacity = target * 0.9;
    m.rotation.z = state.clock.elapsedTime * 0.006;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={4.5}
        map={dot}
        vertexColors
        transparent
        opacity={0}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.NormalBlending}
      />
    </points>
  );
}

function FlowText({ px, oRef }) {
  return (
    <Text
      font={FONT}
      fontSize={px}
      letterSpacing={-0.025}
      anchorX="center"
      anchorY="middle"
      color="#1a1a1a"
      depthWrite={false}
      onSync={(t) => {
        const gb = t.textRenderInfo?.glyphBounds;
        const bb = t.textRenderInfo?.blockBounds;
        if (gb && bb && gb.length >= 12) {
          const blockCx = (bb[0] + bb[2]) / 2;
          const blockCy = (bb[1] + bb[3]) / 2;
          oRef.current = { x: (gb[8] + gb[10]) / 2 - blockCx, y: (gb[9] + gb[11]) / 2 - blockCy };
          if (typeof window !== "undefined") window.__portalO = oRef.current;
        }
      }}
    >
      {WORD}
    </Text>
  );
}

// Receding stack of identical FLOW copies = the tunnel wall. Opacity 0 at rest
// (so it never disturbs the DOM/WebGL alignment); fades in for the crossing.
// Each layer fades out as the camera reaches it so nothing pops behind the eye.
function TunnelText({ px, tRef, reduced }) {
  const group = useRef(null);
  const layers = useMemo(() => Array.from({ length: TUNNEL_LAYERS }, (_, i) => i), []);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const t = tRef.current;
    const camZpos = state.camera.position.z;
    // Reduced motion has no camera crossing → no tunnel at all.
    // Otherwise: fades in just before the crossing, out once inside.
    const tunnelIn = reduced ? 0 : remap(t, 0.6, 0.82) * (1 - remap(t, 0.97, 1));
    for (let i = 0; i < g.children.length; i++) {
      const mesh = g.children[i];
      const lz = mesh.position.z;
      // fade a layer out as the camera passes within ~14u of it (avoids a flat
      // ink plane flashing across the eye) and once it's behind the camera.
      const dist = camZpos - lz; // >0 while layer is ahead of camera
      const nearFade = THREE.MathUtils.clamp((dist - 2) / 14, 0, 1);
      const depthFade = 0.35 + 0.65 * (1 - i / TUNNEL_LAYERS); // nearer = stronger
      const op = tunnelIn * nearFade * depthFade * 0.5;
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
          color="#141414"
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

// Soft blue "light at the end" — entering FLOW's understanding. Far in the
// interior, grows as we approach. Reuses a radial sprite (cheap).
function InteriorGlow({ tRef, reduced }) {
  const ref = useRef(null);
  const tex = useDotTexture();
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    // A beckoning light while crossing the tunnel, then it recedes so the
    // settled interior stays calm/pale (fragmentation = neutral; the blue of
    // understanding arrives later, in Phase D). Triangular bump, capped low.
    const t = tRef.current;
    const rise = remap(t, 0.78, 0.9);
    const fall = 1 - remap(t, 0.9, 1);
    m.material.opacity = reduced ? 0 : rise * fall * 0.32;
  });
  return (
    <sprite ref={ref} position={[0, 0, -Z_INTERIOR - 120]} scale={[560, 560, 1]}>
      <spriteMaterial map={tex} color="#668eff" transparent opacity={0} depthWrite={false} />
    </sprite>
  );
}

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
    const uxy = easeInOut(remap(t, 0.1, 0.62));
    const cx = ox * uxy;
    const cy = oy * uxy;

    // Exponential (log-linear) approach so PERCEIVED size (∝1/z) grows evenly,
    // with a power3 exponent so it's slow at first and the O-fill climax lands
    // late (~t 0.77) with room to breathe. Then a deliberately SLOW pass
    // through the plane (the ~tunnel), then settle into the interior.
    const Z_EDGE = 5; // z where the O ring is at the frame
    const Z_TUNNEL_END = -(TUNNEL_SPACING * (TUNNEL_LAYERS + 1)); // past last layer
    let cz;
    if (t < 0.1) cz = zRest;
    else if (t < 0.8) {
      const u = remap(t, 0.1, 0.8);
      cz = zRest * Math.pow(Z_EDGE / zRest, u * u * u); // slow → accelerating zoom
    } else if (t < 0.94) {
      // Lingering tunnel: sweep from the O plane through the full stack of
      // layers at a steady pace so the walls read as a real corridor.
      cz = THREE.MathUtils.lerp(Z_EDGE, Z_TUNNEL_END, easeInOut(remap(t, 0.8, 0.94)));
    } else {
      cz = THREE.MathUtils.lerp(Z_TUNNEL_END, -Z_INTERIOR, easeOut(remap(t, 0.94, 1)));
    }

    cam.position.set(cx, cy, cz);
    cam.lookAt(cx, cy, cz - 1);
    cam.far = zRest * 4;
    cam.updateProjectionMatrix();
  });
  return null;
}

export default function PortalExperience({ embedded = false }) {
  const { vw, vh, px, reduced } = useViewport();
  const tRef = useRef(0);
  const connectRef = useRef(0);
  const oRef = useRef({ x: 48, y: 0 });
  const domRef = useRef(null);
  const tagRef = useRef(null);
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const beatFragRef = useRef(null); // "Work happens everywhere."
  const beatConnRef = useRef(null); // "FLOW understands it together."
  const isMobile = vw < 500;
  const count = isMobile ? 650 : 1500; // metadata dust
  const cardCount = isMobile ? 24 : 52; // work cards (thinned for clearer clusters)
  const lineCount = isMobile ? 16 : 32; // thread fragments
  const field = useMemo(() => buildField(cardCount, 41), [cardCount]);

  useEffect(() => {
    const applyT = (t) => {
      tRef.current = t;
      if (domRef.current) domRef.current.style.opacity = String(1 - remap(t, 0.02, 0.08));
      if (tagRef.current) tagRef.current.style.opacity = String(1 - remap(t, 0.0, 0.06));
    };
    // Two phases over one scroll: [0,0.6] = FLOW→O→portal→interior (t), then
    // [0.6,1] = the CONNECT sequence (relationships form). Both reversible.
    const apply = (p) => {
      const c = clamp01((p - 0.6) / 0.4);
      applyT(clamp01(p / 0.6));
      connectRef.current = c;
      // Copy beats: the fragmentation line holds while work is scattered, then
      // yields to the understanding line as relationships form.
      if (beatFragRef.current)
        beatFragRef.current.style.opacity = String(remap(p, 0.5, 0.6) * (1 - remap(c, 0.15, 0.4)));
      if (beatConnRef.current)
        beatConnRef.current.style.opacity = String(remap(c, 0.45, 0.75) * (1 - remap(p, 0.97, 1)));
      // Embedded: fade the whole stage out at the very end so the next DOM
      // section scrolls in cleanly (no hard cut) as the sticky pin releases.
      if (embedded && stageRef.current)
        stageRef.current.style.opacity = String(1 - remap(p, 0.94, 1));
    };
    window.__setT = (t) => applyT(clamp01(t)); // portal state (screenshots)
    window.__setC = (c) => (connectRef.current = clamp01(c)); // connect state
    window.__setP = (p) => apply(clamp01(p)); // combined scroll progress

    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: wrapRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => apply(self.progress),
    });
    apply(0);

    return () => {
      st.kill();
      delete window.__setT;
      delete window.__setC;
      delete window.__setP;
    };
  }, [embedded]);

  return (
    <div ref={wrapRef} style={{ height: "800vh" }}>
      {/* Standalone (lab): fixed overlay. Embedded (homepage): sticky stage that
          pins through this section then releases, handing off to the next. */}
      <div
        ref={stageRef}
        className={`${embedded ? "sticky top-0 h-screen overflow-hidden" : "fixed inset-0"} bg-bg`}
      >
        {/* FLOW centered ALONE so its geometric center == viewport center ==
            the WebGL FLOW's projected center (the alignment fix). */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            ref={domRef}
            className="font-serif font-semibold leading-none tracking-tight text-fg"
            style={{ fontSize: `${px}px` }}
          >
            {WORD}
          </span>
        </div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            ref={tagRef}
            className="font-serif italic text-fg text-[clamp(1.1rem,2.2vw,1.75rem)]"
            style={{ transform: `translateY(${px * 0.72}px)` }}
          >
            The Operating System for Work.
          </span>
        </div>

        <Canvas
          className="!absolute inset-0"
          gl={{ antialias: true, alpha: true }}
          dpr={vw < 500 ? [1, 1.5] : [1, 2]}
          camera={{ fov: FOV, position: [0, 0, camZ(900)], near: 1, far: 6000 }}
          frameloop="always"
        >
          <fog attach="fog" args={["#f7f5f1", camZ(vh) * 0.6, camZ(vh) * 2.3]} />
          <Rig tRef={tRef} oRef={oRef} reduced={reduced} vh={vh} />
          <InteriorGlow tRef={tRef} reduced={reduced} />
          <Fragments count={count} tRef={tRef} reduced={reduced} />
          <WorkLines count={lineCount} tRef={tRef} connectRef={connectRef} reduced={reduced} />
          <Relationships field={field} connectRef={connectRef} />
          <WorkCards field={field} tRef={tRef} connectRef={connectRef} reduced={reduced} />
          <TunnelText px={px} tRef={tRef} reduced={reduced} />
          <FlowText px={px} oRef={oRef} />
        </Canvas>

        {/* Copy beats — the words deliver the knife the visual already showed. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[14%] flex flex-col items-center gap-2 px-6 text-center">
          <span
            ref={beatFragRef}
            className="font-serif text-fg text-[clamp(1.5rem,4vw,3rem)] leading-tight tracking-tight"
            style={{ opacity: 0 }}
          >
            Work happens everywhere.
          </span>
          <span
            ref={beatConnRef}
            className="absolute font-serif italic text-fg text-[clamp(1.5rem,4vw,3rem)] leading-tight tracking-tight"
            style={{ opacity: 0 }}
          >
            FLOW understands it together.
          </span>
        </div>

        {!embedded && (
          <div className="pointer-events-none absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            portal lab · {reduced ? "reduced-motion" : "motion"} · {Math.round(px)}px · {vw}w
          </div>
        )}
      </div>
    </div>
  );
}
