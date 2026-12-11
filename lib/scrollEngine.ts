/**
 * ScrollScope CSS Scroll-Driven Animation Engine (TypeScript)
 * Computes animation-timeline: scroll() / view() progress curves,
 * animation-range bounds, compositor safety scores, and multi-format codegen.
 */

export type TimelineMode = "view" | "scroll";
export type RangeKeyword = "entry" | "contain" | "cover" | "exit";
export type EasingKind = "linear" | "ease-out" | "cubic-smooth";

export interface ScrollConfig {
  id: string;
  name: string;
  category: string;
  timeline: TimelineMode;
  rangeStartKeyword: RangeKeyword;
  rangeStartPct: number;
  rangeEndKeyword: RangeKeyword;
  rangeEndPct: number;
  easing: EasingKind;
  translateYFrom: number;
  scaleFrom: number;
  opacityFrom: number;
  rotateDegFrom: number;
  builtin?: boolean;
}

export interface CurveSample {
  scrollPct: number;
  progress: number;
}

function rangeToGlobalPct(keyword: RangeKeyword, pct: number): number {
  const clamped = Math.max(0, Math.min(100, pct));
  // Normalize view() phases onto a 0..100% viewport traversal axis:
  // entry: 0..30%, contain: 30..70%, exit: 70..100%, cover: 0..100%
  if (keyword === "entry") return (clamped / 100) * 30;
  if (keyword === "contain") return 30 + (clamped / 100) * 40;
  if (keyword === "exit") return 70 + (clamped / 100) * 30;
  return clamped;
}

function applyEasing(t: number, easing: EasingKind): number {
  const x = Math.max(0, Math.min(1, t));
  if (easing === "ease-out") return 1 - Math.pow(1 - x, 2.2);
  if (easing === "cubic-smooth") return x * x * (3 - 2 * x);
  return x;
}

export function evaluateScrollProgress(config: ScrollConfig, scrollPct: number): {
  startGlobal: number;
  endGlobal: number;
  rawProgress: number;
  easedProgress: number;
  compositorSafe: boolean;
  activePhase: string;
} {
  const startGlobal =
    config.timeline === "scroll"
      ? config.rangeStartPct
      : rangeToGlobalPct(config.rangeStartKeyword, config.rangeStartPct);
  const endGlobal =
    config.timeline === "scroll"
      ? Math.max(config.rangeStartPct + 5, config.rangeEndPct)
      : Math.max(
          startGlobal + 5,
          rangeToGlobalPct(config.rangeEndKeyword, config.rangeEndPct)
        );

  const rawProgress = Math.max(
    0,
    Math.min(1, (scrollPct - startGlobal) / Math.max(1, endGlobal - startGlobal))
  );
  const easedProgress = Number(applyEasing(rawProgress, config.easing).toFixed(3));

  let activePhase = "Idle (Before Start)";
  if (scrollPct >= endGlobal) activePhase = "Settled (100%)";
  else if (scrollPct > startGlobal) activePhase = "Active Scrubbing";

  // All ScrollScope transforms use GPU-composited transform & opacity only
  const compositorSafe = true;

  return {
    startGlobal: Number(startGlobal.toFixed(1)),
    endGlobal: Number(endGlobal.toFixed(1)),
    rawProgress: Number(rawProgress.toFixed(3)),
    easedProgress,
    compositorSafe,
    activePhase,
  };
}

export function sampleScrollCurve(config: ScrollConfig, steps = 25): CurveSample[] {
  const out: CurveSample[] = [];
  for (let i = 0; i <= steps; i++) {
    const scrollPct = Math.round((i / steps) * 100);
    const { easedProgress } = evaluateScrollProgress(config, scrollPct);
    out.push({ scrollPct, progress: easedProgress });
  }
  return out;
}

export type ExportFormat = "css" | "tailwind" | "react";

export function generateScrollCode({
  format,
  config,
  includeReducedMotion = true,
  includeSupports = true,
}: {
  format: ExportFormat;
  config: ScrollConfig;
  includeReducedMotion?: boolean;
  includeSupports?: boolean;
}): string {
  const timelineExpr = config.timeline === "scroll" ? "scroll(root)" : "view()";
  const rangeLine =
    config.timeline === "view"
      ? `  animation-range: ${config.rangeStartKeyword} ${config.rangeStartPct}% ${config.rangeEndKeyword} ${config.rangeEndPct}%;`
      : `  /* scroll() tracks container 0%..100% */`;

  const easingCss =
    config.easing === "linear"
      ? "linear"
      : config.easing === "ease-out"
      ? "cubic-bezier(0.22, 1, 0.36, 1)"
      : "ease-in-out";

  const keyframeBlock = `@keyframes scroll-reveal {\n  from {\n    opacity: ${config.opacityFrom};\n    transform: translateY(${config.translateYFrom}px) scale(${config.scaleFrom}) rotate(${config.rotateDegFrom}deg);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0px) scale(1) rotate(0deg);\n  }\n}`;

  if (format === "css") {
    const core = `.scroll-target {\n  animation: scroll-reveal ${easingCss} both;\n  animation-timeline: ${timelineExpr};\n${rangeLine}\n}`;
    const wrapped = includeSupports
      ? `@supports (animation-timeline: ${timelineExpr}) {\n${core
          .split("\n")
          .map((l) => `  ${l}`)
          .join("\n")}\n}`
      : core;
    const reduced = includeReducedMotion
      ? `\n\n@media (prefers-reduced-motion: reduce) {\n  .scroll-target {\n    animation: none;\n    opacity: 1;\n    transform: none;\n  }\n}`
      : "";
    return `/* ScrollScope: ${config.name} (${config.timeline}()) */\n${keyframeBlock}\n\n${wrapped}${reduced}`;
  }

  if (format === "tailwind") {
    return `/* Tailwind v4 Utility — ${config.name} */\n@utility animate-scroll-target {\n  animation: scroll-reveal ${easingCss} both;\n  animation-timeline: ${timelineExpr};\n${rangeLine}\n}\n\n${keyframeBlock}`;
  }

  // React TSX
  return `// ScrollScope React TSX Component — ${config.name}\nexport function ScrollRevealCard({ children }: { children: React.ReactNode }) {\n  return (\n    <div\n      className="scroll-target rounded-xl border border-zinc-200 bg-white p-6"\n      style={{\n        animationTimeline: "${timelineExpr}",\n        ${config.timeline === "view" ? `animationRange: "${config.rangeStartKeyword} ${config.rangeStartPct}% ${config.rangeEndKeyword} ${config.rangeEndPct}%",` : ""}\n      }}\n    >\n      {children}\n    </div>\n  );\n}`;
}
