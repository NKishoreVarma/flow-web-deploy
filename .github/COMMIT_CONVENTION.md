# Commit Convention

This project follows [Conventional Commits](https://www.conventionalcommits.org/).

## Format

```
<type>(<scope>): <short description>

[optional body]

[optional footer]
```

## Types

| Type | When to use |
|---|---|
| `feat` | New feature or UI component |
| `fix` | Bug fix |
| `chore` | Build config, deps, tooling |
| `docs` | Documentation only |
| `refactor` | Code restructure, no behavior change |
| `perf` | Performance improvement |
| `style` | CSS / visual changes only |
| `revert` | Reverts a previous commit |

## Scopes

| Scope | Files / Area |
|---|---|
| `particles` | ParticleField, FieldMesh, AmbientField, fieldStore |
| `nav` | Nav, SmoothScroll |
| `hero` | Hero |
| `manifesto` | Manifesto, manifesto/ route |
| `philosophy` | Philosophy |
| `product` | ProductSequence, ToolConvergence |
| `content` | PillarGrid, Integrations, HomeOutro, Footer, FooterTicker |
| `seo` | layout, robots, sitemap, metadata |
| `styles` | globals.css, tokens, design system |
| `config` | next.config, eslint.config, jsconfig, postcss.config |
| `deps` | package.json changes |

## Examples

```
feat(particles): add WebGL scatter-to-converge field with bloom
feat(manifesto): five-act cinematic story with canvas particle acts
fix(nav): prevent glass-bar rendering on /manifesto route
chore(deps): upgrade three.js to r185
style(hero): increase tagline clamp range for large viewports
docs(readme): add branch strategy and design system reference
perf(particles): switch to demand frameloop to eliminate idle GPU burn
```

## Rules

1. Subject line ≤ 72 characters
2. Use imperative mood: "add" not "added", "fix" not "fixed"
3. No period at the end of the subject line
4. Separate subject from body with a blank line
5. All commits must be authored by `NKishoreVarma`
