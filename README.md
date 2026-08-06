<div align="center">

<br/>

# FLOW

### The Operating System for Work.

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-r185-black?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-Private-red?style=for-the-badge)](.)

<br/>

> *Work is changing. We're building what comes next.*

<br/>

</div>

---

## Overview

**FLOW** is a pre-launch teaser website for an AI-powered operating system for work — one that connects every tool, understands every context, and gives work continuity.

This repository contains the full source code for the teaser web experience: a premium, cinematic marketing site built with modern web technologies. Every interaction is intentional. Every animation has a purpose. Nothing is decorative noise.

---

## Live Experience

| Route | Description |
|---|---|
| `/` | Hero + particle field + tool convergence sequence |
| `/manifesto` | Five-act cinematic story — the problem and the promise |
| `/vision` | Product philosophy and direction |
| `/journal` | Updates and thinking |
| `/status` | Live build progress across all systems |

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js 16 (App Router) | Routing, SSR, metadata |
| UI | React 19 | Component model |
| 3D / WebGL | Three.js + React Three Fiber | Particle field, shaders |
| Post-processing | `@react-three/postprocessing` | Bloom, depth of field |
| Animation | GSAP 3 | Entrance reveals, stagger |
| Scroll | Lenis | Smooth, physics-based scroll |
| State | Zustand | Transient scroll-driven store |
| Styling | Tailwind CSS v4 + Vanilla CSS | Design system, utilities |
| Typography | Google Fonts: Fraunces, Inter, JetBrains Mono | Serif, sans, mono |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20
- **npm** ≥ 10

### Local Development

```bash
# Clone the repository
git clone https://github.com/NKishoreVarma/flow-web-deploy.git
cd flow-web-deploy

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

### Linting

```bash
npm run lint
```

---

## Project Structure

```
flow-web-deploy/
├── public/
│   ├── fonts/                  # Locally served fonts (fallback)
│   ├── manifesto/              # SVG painting assets for manifesto acts
│   └── mark-512.png            # Brand mark
│
├── src/
│   ├── app/
│   │   ├── (quiet)/            # Route group — suppressed nav
│   │   ├── lab/                # Experimental route
│   │   ├── manifesto/          # /manifesto page
│   │   ├── globals.css         # Global design system (tokens, glass, grain)
│   │   ├── layout.jsx          # Root layout — fonts, Nav, SmoothScroll
│   │   └── page.jsx            # Home page — particle field + all sections
│   │
│   ├── components/
│   │   ├── AmbientField.jsx    # Atmospheric background mesh blobs
│   │   ├── DimZone.jsx         # Intersection-dimmer for particle field
│   │   ├── FieldMesh.jsx       # CSS gradient backdrop layer
│   │   ├── Footer.jsx          # Site footer
│   │   ├── FooterTicker.jsx    # Animated build-progress ticker
│   │   ├── Hero.jsx            # Full-screen hero with GSAP reveal
│   │   ├── HomeOutro.jsx       # Bottom CTA section
│   │   ├── Integrations.jsx    # Tool integration grid
│   │   ├── Manifesto.jsx       # ★ Five-act cinematic manifesto
│   │   ├── Nav.jsx             # Glass-bar navigation
│   │   ├── PageIntro.jsx       # Reusable page header
│   │   ├── ParticleField.jsx   # WebGL particle system (scatter → converge)
│   │   ├── Philosophy.jsx      # Art-directed purpose statement
│   │   ├── PillarGrid.jsx      # Four product pillars grid
│   │   ├── ProductSequence.jsx # Pinned scroll product demo
│   │   ├── SectionFrame.jsx    # Reusable section wrapper
│   │   ├── SmoothScroll.jsx    # Lenis smooth scroll init
│   │   └── ToolConvergence.jsx # Scroll-driven tool convergence labels
│   │
│   └── lib/
│       ├── fieldStore.js       # Zustand store — scroll-driven field state
│       └── flowData.js         # Single source of truth: tools, pillars, systems
│
├── .gitignore
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── package.json
└── postcss.config.mjs
```

---

## Branch Strategy

This repository follows a structured branching model for clean history:

```
main              ← production-ready (protected)
└── develop       ← integration branch
    ├── feat/hero-particle-system
    ├── feat/navigation-glassmorphism
    ├── feat/hero-section
    ├── feat/manifesto-cinematic
    ├── feat/philosophy-section
    ├── feat/product-sequence
    ├── feat/content-sections
    └── feat/seo-meta
```

### Conventions

- **Branch names**: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`
- **Commits**: Follow [Conventional Commits](https://www.conventionalcommits.org/)
  ```
  feat(scope): description
  fix(scope): description
  chore(scope): description
  docs(scope): description
  ```
- **Merges**: Feature branches → `develop` → `main` via merge commits
- **Releases**: Tagged on `main` as `v0.x.0`

---

## Design System

### Color Tokens

| Token | Value | Usage |
|---|---|---|
| `--color-bg` | `#f7f5f1` | Page background |
| `--color-fg` | `#1a1a1a` | Primary text |
| `--color-accent` | `#2a5fff` | Brand blue |
| `--color-muted` | `#6b6b6b` | Secondary text |
| `--color-border` | `#e0ded9` | Hairlines |

### Typography

| Role | Font | Weights |
|---|---|---|
| Serif / Display | Fraunces | 300, 400, 600 |
| Sans / Body | Inter | 400, 500 |
| Mono / Code | JetBrains Mono | 400, 500 |

### Motion Principles

- All animations respect `prefers-reduced-motion`
- WebGL particle loop uses demand rendering (no idle GPU burn)
- GSAP reveals use `power3.out` easing — physical, no bounce
- Scroll-driven state via `requestAnimationFrame` — never `setState`

---

## Performance

- WebGL canvas uses `frameloop="demand"` — renders only on scroll or animation
- Bloom pass skipped on low-tier devices (`hardwareConcurrency ≤ 4`)
- DPR capped at 1.5 on high-tier, 1.0 on low-tier
- Lenis smooth scroll with passive listeners — zero jank
- `prefers-reduced-motion`: particles freeze, Lenis disables, GSAP renders in place

---

## Accessibility

- Full keyboard navigation
- `:focus-visible` ring on all interactive elements
- Semantic HTML5 landmarks
- `aria-hidden` on all decorative SVGs
- Screen-reader copy preserved with `.sr-only` where visually masked
- Reduced motion and reduced transparency media queries throughout

---

## Roadmap

- [ ] Deploy to production on `flowos.dev`
- [ ] Private beta access flow
- [ ] Journal CMS integration
- [ ] Vision page content
- [ ] Waitlist + notification system

---

## Contributing

This is a private pre-launch project. All commits must:
1. Be authored by `NKishoreVarma`
2. Follow Conventional Commits format
3. Pass ESLint with zero errors
4. Not break the Next.js production build

---

<div align="center">

<br/>

Built with precision. Designed with restraint.

**FLOW** · Est. 2026 · Private Beta

<br/>

</div>
