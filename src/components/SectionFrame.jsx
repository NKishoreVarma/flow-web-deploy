// Shared editorial frame — corner brackets + contextual vertical side labels,
// matching the Hero so every section reads as one consistent system rather than
// one polished section and five bare ones. Drop inside a viewport-pinned
// (sticky h-screen) or relatively-positioned container.
export default function SectionFrame({ left, right }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
      {/* corner brackets */}
      <span className="absolute left-6 top-24 h-4 w-4 border-l border-t border-border sm:left-10 sm:top-28" />
      <span className="absolute right-6 top-24 h-4 w-4 border-r border-t border-border sm:right-10 sm:top-28" />
      <span className="absolute bottom-24 left-6 h-4 w-4 border-b border-l border-border sm:bottom-28 sm:left-10" />
      <span className="absolute bottom-24 right-6 h-4 w-4 border-b border-r border-border sm:bottom-28 sm:right-10" />

      {/* contextual vertical side labels */}
      {left ? (
        <span className="absolute left-6 top-1/2 hidden -translate-y-1/2 -rotate-90 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.4em] text-muted sm:left-10 sm:block">
          {left}
        </span>
      ) : null}
      {right ? (
        <span className="absolute right-6 top-1/2 hidden -translate-y-1/2 rotate-90 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.4em] text-muted sm:right-10 sm:block">
          {right}
        </span>
      ) : null}
    </div>
  );
}
