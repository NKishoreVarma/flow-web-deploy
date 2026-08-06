"use client";

import { useEffect, useRef } from "react";
import { setDimmer } from "@/lib/fieldStore";

// Dims the shared particle field while this region is in view — used to keep
// the converged orb quiet behind content-heavy sections (pillar grid, outro,
// footer) so it never competes with copy. Same ref-counted dimmer the calm
// sections use.
export default function DimZone({ id, children, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setDimmer(id, entry.isIntersecting),
      { rootMargin: "-8% 0px -8% 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      setDimmer(id, false);
    };
  }, [id]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
