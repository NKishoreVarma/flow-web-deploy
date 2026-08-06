"use client";

import { useEffect, useRef } from "react";
import ParticleField from "@/components/ParticleField";
import Hero from "@/components/Hero";
import HeroPortal from "@/components/HeroPortal";
import ToolConvergence from "@/components/ToolConvergence";
import Philosophy from "@/components/Philosophy";
import ProductSequence from "@/components/ProductSequence";
import PillarGrid from "@/components/PillarGrid";
import StackSection from "@/components/StackSection";
import HomeOutro from "@/components/HomeOutro";
import Footer from "@/components/Footer";
import Integrations from "@/components/Integrations";
import DimZone from "@/components/DimZone";
import { setFieldState, useFieldStore } from "@/lib/fieldStore";
import { TOOL_NAMES } from "@/lib/flowData";

const TOOLS = TOOL_NAMES;

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

export default function Home() {
  const convergeRef = useRef(null);

  useEffect(() => {
    // Single scroll driver, rAF-throttled, no React state per frame. Anchored on
    // ToolConvergence's own position (offsetTop) rather than assuming it follows
    // Hero — so inserting the gradient Hero + HeroPortal above it doesn't shift
    // the field/tool mapping. The particle field is hidden behind the gradient
    // Hero + portal and only becomes visible here, so it converges over this zone.
    let raf = 0;
    let pending = false;

    const compute = () => {
      pending = false;
      const el = convergeRef.current;
      if (!el) return;
      const convTop = el.offsetTop; // absolute top within <main>
      const convergeH = el.offsetHeight;
      const vh = window.innerHeight;
      const scrollY = window.scrollY;

      // Field converges as ToolConvergence enters and scrolls through.
      const globalP = clamp((scrollY - convTop + vh * 0.6) / convergeH, 0, 1);
      const progress = 0.04 + globalP * 0.96;

      // Local sweep across the pinned tool labels.
      const pinnedScrollable = Math.max(convergeH - vh, 1);
      const local = clamp((scrollY - convTop) / pinnedScrollable, 0, 1);
      const index = local <= 0 ? -1 : local * TOOLS.length;

      setFieldState(progress, index);
      useFieldStore.getState().invalidate?.(); // render one frame (demand loop)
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
    };
  }, []);

  return (
    <main className="relative">
      <ParticleField />

      <Hero />

      {/* Contained O-portal product moment (approved mechanics only) */}
      <HeroPortal />

      <div ref={convergeRef}>
        <ToolConvergence tools={TOOLS} />
      </div>

      <Philosophy />

      <ProductSequence />

      {/* Lower content region — keep the converged orb quiet behind the copy */}
      <DimZone id="home-content">
        <StackSection />
        <PillarGrid />
        <Integrations />
        <HomeOutro />
        <Footer />
      </DimZone>
    </main>
  );
}
