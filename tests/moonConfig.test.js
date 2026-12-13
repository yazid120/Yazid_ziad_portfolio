import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ROTATION_SPEED,
  MAX_TILT,
  motionSettings,
  moonOpacity,
  supportsWebGL,
  textureUrl,
  safeImport,
} from "../src/three/moonConfig.js";

test("one full turn takes about 2 minutes", () => {
  assert.ok(Math.abs((2 * Math.PI) / ROTATION_SPEED - 120) < 1e-9);
});

test("tilt is capped at a few degrees", () => {
  assert.ok(MAX_TILT > 0 && MAX_TILT <= 0.1);
});

test("full motion on a normal desktop", () => {
  assert.deepEqual(motionSettings({ reducedMotion: false, touch: false }), { rotate: true, followMouse: true });
});

test("reduced motion makes the moon static", () => {
  assert.deepEqual(motionSettings({ reducedMotion: true, touch: false }), { rotate: false, followMouse: false });
});

test("touch devices get a static moon", () => {
  assert.deepEqual(motionSettings({ reducedMotion: false, touch: true }), { rotate: false, followMouse: false });
});

test("opacity: desktop dark bright but translucent (0.8–0.9), light and mobile dimmer", () => {
  const d = moonOpacity({ dark: true, mobile: false });
  assert.ok(d >= 0.8 && d <= 0.9);
  assert.ok(moonOpacity({ dark: false, mobile: false }) < d);
  assert.ok(moonOpacity({ dark: true, mobile: true }) < d);
});

test("supportsWebGL false when no context or throws", () => {
  assert.equal(supportsWebGL(() => ({ getContext: () => null })), false);
  assert.equal(supportsWebGL(() => { throw new Error("no"); }), false);
  assert.equal(supportsWebGL(() => ({ getContext: (t) => (t === "webgl2" ? {} : null) })), true);
});

test("texture URL respects Vite base path", () => {
  assert.equal(textureUrl("/", "moon.jpg"), "/assets/textures/moon.jpg");
  assert.equal(textureUrl("/Yazid_ziad_portfolio/", "moon.jpg"), "/Yazid_ziad_portfolio/assets/textures/moon.jpg");
});

test("safeImport falls back to an empty component when the chunk fails to load", async () => {
  const mod = await safeImport(() => Promise.reject(new Error("ChunkLoadError")));
  assert.equal(typeof mod.default, "function");
  assert.equal(mod.default(), null);
  const ok = { default: () => "moon" };
  assert.equal(await safeImport(() => Promise.resolve(ok)), ok);
});
