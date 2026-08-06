import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { PILLARS } from "@/lib/flowData";

// The four senses, as a boxed grid — the home page's structural anchor
// (Dogstudio-style weight, not floating text). Each card is numbered (Obys
// editorial indexing) and hides a supporting line that unlocks on hover.
export default function PillarGrid() {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-6 py-28 sm:px-10 sm:py-40">
      <AnimatedContent distance={40} duration={0.9}>
        <div className="flex items-end justify-between gap-6 border-b border-border pb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
              The senses
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.02] tracking-tight text-fg">
              Six senses. One system.
            </h2>
          </div>
          <span className="hidden shrink-0 pb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-muted sm:block">
            04 coming online
          </span>
        </div>
      </AnimatedContent>

      <div className="mt-px grid grid-cols-1 sm:grid-cols-2">
        {PILLARS.map((p, i) => (
          <AnimatedContent key={p.title} distance={40} duration={0.8} delay={i * 0.04}>
            <article
              className="pillar group relative flex min-h-[16rem] flex-col justify-between overflow-hidden border-b border-border p-8 sm:min-h-[19rem] sm:p-10 sm:[&:nth-child(odd)]:border-r"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-[11px] tracking-[0.3em] text-muted">
                  {p.n} / 04
                </span>
                <span
                  className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  aria-hidden
                >
                  sense
                </span>
              </div>

              <div>
                <h3 className="font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-tight text-fg transition-transform duration-500 group-hover:-translate-y-1">
                  {p.title}
                </h3>
                <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">
                  {p.desc}
                </p>
                {/* Hover-reveal supporting line (Fraunces italic) */}
                <div className="pillar-reveal max-w-sm">
                  <p className="overflow-hidden font-serif italic text-fg/85">{p.reveal}</p>
                </div>
              </div>

              {/* faint accent wash that lifts on hover */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-accent/0 transition-colors duration-500 group-hover:bg-accent/40"
              />
            </article>
          </AnimatedContent>
        ))}
      </div>
    </section>
  );
}
