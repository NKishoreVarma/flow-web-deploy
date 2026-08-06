"use client";

import { useSyncExternalStore } from "react";
import { avgProgress } from "@/lib/flowData";

// A small live readout that makes the site feel like something is running
// behind it: a ticking UTC clock next to a build-status phrase derived from the
// real /status bar values (avgProgress), in FLOW's engineering-diary voice.
//
// Driven by useSyncExternalStore so the clock is a proper external source
// (lint-clean, SSR-safe): the server snapshot is a stable placeholder, the
// client subscribes to a 1s tick. getSnapshot caches per-second so React
// doesn't see a new string on every render.
const PLACEHOLDER = "--:--:-- UTC";
let cachedSec = -1;
let cachedStr = PLACEHOLDER;

function getSnapshot() {
  const d = new Date();
  const sec = Math.floor(d.getTime() / 1000);
  if (sec !== cachedSec) {
    const p = (n) => String(n).padStart(2, "0");
    cachedSec = sec;
    cachedStr = `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())} UTC`;
  }
  return cachedStr;
}

function subscribe(onChange) {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
}

export default function FooterTicker() {
  const now = useSyncExternalStore(subscribe, getSnapshot, () => PLACEHOLDER);

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.28em] text-muted">
      <span className="tabular-nums text-fg/70">{now}</span>
      <span aria-hidden className="text-border">
        /
      </span>
      <span className="flex items-center gap-2">
        <span aria-hidden className="pulse-dot relative inline-block h-1.5 w-1.5 rounded-full bg-accent" />
        <span>Building — {avgProgress}% avg</span>
      </span>
    </div>
  );
}
