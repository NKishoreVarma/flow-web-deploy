import Link from "next/link";
import FooterTicker from "@/components/FooterTicker";

const COLS = [
  {
    title: "Explore",
    links: [
      { href: "/manifesto", label: "Manifesto" },
      { href: "/vision", label: "Vision" },
      { href: "/journal", label: "Journal" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/status", label: "Status" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-32 border-t border-border">
      {/* Live status bar — proof something is running behind the site */}
      <div className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-10">
          <FooterTicker />
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.28em] text-muted sm:inline">
            flowos.dev
          </span>
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 sm:grid-cols-2 sm:px-10">
        <div className="max-w-xs">
          <Link href="/" className="font-serif text-xl font-semibold tracking-tight text-fg">
            FLOW
          </Link>
          <p className="mt-3 font-serif italic text-muted">The Operating System for Work.</p>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
            © 2026 · Coming soon
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:justify-items-end">
          {COLS.map((col) => (
            <div key={col.title}>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
                {col.title}
              </p>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-fg/80 transition-colors hover:text-accent"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
