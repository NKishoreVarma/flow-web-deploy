import PageIntro from "@/components/PageIntro";
import AnimatedContent from "@/components/reactbits/AnimatedContent";

export const metadata = {
  title: "Pricing — FLOW",
  description: "Simple plans for when we launch.",
};

// Placeholder numbers — final pricing is set at launch.
const TIERS = [
  {
    name: "Starter",
    price: "$12",
    unit: "/ mo",
    tagline: "For individuals who want their tools to finally talk.",
    features: ["One workspace", "Connect up to 3 tools", "Core intelligence", "Community support"],
    cta: "Join waitlist",
  },
  {
    name: "Team",
    price: "$28",
    unit: "/ seat / mo",
    tagline: "For teams that move faster than their tools allow.",
    features: [
      "Everything in Starter",
      "Unlimited connected tools",
      "Shared knowledge graph",
      "Priority model access",
      "Roles & permissions",
    ],
    cta: "Join waitlist",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    unit: "",
    tagline: "For the whole company, with the whole context.",
    features: [
      "Everything in Team",
      "SSO & audit logs",
      "On-prem model option",
      "Dedicated support",
    ],
    cta: "Contact us",
  },
];

export default function PricingPage() {
  return (
    <div>
      <PageIntro
        eyebrow="Plans"
        title="Simple, when it's ready."
        lede="One intelligence, priced like a tool — not six subscriptions pretending to be a workflow."
      />

      <div className="mt-20 grid gap-5 sm:mt-24 sm:grid-cols-3">
        {TIERS.map((tier) => (
          <AnimatedContent key={tier.name} distance={40} duration={0.8}>
            <div
              className={`glass-hover flex h-full flex-col rounded-2xl p-7 sm:p-8 ${
                tier.featured ? "glass-dark text-bg" : "glass"
              }`}
            >
              <div className="flex items-center justify-between">
                <p
                  className={`font-mono text-[11px] uppercase tracking-[0.3em] ${
                    tier.featured ? "text-bg/70" : "text-muted"
                  }`}
                >
                  {tier.name}
                </p>
                {tier.featured ? (
                  <span className="rounded-full bg-accent px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.25em] text-white">
                    Recommended
                  </span>
                ) : null}
              </div>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span
                  className={`font-serif text-5xl font-semibold tracking-tight ${
                    tier.featured ? "text-bg" : "text-fg"
                  }`}
                >
                  {tier.price}
                </span>
                {tier.unit ? (
                  <span className={tier.featured ? "text-bg/60" : "text-muted"}>{tier.unit}</span>
                ) : null}
              </div>

              <p className={`mt-4 text-sm leading-relaxed ${tier.featured ? "text-bg/70" : "text-muted"}`}>
                {tier.tagline}
              </p>

              <ul className="mt-8 space-y-3">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full"
                      style={{ background: tier.featured ? "var(--color-accent)" : "var(--color-accent)" }}
                      aria-hidden
                    />
                    <span className={tier.featured ? "text-bg/90" : "text-fg/85"}>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={`mt-8 w-full rounded-full py-3 text-sm font-medium transition-colors ${
                  tier.featured
                    ? "bg-accent text-white hover:opacity-90"
                    : "border border-fg/20 text-fg hover:border-accent hover:text-accent"
                }`}
              >
                {tier.cta}
              </button>
            </div>
          </AnimatedContent>
        ))}
      </div>

      <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.28em] text-muted">
        Placeholder pricing · final numbers at launch
      </p>
    </div>
  );
}
