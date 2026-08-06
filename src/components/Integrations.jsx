import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { TOOLS } from "@/lib/flowData";

// The persistent, always-visible reference list of what FLOW connects to —
// the "here's the full list" that follows ToolConvergence's "here's the story."
// Glass cards matching the pillar grid / journal system, numbered to match the
// site's indexing, action phrases reused verbatim from the shared source.
export default function Integrations() {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-6 pb-8 sm:px-10">
      <AnimatedContent distance={40} duration={0.9}>
        <div className="flex items-end justify-between gap-6 border-b border-border pb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
              Integrations
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.02] tracking-tight text-fg">
              Connects with everything.
            </h2>
          </div>
          <span className="hidden shrink-0 pb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-muted sm:block">
            06 tools · more soon
          </span>
        </div>
      </AnimatedContent>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool, i) => (
          <AnimatedContent key={tool.name} distance={36} duration={0.7} delay={i * 0.03}>
            <article className="group glass glass-hover flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7">
              <div className="flex items-start justify-between">
                <span className="font-mono text-[11px] tracking-[0.3em] text-muted">
                  {tool.n} / 06
                </span>
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 rounded-full bg-border transition-colors duration-500 group-hover:bg-accent"
                />
              </div>

              <div className="mt-10">
                <h3 className="font-sans text-lg font-medium uppercase tracking-[0.18em] text-fg">
                  {tool.name}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{tool.action}</p>
                {/* Hover-reveal detail (Obys pattern, same as pillar/grid cards) */}
                <div className="pillar-reveal">
                  <p className="overflow-hidden font-serif italic text-fg/80">{tool.detail}</p>
                </div>
              </div>
            </article>
          </AnimatedContent>
        ))}
      </div>
    </section>
  );
}
