"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ParticleField from "@/components/ParticleField";
import Hero from "@/components/Hero";
import ToolConvergence from "@/components/ToolConvergence";
import Philosophy from "@/components/Philosophy";
import ProductSequence from "@/components/ProductSequence";
import PillarGrid from "@/components/PillarGrid";
import StackSection from "@/components/StackSection";
import HomeOutro from "@/components/HomeOutro";
import Footer from "@/components/Footer";
import Integrations from "@/components/Integrations";
import DimZone from "@/components/DimZone";
import { TOOL_NAMES } from "@/lib/flowData";

const TOOLS = TOOL_NAMES;

export default function Home() {
  // The scroll-driven sections now own their own GSAP ScrollTrigger pin+scrub
  // timelines. ToolConvergence drives the shared particle field convergence from
  // its scrub value; ProductSequence drives its comet from its own. No global
  // hand-rolled scroll driver anymore.
  //
  // The home page stacks TWO pinned sections (ToolConvergence, then
  // ProductSequence). Each pin inserts a tall spacer that shifts everything
  // below it, so every pin's start/end depends on the exact document height at
  // measure time. Two things move that height AFTER ScrollTrigger first measures:
  // the Hero collapses 320vh→100vh once the client resolves reduced-motion, and
  // web fonts settle line boxes. If we don't re-measure, the second pin keeps
  // stale coordinates and the two sections overlap (seen only under reduced
  // motion, where the Hero actually changes size).
  //
  // A ResizeObserver on <body> recomputes all pin positions whenever the total
  // page height changes — catching the Hero collapse, font loads, and any late
  // reflow, in document order. Guarded against the self-trigger loop (refresh
  // itself adjusts spacer heights) by only refreshing on a meaningful delta.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    let lastH = -1;
    let raf = 0;
    // Re-measure only when the page height actually changed (idempotent, and
    // avoids the refresh→spacer→resize feedback loop).
    const refresh = () => {
      raf = 0;
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastH) < 4) return;
      lastH = h;
      ScrollTrigger.refresh();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(refresh);
    };

    // The Hero collapses 320vh→100vh in a commit AFTER hydration (reduced motion),
    // and that reflow can land a few frames later than this effect's first frame.
    // Fire across the first second so we always catch the settled height whenever
    // it happens; the height guard makes the extra calls no-ops once converged.
    const timers = [0, 120, 350, 700, 1100].map((t) => setTimeout(schedule, t));
    // And keep watching for any later reflow (fonts, resizes, dynamic content).
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    document.fonts?.ready.then(schedule).catch(() => {});

    return () => {
      timers.forEach(clearTimeout);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <main className="relative">
      <ParticleField />

      {/* The Hero IS the animation — the landing hero's FLOW zooms through its
          own O into the site. One continuous shot; no second FLOW section. */}
      <Hero />

      <ToolConvergence tools={TOOLS} />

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
