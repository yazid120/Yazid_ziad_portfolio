// Pure rules for the hero 3D moon — no React/three imports so they can be unit-tested.

/** Radians per second: one full turn every 2 minutes. */
export const ROTATION_SPEED = (2 * Math.PI) / 120;

/** Maximum mouse-follow tilt in radians (~4.6°). */
export const MAX_TILT = 0.08;

/** Reduced motion or touch devices get a completely static moon. */
export function motionSettings({ reducedMotion, touch }) {
  const animate = !reducedMotion && !touch;
  return { rotate: animate, followMouse: animate };
}

/** Moon canvas opacity: strongest on desktop dark mode, dimmer in light mode and on mobile. */
export function moonOpacity({ dark, mobile }) {
  const base = dark ? 0.85 : 0.5;
  return mobile ? base * 0.85 : base;
}

/** True when the browser can create a WebGL2 or WebGL context. */
export function supportsWebGL(createCanvas = () => document.createElement("canvas")) {
  try {
    const canvas = createCanvas();
    if (!canvas) return false;
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Public texture URL that honours Vite's `base` (e.g. GitHub Pages sub-path). */
export function textureUrl(baseUrl, file) {
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return `${base}assets/textures/${file}`;
}

const Empty = () => null;

/** Wraps a dynamic import so a failed chunk load renders nothing instead of crashing the page. */
export function safeImport(loader) {
  return loader().catch(() => ({ default: Empty }));
}
