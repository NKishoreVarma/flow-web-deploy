import AnimatedContent from "@/components/reactbits/AnimatedContent";

// Shared quiet-page header: mono eyebrow, serif title, muted lede.
// Deliberately understated — one gentle fade, nothing more.
export default function PageIntro({ eyebrow, title, lede }) {
  return (
    <AnimatedContent distance={40} duration={0.9}>
      <header className="max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-accent">
          {eyebrow}
        </p>
        <h1 className="mt-5 font-serif text-[clamp(2.5rem,7vw,4.5rem)] font-semibold leading-[1.02] tracking-tight text-fg">
          {title}
        </h1>
        {lede ? (
          <p className="mt-6 text-lg leading-relaxed text-muted sm:text-xl">{lede}</p>
        ) : null}
      </header>
    </AnimatedContent>
  );
}
