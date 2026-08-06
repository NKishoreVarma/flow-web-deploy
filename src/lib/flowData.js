// Single source of truth for build-progress + product pillars, so the /status
// page, the footer status ticker, and the home pillar grid all agree.

// The tools FLOW connects to. `action` is reused verbatim by both the
// ToolConvergence scroll sequence (the story) and the persistent Integrations
// grid (the reference list) so the two reinforce each other. `detail` is the
// extra line unlocked on hover in the grid.
export const TOOLS = [
  {
    n: "01",
    name: "GitHub",
    action: "Reviews every pull request",
    detail: "Diffs, comments, and merge context — read and understood.",
  },
  {
    n: "02",
    name: "Gmail",
    action: "Drafts the reply before you open it",
    detail: "Threads triaged, responses proposed in your own voice.",
  },
  {
    n: "03",
    name: "Calendar",
    action: "Finds the meeting that actually fits",
    detail: "Across every attendee's real availability, not just yours.",
  },
  {
    n: "04",
    name: "Slack",
    action: "Updates the team automatically",
    detail: "The right channel at the right moment — no @here needed.",
  },
  {
    n: "05",
    name: "Jira",
    action: "Closes the loop on every ticket",
    detail: "Status, owners, and blockers kept honest without nagging.",
  },
  {
    n: "06",
    name: "Notion",
    action: "Indexes what your team already knows",
    detail: "Every doc searchable by meaning, not just keyword.",
  },
];

// Names only — the ToolConvergence store math is driven by the count/order.
export const TOOL_NAMES = TOOLS.map((t) => t.name);

// Build systems shown on /status. `fill` (0..1) is the bar width — no numbers
// are shown on the page itself; the footer ticker derives an average from these.
export const SYSTEMS = [
  { name: "Core intelligence", state: "stable", fill: 0.86 },
  { name: "Engineering sense", state: "in review", fill: 0.7 },
  { name: "Communication graph", state: "in progress", fill: 0.55 },
  { name: "Knowledge recall", state: "in progress", fill: 0.48 },
  { name: "Operations engine", state: "early", fill: 0.3 },
  { name: "Security & privacy", state: "ongoing", fill: 0.64 },
];

// Average completion across systems, as a whole-number percent. Computed, not
// hardcoded — the footer ticker reads this so the readout can't drift from /status.
export const avgProgress = Math.round(
  (SYSTEMS.reduce((sum, s) => sum + s.fill, 0) / SYSTEMS.length) * 100
);

// The four senses FLOW is growing, in the order they come online. Used by the
// home pillar grid (structural weight) and echoed on /vision. Each carries a
// resting one-liner plus a `reveal` line unlocked on hover (Fraunces italic).
export const PILLARS = [
  {
    n: "01",
    title: "Engineering",
    desc: "Reads the codebase, reviews the pull request, remembers the decision.",
    reveal: "It already knows why that function exists.",
  },
  {
    n: "02",
    title: "Communication",
    desc: "Email, chat, and meetings resolve into one thread of intent.",
    reveal: "Four inboxes become a single conversation.",
  },
  {
    n: "03",
    title: "Knowledge",
    desc: "Every document and half-remembered detail, recalled on cue.",
    reveal: "The thing you wrote six months ago, when you need it.",
  },
  {
    n: "04",
    title: "Operations",
    desc: "The work between the work — scheduling, chasing, closing loops.",
    reveal: "Handled before you thought to ask.",
  },
];
