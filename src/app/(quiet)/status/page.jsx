import PageIntro from "@/components/PageIntro";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { SYSTEMS } from "@/lib/flowData";

export const metadata = {
  title: "Status — FLOW",
  description: "What we're building, and how far along it is.",
};

export default function StatusPage() {
  return (
    <div>
      <PageIntro
        eyebrow="Build progress"
        title="Where we are."
        lede="An honest look at what's working, what's in review, and what's still just beginning. No percentages — you'll feel it when it's ready."
      />

      <div className="glass mt-20 space-y-10 rounded-3xl p-8 sm:mt-28 sm:space-y-12 sm:p-12">
        {SYSTEMS.map((sys, i) => (
          <AnimatedContent key={sys.name} distance={30} duration={0.7}>
            <div>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <h2 className="font-serif text-xl font-medium tracking-tight text-fg sm:text-2xl">
                  {sys.name}
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted whitespace-nowrap">
                  {sys.state}
                </span>
              </div>
              <div className="mt-4 h-px w-full bg-border">
                <div
                  className="status-fill h-px"
                  style={{
                    width: `${sys.fill * 100}%`,
                    animationDelay: `${0.15 + i * 0.1}s`,
                    background:
                      "linear-gradient(to right, rgba(37,64,224,0.5), var(--color-accent))",
                    boxShadow: "0 0 8px rgba(37,64,224,0.4)",
                  }}
                />
              </div>
            </div>
          </AnimatedContent>
        ))}
      </div>

      <p className="mt-16 font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
        Last updated · 2026.08.03
      </p>
    </div>
  );
}
