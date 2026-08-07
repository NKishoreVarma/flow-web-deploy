"use client";

import { useSyncExternalStore } from "react";

// Shared prefers-reduced-motion reader. useSyncExternalStore keeps it lint-clean
// (no setState-in-effect) and SSR-safe: the server snapshot is `false` (render
// the full animated version), the client resolves the real preference on mount.
function subscribe(cb) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener?.("change", cb);
  return () => mq.removeEventListener?.("change", cb);
}
const getSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getServerSnapshot = () => false;

export default function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
