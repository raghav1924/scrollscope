"use client";

import { useMemo, useState } from "react";
import type { CurveSample } from "@/lib/scrollEngine";

interface ScrollRangeAreaChartProps {
  samples: CurveSample[];
  currentScrollPct: number;
}

export default function ScrollRangeAreaChart({
  samples,
  currentScrollPct,
}: ScrollRangeAreaChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const chart = useMemo(() => {
    const width = 640;
    const height = 215;
    const padL = 36;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;

    const toX = (pct: number) => padL + (pct / 100) * innerW;
    const toY = (val: number) => padT + (1 - val) * innerH;

    const points = samples
      .map((s) => `${toX(s.scrollPct).toFixed(1)},${toY(s.progress).toFixed(1)}`)
      .join(" ");

    const baselineY = toY(0);
    const areaPath =
      samples.length > 0
        ? `M ${toX(0).toFixed(1)},${baselineY.toFixed(1)} L ${points} L ${toX(100).toFixed(
            1
          )},${baselineY.toFixed(1)} Z`
        : "";

    const yTicks = [0, 0.5, 1.0].map((v) => ({ val: v.toFixed(1), y: toY(v) }));
    const xTicks = [0, 25, 50, 75, 100];

    return { width, height, padL, padT, innerW, innerH, points, areaPath, yTicks, xTicks, toX, toY };
  }, [samples]);

  const hovered = hoverIdx !== null && samples[hoverIdx] ? samples[hoverIdx] : null;

  return (
    <div className="relative w-full">
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          Animation Progress p(scroll)
        </span>

        {hovered ? (
          <div className="flex items-center gap-3 rounded-md border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[11px] text-zinc-900 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
            <span>scroll: {hovered.scrollPct}%</span>
            <span className="text-blue-600 dark:text-blue-400">
              p: {hovered.progress.toFixed(2)}
            </span>
          </div>
        ) : (
          <span className="font-mono text-[11px] text-zinc-400">
            Active marker: {currentScrollPct}%
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="h-48 w-full select-none"
        role="img"
        aria-label="Scroll-driven animation progress area chart"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * chart.width;
          const ratio = Math.max(0, Math.min(1, (relX - chart.padL) / chart.innerW));
          setHoverIdx(Math.round(ratio * Math.max(0, samples.length - 1)));
        }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="scrollAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="95%" stopColor="#2563eb" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {chart.yTicks.map((t) => (
          <g key={t.val}>
            <line
              x1={chart.padL}
              y1={t.y}
              x2={chart.padL + chart.innerW}
              y2={t.y}
              stroke="currentColor"
              className="text-zinc-200 dark:text-zinc-800"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={chart.padL - 8}
              y={t.y + 3}
              textAnchor="end"
              fill="currentColor"
              className="text-zinc-400 dark:text-zinc-500"
              fontSize="10"
              fontFamily="monospace"
            >
              {t.val}
            </text>
          </g>
        ))}

        {chart.xTicks.map((pct) => (
          <text
            key={pct}
            x={chart.toX(pct)}
            y={chart.height - 6}
            textAnchor="middle"
            fill="currentColor"
            className="text-zinc-400 dark:text-zinc-500"
            fontSize="10"
            fontFamily="monospace"
          >
            {pct}%
          </text>
        ))}

        <path d={chart.areaPath} fill="url(#scrollAreaGrad)" />
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={chart.points}
        />

        {/* Current scroll position line */}
        <line
          x1={chart.toX(currentScrollPct)}
          y1={chart.padT}
          x2={chart.toX(currentScrollPct)}
          y2={chart.padT + chart.innerH}
          stroke="#10b981"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />

        {hovered && (
          <circle
            cx={chart.toX(hovered.scrollPct)}
            cy={chart.toY(hovered.progress)}
            r="4.5"
            fill="#2563eb"
            stroke="#ffffff"
            strokeWidth="2"
          />
        )}
      </svg>
    </div>
  );
}
