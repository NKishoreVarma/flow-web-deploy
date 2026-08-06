"use client";

import { useState } from "react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";

// The closing moment — gives the long scroll a destination instead of just
// stopping. A final statement + a quiet waitlist capture (front-end only for
// now; wire to a real endpoint at launch).
export default function HomeOutro() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setDone(true); // TODO: POST to a real waitlist endpoint
  };

  return (
    <section id="request-access" className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-6 pb-8 pt-10 sm:px-10">
      <AnimatedContent distance={40} duration={0.9}>
        <div className="relative overflow-hidden rounded-3xl border border-border p-10 sm:p-16">
          <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />

          <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
            Coming 2026
          </p>
          <h2 className="mt-5 max-w-3xl font-serif text-[clamp(2.25rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-tight text-fg">
            One intelligence.
            <br />
            <span className="italic text-muted">Not six logins.</span>
          </h2>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            We&rsquo;re building it quietly. Leave an address and we&rsquo;ll bring you
            in when it&rsquo;s ready — no updates, no noise.
          </p>

          {done ? (
            <p className="mt-8 font-mono text-[13px] uppercase tracking-[0.28em] text-accent">
              ✓ You&rsquo;re on the list.
            </p>
          ) : (
            <form onSubmit={onSubmit} className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@work.com"
                aria-label="Email address"
                className="flex-1 rounded-full border border-border bg-transparent px-5 py-3 text-sm text-fg outline-none transition-colors placeholder:text-muted focus:border-accent"
              />
              <button
                type="submit"
                className="glass-hover rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition-opacity hover:opacity-90"
              >
                Request access
              </button>
            </form>
          )}
        </div>
      </AnimatedContent>
    </section>
  );
}
