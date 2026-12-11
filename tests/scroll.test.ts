import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateScrollProgress,
  sampleScrollCurve,
  generateScrollCode,
} from "../lib/scrollEngine";
import { BUILTIN_TIMELINES } from "../lib/presets";

test("evaluateScrollProgress computes monotonic progress within animation-range", () => {
  const cfg = BUILTIN_TIMELINES[0];
  const atZero = evaluateScrollProgress(cfg, 0);
  const atMid = evaluateScrollProgress(cfg, 15);
  const atEnd = evaluateScrollProgress(cfg, 100);

  assert.equal(atZero.easedProgress, 0);
  assert.ok(atMid.easedProgress > 0 && atMid.easedProgress < 1);
  assert.equal(atEnd.easedProgress, 1);
  assert.equal(atEnd.compositorSafe, true);
});

test("sampleScrollCurve returns requested sample points", () => {
  const samples = sampleScrollCurve(BUILTIN_TIMELINES[1], 20);
  assert.equal(samples.length, 21);
  assert.equal(samples[0].scrollPct, 0);
  assert.equal(samples[20].scrollPct, 100);
});

test("generateScrollCode emits @supports and prefers-reduced-motion", () => {
  const css = generateScrollCode({
    format: "css",
    config: BUILTIN_TIMELINES[0],
    includeReducedMotion: true,
    includeSupports: true,
  });
  assert.ok(css.includes("@supports (animation-timeline:"));
  assert.ok(css.includes("prefers-reduced-motion: reduce"));

  const tw = generateScrollCode({
    format: "tailwind",
    config: BUILTIN_TIMELINES[0],
  });
  assert.ok(tw.includes("@utility animate-scroll-target"));
});
