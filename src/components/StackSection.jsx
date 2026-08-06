import AnimatedContent from "@/components/reactbits/AnimatedContent";

// "Your stack. FLOW understands across it." — the vendor-neutral positioning
// made visible. The systems a company already runs are listed independently;
// one thin line crosses through all of them and resolves at FLOW. No cards, no
// logo grid — editorial typography + a single gesture (Samurai-sword principle).
const SYSTEMS = [
  "Google Workspace",
  "Microsoft 365",
  "GitHub",
  "Slack",
  "Microsoft Teams",
  "Jira",
  "Notion",
  "CRM",
  "Internal systems",
];

export default function StackSection() {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-6 py-28 sm:px-10 sm:py-40">
      <AnimatedContent distance={40} duration={0.9}>
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
          Vendor-neutral
        </p>
        <h2 className="mt-5 max-w-3xl font-serif text-[clamp(2.25rem,6.5vw,5rem)] font-semibold leading-[0.98] tracking-tight text-fg">
          Your stack.
          <br />
          <span className="italic text-muted">FLOW understands across it.</span>
        </h2>
      </AnimatedContent>

      {/* The gesture: systems listed independently, one thin line crossing
          through them all, ending at FLOW. */}
      <div className="mt-16 grid grid-cols-1 gap-10 sm:mt-24 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
        <AnimatedContent distance={30} duration={0.8}>
          <ul className="relative flex flex-col gap-3 sm:gap-3.5">
            {/* the single line that crosses through every system */}
            <span
              aria-hidden
              className="pointer-events-none absolute left-[-1.5rem] right-[-1.5rem] top-1/2 hidden h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-border to-accent sm:block"
            />
            {SYSTEMS.map((s) => (
              <li
                key={s}
                className="relative font-serif text-[clamp(1.05rem,2vw,1.6rem)] leading-tight text-fg/80"
              >
                {s}
              </li>
            ))}
          </ul>
        </AnimatedContent>

        {/* the line resolves at FLOW */}
        <AnimatedContent distance={30} duration={0.8} delay={0.1}>
          <div className="relative flex items-center gap-4 sm:pl-8">
            <span aria-hidden className="hidden h-px w-10 bg-accent sm:block" />
            <span className="flex flex-col">
              <span className="font-serif text-[clamp(2.5rem,7vw,4.5rem)] font-semibold leading-none tracking-tight text-fg">
                FLOW
              </span>
              <span
                aria-hidden
                className="mt-2 h-2 w-2 rounded-full bg-accent"
                style={{ boxShadow: "0 0 20px 5px rgba(27,52,196,0.55), 0 0 48px 14px rgba(27,52,196,0.22)" }}
              />
            </span>
          </div>
        </AnimatedContent>
      </div>

      <AnimatedContent distance={24} duration={0.8}>
        <p className="mt-16 max-w-xl font-serif text-lg italic leading-relaxed text-muted sm:mt-20 sm:text-xl">
          One intelligence layer across the way your organization already works.
        </p>
      </AnimatedContent>
    </section>
  );
}
