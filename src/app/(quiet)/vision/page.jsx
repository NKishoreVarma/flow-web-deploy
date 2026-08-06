import PageIntro from "@/components/PageIntro";
import AnimatedContent from "@/components/reactbits/AnimatedContent";

export const metadata = {
  title: "Vision — FLOW",
  description: "One connected workspace, becoming one intelligence.",
};

const STEPS = [
  {
    marker: "2026 · Q3",
    title: "FLOW begins",
    body: "One connected workspace. The first time your tools share a single mind instead of six logins.",
    whisper: "The day the tabs stop multiplying.",
  },
  {
    marker: "First sense",
    title: "Engineering",
    body: "It reads the codebase, reviews the pull request, and remembers why the decision was made.",
    whisper: "It already knows why that function exists.",
  },
  {
    marker: "Then",
    title: "Communication",
    body: "Email, chat, and meetings resolve into one thread of intent — not four inboxes to reconcile.",
    whisper: "Four inboxes become one conversation.",
  },
  {
    marker: "Then",
    title: "Knowledge",
    body: "Every document, decision, and half-remembered detail, recalled the moment you need it.",
    whisper: "The thing you wrote six months ago, on cue.",
  },
  {
    marker: "Then",
    title: "Operations",
    body: "The work between the work — scheduling, chasing, closing the loop — quietly handled.",
    whisper: "Handled before you thought to ask.",
  },
  {
    marker: "Arriving",
    title: "One Intelligence",
    body: "Not six tools with one login. One mind with six senses.",
    whisper: "This is the whole point.",
    terminal: true,
  },
];

export default function VisionPage() {
  return (
    <div>
      <PageIntro
        eyebrow="The roadmap"
        title="Where this is going."
        lede="We're not building another tool. We're building the intelligence that makes the others unnecessary — one sense at a time."
      />

      <div className="relative mt-20 sm:mt-28">
        {/* the spine — same converging motif as the particle field */}
        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-border sm:left-[9px]" />

        <ol className="space-y-14 sm:space-y-20">
          {STEPS.map((step, i) => (
            <li key={step.title} className="group relative pl-10 sm:pl-16">
              <AnimatedContent distance={40} duration={0.8} delay={i * 0.02}>
                {/* node */}
                <span
                  className="absolute left-0 top-1.5 flex h-[15px] w-[15px] -translate-x-[0px] items-center justify-center sm:h-[19px] sm:w-[19px]"
                  aria-hidden
                >
                  <span
                    className="rounded-full"
                    style={
                      step.terminal
                        ? {
                            width: 15,
                            height: 15,
                            background: "var(--color-accent)",
                            boxShadow:
                              "0 0 22px 5px rgba(37,64,224,0.9), 0 0 60px 18px rgba(37,64,224,0.45), 0 0 110px 30px rgba(37,64,224,0.2)",
                          }
                        : {
                            width: 9,
                            height: 9,
                            background: "var(--color-bg)",
                            border: "1.5px solid var(--color-accent)",
                          }
                    }
                  />
                </span>

                <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">
                  <span className="text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="h-px w-4 bg-border" aria-hidden />
                  {step.marker}
                </p>
                <h2 className="mt-2 font-serif text-[clamp(1.75rem,4vw,2.75rem)] font-semibold leading-tight tracking-tight text-fg">
                  {step.title}
                </h2>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                  {step.body}
                </p>
                {/* Hover-reveal supporting line (Obys pattern) */}
                <div className="pillar-reveal max-w-xl">
                  <p className="overflow-hidden font-serif italic text-fg/85">{step.whisper}</p>
                </div>
              </AnimatedContent>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
