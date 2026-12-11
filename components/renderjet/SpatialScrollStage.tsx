"use client";

import { useState } from "react";
import { ArrowDown, Sparkles } from "lucide-react";
import type { ScrollConfig } from "@/lib/scrollEngine";

interface SpatialScrollStageProps {
  config: ScrollConfig;
  scrollPct: number;
  easedProgress: number;
  activePhase: string;
}

/**
 * Adapted from RenderJet (renderjet-ui) spatial card physics.
 * Renders a live virtual scroll viewport where the target card scrubs through
 * entry -> contain -> exit phases with pointer-reactive 3D depth.
 */
export default function SpatialScrollStage({
  config,
  scrollPct,
  easedProgress,
  activePhase,
}: SpatialScrollStageProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const ty = config.translateYFrom * (1 - easedProgress);
  const sc = config.scaleFrom + (1 - config.scaleFrom) * easedProgress;
  const op = config.opacityFrom + (1 - config.opacityFrom) * easedProgress;
  const rot = config.rotateDegFrom * (1 - easedProgress);

  return (
    <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
      {/* Top Progress Bar (when scroll() or always as reference) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
          <span className="font-mono">
            Viewport Scroll: <strong className="text-zinc-900 dark:text-white">{scrollPct}%</strong>
          </span>
          <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-blue-600 shadow-xs ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-blue-400 dark:ring-zinc-800">
            {activePhase}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            style={{ width: `${Math.round(easedProgress * 100)}%` }}
            className="h-full rounded-full bg-blue-600 transition-all duration-75"
          />
        </div>
      </div>

      {/* Scrubbed Spatial Target Card */}
      <div className="flex flex-1 items-center justify-center [perspective:900px]">
        <div
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            setTilt({ rx: -py * 10, ry: px * 10 });
          }}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
          style={{
            opacity: op,
            transform: `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
          className="w-80 rounded-xl border border-zinc-200 bg-white p-5 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              <Sparkles className="h-3 w-3" />
              {config.timeline}()
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              p = {easedProgress.toFixed(2)}
            </span>
          </div>
          <h4 className="mt-2.5 text-sm font-semibold text-zinc-950 dark:text-white">
            {config.name} Target
          </h4>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Compositor-only <code className="font-mono">transform</code> +{" "}
            <code className="font-mono">opacity</code> scrub.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span className="inline-flex items-center gap-1">
          <ArrowDown className="h-3 w-3" />
          Scrub slider below to simulate scroll
        </span>
        <span className="font-mono">
          {config.rangeStartKeyword} {config.rangeStartPct}% → {config.rangeEndKeyword} {config.rangeEndPct}%
        </span>
      </div>
    </div>
  );
}
