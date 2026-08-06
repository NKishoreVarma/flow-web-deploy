"use client";

// Isolated lab for the portal experience (standalone mode) — keeps the
// __setT/__setC/__setP test hooks for deterministic screenshots.
import PortalExperience from "@/components/PortalExperience";

export default function PortalLabPage() {
  return <PortalExperience />;
}
