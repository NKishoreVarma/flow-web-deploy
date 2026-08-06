import PageIntro from "@/components/PageIntro";
import AnimatedContent from "@/components/reactbits/AnimatedContent";

export const metadata = {
  title: "Journal — FLOW",
  description: "Field notes from building the operating system for work.",
};

const ENTRIES = [
  {
    date: "2026.07.28",
    tag: "Product",
    read: "2 min",
    title: "Understanding is not storage",
    body: "Every tool you use can recall a fact. None of them can tell you what it means for the thing you're doing right now. That gap is the entire product.",
    whisper: "Recall is cheap. Meaning is the hard part.",
  },
  {
    date: "2026.07.11",
    tag: "Engineering",
    read: "3 min",
    title: "The convergence problem",
    body: "Six tools, six models of your work, none of them aware of the others. We spent the month teaching one system to hold all six at once — and to act only when it should.",
    whisper: "Restraint turned out to be the feature.",
  },
  {
    date: "2026.06.24",
    tag: "Design",
    read: "2 min",
    title: "On acting quietly",
    body: "The best assistant is the one you don't notice. We keep deleting interface. What's left should feel less like software and more like attention.",
    whisper: "We ship by removing, not adding.",
  },
  {
    date: "2026.06.02",
    tag: "Philosophy",
    read: "2 min",
    title: "What 'operating system' means",
    body: "Not a launcher. Not a dashboard. The layer underneath everything, that knows what you're trying to do and clears the path.",
    whisper: "Underneath, not on top.",
  },
];

export default function JournalPage() {
  return (
    <div>
      <PageIntro
        eyebrow="Field notes"
        title="Journal."
        lede="Occasional notes from inside the build. Unpolished, honest, and a little early."
      />

      {/* Editorial index list — big ghosted numbers, hairline dividers, and a
          row that "activates" on hover (surface tint + accent number + reveal). */}
      <div className="mt-20 border-t border-border sm:mt-28">
        {ENTRIES.map((entry, i) => (
          <AnimatedContent key={entry.title} distance={28} duration={0.7} delay={i * 0.04}>
            <article className="group relative border-b border-border">
              {/* growing accent rail on the left edge */}
              <span
                aria-hidden
                className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-accent transition-transform duration-500 ease-out group-hover:scale-y-100"
              />
              <div className="relative -mx-4 grid grid-cols-1 gap-6 rounded-2xl px-4 py-9 transition-colors duration-500 group-hover:bg-white/55 sm:-mx-6 sm:grid-cols-[10.5rem_1fr] sm:gap-12 sm:px-6 sm:py-12">
                {/* index + meta */}
                <div className="flex items-baseline gap-5 sm:flex-col sm:items-start sm:gap-6">
                  <span className="font-serif text-[clamp(2.75rem,7vw,4.75rem)] font-semibold leading-none text-border transition-colors duration-500 group-hover:text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
                      {entry.tag}
                    </p>
                    <p className="font-mono text-xs tracking-[0.15em] text-muted">{entry.date}</p>
                    <p className="font-mono text-[11px] tracking-[0.15em] text-muted">
                      {entry.read} read
                    </p>
                  </div>
                </div>

                {/* content */}
                <div>
                  <h2 className="flex items-start gap-3 font-serif text-[clamp(1.6rem,3.5vw,2.4rem)] font-semibold leading-tight tracking-tight text-fg">
                    <span>{entry.title}</span>
                    <span
                      aria-hidden
                      className="mt-2 shrink-0 -translate-x-2 text-accent opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100"
                    >
                      →
                    </span>
                  </h2>
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                    {entry.body}
                  </p>
                  {/* Hover-reveal supporting line (Obys pattern) */}
                  <div className="pillar-reveal max-w-2xl">
                    <p className="overflow-hidden font-serif italic text-fg/85">“{entry.whisper}”</p>
                  </div>
                </div>
              </div>
            </article>
          </AnimatedContent>
        ))}
      </div>
    </div>
  );
}
