"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookmarkPlus,
  Github,
  Layers,
  Mail,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  evaluateScrollProgress,
  sampleScrollCurve,
  type EasingKind,
  type RangeKeyword,
  type ScrollConfig,
  type TimelineMode,
} from "@/lib/scrollEngine";
import { BUILTIN_TIMELINES } from "@/lib/presets";
import { playRenderJoySound } from "@/lib/renderjoy/sound-engine";
import SpatialScrollStage from "@/components/renderjet/SpatialScrollStage";
import ScrollRangeAreaChart from "@/components/ScrollRangeAreaChart";
import ScrollCodeExport from "@/components/ScrollCodeExport";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8098";

function ScrollScopeLogo({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" strokeWidth="2" />
      <line x1="8" y1="8" x2="16" y2="8" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="8" y1="12" x2="14" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
      <line x1="8" y1="16" x2="12" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.35" />
    </svg>
  );
}

const NAV_ITEMS = [
  { id: "stage", label: "Scroll Stage" },
  { id: "ranges", label: "Range & Easing" },
  { id: "chart", label: "Progress Chart" },
  { id: "export", label: "Export" },
];

export default function ScrollScopePage() {
  const [darkMode, setDarkMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeNav, setActiveNav] = useState("stage");

  const [timelines, setTimelines] = useState<ScrollConfig[]>(BUILTIN_TIMELINES);
  const [selectedId, setSelectedId] = useState<string>(BUILTIN_TIMELINES[0].id);
  const [config, setConfig] = useState<ScrollConfig>(BUILTIN_TIMELINES[0]);
  const [scrollPct, setScrollPct] = useState<number>(22);
  const [includeReducedMotion, setIncludeReducedMotion] = useState<boolean>(true);

  const [apiOnline, setApiOnline] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/timelines`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.timelines)) {
          setTimelines(data.timelines);
          setApiOnline(true);
        }
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const evalState = useMemo(
    () => evaluateScrollProgress(config, scrollPct),
    [config, scrollPct]
  );

  const curveSamples = useMemo(() => sampleScrollCurve(config, 25), [config]);

  const selectPreset = (t: ScrollConfig) => {
    setSelectedId(t.id);
    setConfig({ ...t });
    playRenderJoySound("select", soundEnabled);
  };

  const handleSaveTimeline = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSaving(true);
    const payload = {
      ...config,
      name: trimmed,
      category: "Custom",
    };

    try {
      if (apiOnline) {
        const res = await fetch(`${API_BASE}/api/timelines`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const created = (await res.json()) as ScrollConfig;
          setTimelines((prev) => [...prev, created]);
          setSelectedId(created.id);
          setNewName("");
          setSaving(false);
          playRenderJoySound("success", soundEnabled);
          return;
        }
      }
    } catch {
      // fallback
    }

    const localItem: ScrollConfig = {
      ...payload,
      id: `local-${Date.now()}`,
      builtin: false,
    };
    setTimelines((prev) => [...prev, localItem]);
    setSelectedId(localItem.id);
    setNewName("");
    setSaving(false);
    playRenderJoySound("success", soundEnabled);
  };

  const handleDeleteTimeline = async (id: string) => {
    if (apiOnline && !id.startsWith("local-")) {
      try {
        await fetch(`${API_BASE}/api/timelines/${id}`, { method: "DELETE" });
      } catch {
        // ignore
      }
    }
    setTimelines((prev) => prev.filter((t) => t.id !== id));
    if (selectedId === id) selectPreset(BUILTIN_TIMELINES[0]);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-950 transition-colors dark:bg-[#09090B] dark:text-zinc-50">
      {/* Planes-inspired Centered Floating Pill Navbar */}
      <div className="sticky top-0 z-40 flex justify-center px-4 pt-4 pb-2">
        <header className="flex w-full max-w-4xl items-center justify-between gap-4 rounded-full border border-zinc-200/90 bg-white/90 px-4 py-2 shadow-[0_4px_24px_rgba(0,0,0,0.04)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white">
              <ScrollScopeLogo className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">ScrollScope</span>
          </div>

          <nav className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  playRenderJoySound("click", soundEnabled);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeNav === item.id
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline ? "bg-emerald-500" : "bg-zinc-400"
                }`}
              />
              {apiOnline ? "FastAPI" : "Local"}
            </span>

            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title="Toggle RenderJoy Web Audio feedback"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setDarkMode((v) => !v);
                playRenderJoySound(darkMode ? "toggleOff" : "toggleOn", soundEnabled);
              }}
              aria-label="Toggle theme"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/80 pb-5 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              CSS animation-timeline · scroll() &amp; view() · TypeScript
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
              Scroll-Driven Animation &amp; Range Studio
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Debug <code className="font-mono text-xs text-zinc-800 dark:text-zinc-200">animation-timeline: view()</code> and{" "}
              <code className="font-mono text-xs text-zinc-800 dark:text-zinc-200">animation-range</code> visually, then export zero-JS CSS &amp; Tailwind v4.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const found = timelines.find((t) => t.id === selectedId) || BUILTIN_TIMELINES[0];
              selectPreset(found);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Timeline
          </button>
        </div>

        {/* shadcn/ui 4-Column KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Timeline Mode</span>
              <Layers className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight">
              {config.timeline}()
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Easing: {config.easing}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Active Progress</span>
              <Activity className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {Math.round(evalState.easedProgress * 100)}%
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              At {scrollPct}% scroll · {evalState.activePhase}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Active Window</span>
              <Sliders className="h-3.5 w-3.5 text-zinc-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {evalState.startGlobal}%–{evalState.endGlobal}%
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Normalized viewport span
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Compositor Thread</span>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight">
              {evalState.compositorSafe ? "GPU Safe" : "Layout"}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Zero main-thread JS listeners
            </p>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Rail (4 cols) */}
          <div className="space-y-6 lg:col-span-4">
            {/* Presets */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-semibold">Timeline Presets</h2>
                </div>
                <span className="font-mono text-xs text-zinc-400">{timelines.length} presets</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {timelines.map((t) => {
                  const active = t.id === selectedId;
                  return (
                    <div
                      key={t.id}
                      onClick={() => selectPreset(t)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === "Enter" && selectPreset(t)}
                      className={`group relative cursor-pointer rounded-lg border p-2.5 transition-all ${
                        active
                          ? "border-zinc-950 bg-zinc-950 text-white shadow-xs dark:border-white dark:bg-white dark:text-zinc-950"
                          : "border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold">{t.name}</span>
                        {!t.builtin && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTimeline(t.id);
                            }}
                            className="opacity-70 hover:text-rose-500 hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <div
                        className={`mt-1 flex items-center justify-between font-mono text-[10px] ${
                          active ? "text-zinc-300 dark:text-zinc-600" : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        <span className="truncate">{t.category}</span>
                        <span>{t.easing}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSaveTimeline} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Save custom timeline..."
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <button
                  type="submit"
                  disabled={saving || !newName.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </form>
            </div>

            {/* Range & Transform Tuners */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-4 flex items-center gap-2">
                <Sliders className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                <h2 className="text-sm font-semibold">Range &amp; Keyframes</h2>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                      Timeline
                    </label>
                    <select
                      value={config.timeline}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, timeline: e.target.value as TimelineMode }))
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <option value="view">view()</option>
                      <option value="scroll">scroll()</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                      Easing
                    </label>
                    <select
                      value={config.easing}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, easing: e.target.value as EasingKind }))
                      }
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <option value="linear">linear</option>
                      <option value="ease-out">ease-out</option>
                      <option value="cubic-smooth">cubic-smooth</option>
                    </select>
                  </div>
                </div>

                {config.timeline === "view" && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                        Start Keyword
                      </label>
                      <select
                        value={config.rangeStartKeyword}
                        onChange={(e) =>
                          setConfig((c) => ({
                            ...c,
                            rangeStartKeyword: e.target.value as RangeKeyword,
                          }))
                        }
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                      >
                        <option value="entry">entry</option>
                        <option value="contain">contain</option>
                        <option value="cover">cover</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                        End Keyword
                      </label>
                      <select
                        value={config.rangeEndKeyword}
                        onChange={(e) =>
                          setConfig((c) => ({
                            ...c,
                            rangeEndKeyword: e.target.value as RangeKeyword,
                          }))
                        }
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                      >
                        <option value="entry">entry</option>
                        <option value="contain">contain</option>
                        <option value="cover">cover</option>
                        <option value="exit">exit</option>
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Start Translate Y</span>
                    <span className="font-mono font-semibold">{config.translateYFrom}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={4}
                    value={config.translateYFrom}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, translateYFrom: Number(e.target.value) }))
                    }
                    className="scroll-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Start Scale</span>
                    <span className="font-mono font-semibold">{config.scaleFrom.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={1}
                    step={0.02}
                    value={config.scaleFrom}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, scaleFrom: Number(e.target.value) }))
                    }
                    className="scroll-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Start Opacity</span>
                    <span className="font-mono font-semibold">{config.opacityFrom.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={config.opacityFrom}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, opacityFrom: Number(e.target.value) }))
                    }
                    className="scroll-slider w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Workspace (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Spatial Scroll Stage + Virtual Scrubber */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Interactive Scroll Stage (RenderJet)</h2>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-zinc-500">Scroll: {scrollPct}%</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={scrollPct}
                    onChange={(e) => setScrollPct(Number(e.target.value))}
                    className="scroll-slider w-40"
                  />
                </div>
              </div>

              <SpatialScrollStage
                config={config}
                scrollPct={scrollPct}
                easedProgress={evalState.easedProgress}
                activePhase={evalState.activePhase}
              />
            </div>

            {/* Area Chart + Code Export */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Scroll Progress Area Chart</h2>
                <span className="font-mono text-[11px] text-zinc-400">0% → 100% viewport</span>
              </div>
              <ScrollRangeAreaChart samples={curveSamples} currentScrollPct={scrollPct} />
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Production Code Export</h2>
                <span className="font-mono text-xs text-zinc-400">
                  {config.name} · {config.timeline}()
                </span>
              </div>
              <ScrollCodeExport
                config={config}
                includeReducedMotion={includeReducedMotion}
                onToggleReducedMotion={() => setIncludeReducedMotion((v) => !v)}
                onCopySound={() => playRenderJoySound("success", soundEnabled)}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Planes-style Halftone / Metallic Giant Wordmark Footer */}
      <footer className="mt-14 border-t border-zinc-200 bg-white pt-14 dark:border-zinc-800 dark:bg-[#09090B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 pb-12 md:grid-cols-6">
            <div className="col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <ScrollScopeLogo className="h-5 w-5" />
                <span className="text-sm font-semibold tracking-tight">ScrollScope</span>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                Visual CSS <code className="font-mono text-zinc-700 dark:text-zinc-300">animation-timeline</code> &amp;{" "}
                <code className="font-mono text-zinc-700 dark:text-zinc-300">animation-range</code> studio for Next.js and Tailwind v4.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Timelines</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>view() Visibility</li>
                <li>scroll() Root</li>
                <li>entry / contain</li>
                <li>cover / exit</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Ecosystem</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>RenderJet Stage</li>
                <li>RenderJoy Audio</li>
                <li>shadcn/ui Area</li>
                <li>GPU Compositor</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Export</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>CSS @supports</li>
                <li>Tailwind v4</li>
                <li>React TSX</li>
                <li>Reduced-Motion</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Project</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>FastAPI Backend</li>
                <li>TypeScript Strict</li>
                <li>MIT License</li>
                <li>Open Source</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/80 py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <span>© 2026 ScrollScope. Built by Jatin Sharma.</span>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/raghav1924/scrollscope"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://jatinsh.netlify.app/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="Contact"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Sculptural Metallic Giant Wordmark (Planes style) */}
        <div className="relative w-full overflow-hidden pt-4">
          <svg viewBox="0 0 1200 170" className="block w-full select-none" aria-label="SCROLLSCOPE">
            <defs>
              <linearGradient id="scrollMetallic" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#18181b" />
                <stop offset="18%" stopColor="#a1a1aa" />
                <stop offset="32%" stopColor="#09090b" />
                <stop offset="50%" stopColor="#e4e4e7" />
                <stop offset="68%" stopColor="#18181b" />
                <stop offset="85%" stopColor="#a1a1aa" />
                <stop offset="100%" stopColor="#09090b" />
              </linearGradient>
              <linearGradient id="scrollFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="72%" stopColor="white" stopOpacity="0.88" />
                <stop offset="100%" stopColor="white" stopOpacity="0.06" />
              </linearGradient>
              <mask id="scrollMask">
                <rect width="1200" height="170" fill="url(#scrollFade)" />
              </mask>
            </defs>
            <g mask="url(#scrollMask)">
              <text
                x="600"
                y="150"
                textAnchor="middle"
                fill="url(#scrollMetallic)"
                fontSize="144"
                fontWeight="900"
                letterSpacing="-6"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
              >
                SCROLLSCOPE
              </text>
            </g>
          </svg>
        </div>
      </footer>
    </div>
  );
}
