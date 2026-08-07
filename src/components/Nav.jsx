"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

// Whether the page is scrolled within the Hero zone (top ~82% of viewport).
// External store → no setState-in-effect. SSR snapshot = true (at top).
function scrollSub(cb) {
  window.addEventListener("scroll", cb, { passive: true });
  window.addEventListener("resize", cb);
  return () => {
    window.removeEventListener("scroll", cb);
    window.removeEventListener("resize", cb);
  };
}
// Light-on-dark for as long as the Hero's blue stays on screen. The Hero is a
// ~320vh cinematic dive whose gradient holds through the whole descent and only
// resolves to off-white near the very end, so we stay light-on-dark until then.
const scrollSnap = () => window.scrollY < window.innerHeight * 2.15;

// Floating rounded-pill nav (Supaste-style) — sits with margin from the edges,
// glass treatment. It's scroll-aware ONLY on the homepage: over the dark
// gradient Hero it goes light-on-dark; once scrolled into the off-white site it
// becomes a light glass pill with dark text. On other routes it's always light.
const LINKS = [
  { href: "/manifesto", label: "Manifesto", always: true },
  { href: "/vision", label: "Vision" },
  { href: "/journal", label: "Journal" },
  { href: "/status", label: "Status" },
];

export default function Nav() {
  const pathname = usePathname();
  const atTop = useSyncExternalStore(scrollSub, scrollSnap, () => true);
  // Light-on-dark only over the homepage's gradient Hero.
  const overHero = pathname === "/" && atTop;

  // The manifesto is a full-screen takeover with its own exit — no chrome.
  if (pathname === "/manifesto") return null;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 sm:top-5 sm:px-6">
      <nav
        className={`pointer-events-auto flex w-full max-w-3xl items-center justify-between gap-4 rounded-full border px-5 py-3 backdrop-blur-md transition-colors duration-500 sm:px-7 ${
          overHero
            ? "border-white/20 bg-white/10 text-white"
            : "border-border bg-[rgba(247,245,240,0.72)] text-fg shadow-[0_8px_32px_rgba(0,0,0,0.06)]"
        }`}
      >
        <Link
          href="/"
          className="nav-link font-serif text-lg font-semibold tracking-tight"
          aria-label="FLOW home"
        >
          FLOW
        </Link>
        <div className="flex items-center gap-4 sm:gap-7">
          {LINKS.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                data-active={active ? "true" : "false"}
                className={`nav-link font-mono text-[10px] uppercase tracking-[0.28em] transition-opacity hover:opacity-100 ${
                  overHero
                    ? active
                      ? "text-white"
                      : "text-white/65"
                    : active
                      ? "text-fg"
                      : "text-muted"
                } ${l.always ? "" : "hidden md:inline"}`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
