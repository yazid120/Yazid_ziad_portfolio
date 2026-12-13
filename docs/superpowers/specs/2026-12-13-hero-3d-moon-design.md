# Hero 3D Moon — Design

## Intent
Add a 3D moon to the portfolio that fits the existing night-sky style (dark slate
background, CSS star field, blue→violet gradient accents), to make the first
impression more striking without redesigning the page.

## Goals
- A large, realistic moon sits **behind** the hero content (avatar, name, CTA).
- Its rim glow uses the site's accent gradient: `#3b82f6` → `#8b5cf6`.
- Slow self-rotation plus a subtle tilt toward the mouse.

## Non-goals
- No scroll-driven animation, no other 3D elements elsewhere on the page.
- No change to the hero's layout or content.

## Anti-goals (failure even if it "works")
- The moon makes the avatar or name harder to read.
- The page loads noticeably slower or the hero jumps when the 3D appears.
- It drains battery / stutters on phones.

## Constraints
- React 18 + Vite 4, Tailwind; existing hero in `src/Components/presentation_part.jsx`,
  styles in `src/assets/stylesheet/index.css`.
- Must work in both dark and light mode (`body.dark` class toggle).

## Approaches considered
- **A — Hero backdrop (picked):** big faded moon behind the hero content. Most impact
  for the least layout change; slight competition with the photo, handled by opacity/position.
- B — Fixed moon that drifts with scroll: most immersive, more work, more distracting.
- C — Two-column hero with moon on the right: classic look, but redesigns the centered hero.

## Decided
- Placement: approach A.
- Stack: `three`, `@react-three/fiber`, `@react-three/drei`.

## Builder's calls (proposed, correctable)
- **Component:** new `src/Components/Moon3D.jsx`, lazy-loaded inside the hero; the hero
  renders first and the moon fades in when ready (no layout shift — canvas is absolutely
  positioned, `pointer-events: none`, `z-index` below hero content).
- **Surface:** a public-domain NASA lunar color map (+ optional displacement/bump map),
  resized to ~1–2K and placed in `public/assets/textures/`. Target ≤ ~600 KB total.
- **Glow:** a slightly larger back-side sphere with a fresnel-style shader in the accent
  gradient, plus a soft violet/blue directional light so the terminator line reads well.
- **Position/size:** centered behind the avatar, roughly 1.3× the hero content width on
  desktop, opacity ~0.5–0.6 so text stays readable; smaller and dimmer on mobile.
- **Motion:** rotation ~one turn per 2 minutes; mouse tilt capped at a few degrees.
  `prefers-reduced-motion` or touch devices → static moon. Frame loop pauses when the
  hero is scrolled out of view.
- **Fallback:** if WebGL is unavailable, render nothing (page looks as it does today).
- **Light mode:** same moon, lower opacity so it doesn't look heavy on the light background.
