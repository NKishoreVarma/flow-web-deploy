// Site-wide volumetric light layer — "light exists behind the page."
// A fixed, non-interactive stack that sits BEHIND all content (and behind the
// particle field), giving every route a living, cinematic atmosphere without
// touching any approved component. Pure CSS (GPU-composited transforms), so it
// costs nothing and never blocks interaction.
//
// Discipline per the color brief: 85% warm ivory, ~10% depth/haze, ~5% FLOW
// blue as scarce "intelligence" light — never a visible gradient blob, never
// neon. Everything drifts on 40–120s cycles: felt before it's noticed.
export default function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden>
      {/* warm volumetric light — the dominant, breathing base */}
      <span className="atmo atmo-warm" />
      {/* soft depth haze drifting across */}
      <span className="atmo atmo-haze" />
      {/* faint cool depth in the lower field */}
      <span className="atmo atmo-cool" />
      {/* scarce FLOW-blue intelligence glow — barely there, deep */}
      <span className="atmo atmo-flow" />
    </div>
  );
}
