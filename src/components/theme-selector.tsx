"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import {
  Coffee,
  Moon,
  Sun,
  Sparkles,
  Palette,
  Zap,
  Waves,
  Heart,
  Flame,
  Compass,
  Check,
  ChevronDown,
} from "lucide-react";

export const THEMES = [
  {
    id: "greyish",
    name: "Greyish White",
    icon: Sun,
    badge: "Default",
    description: "Minimalist clean slate & soft grey background",
    bgPreview: "#eef2f6",
    cardPreview: "#ffffff",
    accentPreview: "#1e293b",
    borderPreview: "#cbd5e1",
  },
  {
    id: "coffee",
    name: "Warm Coffee",
    icon: Coffee,
    badge: "Popular",
    description: "Rich roasted coffee beans, espresso & warm cream",
    bgPreview: "#f5efe6",
    cardPreview: "#fffdf9",
    accentPreview: "#3c2a21",
    borderPreview: "#e0d3c5",
  },
  {
    id: "light",
    name: "Pure Light",
    icon: Sparkles,
    badge: "Classic",
    description: "High-contrast minimalist monochrome light mode",
    bgPreview: "#fafafa",
    cardPreview: "#ffffff",
    accentPreview: "#18181b",
    borderPreview: "#e4e4e7",
  },
  {
    id: "dark",
    name: "Midnight Dark",
    icon: Moon,
    badge: "Sleek",
    description: "Deep obsidian dark mode with subtle zinc borders",
    bgPreview: "#09090b",
    cardPreview: "#141417",
    accentPreview: "#f4f4f5",
    borderPreview: "#27272a",
  },
  {
    id: "emerald",
    name: "Matcha Emerald",
    icon: Palette,
    badge: "Fresh",
    description: "Calming botanical green & deep forest emerald tones",
    bgPreview: "#f0fdf4",
    cardPreview: "#ffffff",
    accentPreview: "#064e3b",
    borderPreview: "#a7f3d0",
  },
  {
    id: "cyberpunk",
    name: "Cyber Neon",
    icon: Zap,
    badge: "Vibrant",
    description: "Deep purple synthwave aesthetic with electric neon highlights",
    bgPreview: "#0f0d1b",
    cardPreview: "#18152e",
    accentPreview: "#7c3aed",
    borderPreview: "#3b2d54",
  },
  {
    id: "ocean",
    name: "Oceanic Blue",
    icon: Waves,
    badge: "Cool",
    description: "Crisp ice blue background with deep Atlantic navy accents",
    bgPreview: "#f0f9ff",
    cardPreview: "#ffffff",
    accentPreview: "#0369a1",
    borderPreview: "#bae6fd",
  },
  {
    id: "sakura",
    name: "Sakura Blossom",
    icon: Heart,
    badge: "Soft",
    description: "Gentle rose pink hues with warm berry accents",
    bgPreview: "#fff1f2",
    cardPreview: "#fffbfb",
    accentPreview: "#9f1239",
    borderPreview: "#fecdd3",
  },
  {
    id: "sunset",
    name: "Amber Sunset",
    icon: Flame,
    badge: "Warm",
    description: "Cozy terracotta, warm sand, and burnt honey tones",
    bgPreview: "#fffbe6",
    cardPreview: "#ffffff",
    accentPreview: "#b45309",
    borderPreview: "#fde68a",
  },
  {
    id: "nordic",
    name: "Nordic Frost",
    icon: Compass,
    badge: "Nord",
    description: "Cool Scandinavian frosted slate & arctic blue undertones",
    bgPreview: "#eef2f7",
    cardPreview: "#ffffff",
    accentPreview: "#2e3440",
    borderPreview: "#d8dee9",
  },
];

export function ThemeSelectorDropdown() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="w-9 h-8 rounded-lg bg-neutral-100 animate-pulse border border-neutral-200" />;

  const activeTheme = THEMES.find((t) => t.id === theme) || THEMES[0];
  const Icon = activeTheme.icon;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-theme bg-theme-card text-theme-main text-xs font-mono hover:bg-theme-subtle transition-all duration-150 shadow-2xs"
        title="Change UI Theme"
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline font-medium">{activeTheme.name}</span>
        <ChevronDown className="w-3 h-3 text-theme-muted opacity-75" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-64 max-h-80 overflow-y-auto bg-theme-card border border-theme rounded-xl shadow-xl p-1.5 z-50 font-mono text-xs space-y-1 scrollbar-none">
            <div className="px-2.5 py-1 text-[10px] uppercase font-bold text-theme-muted tracking-wider sticky top-0 bg-theme-card z-10">
              Select App Theme ({THEMES.length})
            </div>
            {THEMES.map((t) => {
              const TIcon = t.icon;
              const isSelected = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setTheme(t.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg transition-colors text-left ${
                    isSelected
                      ? "bg-theme-dark text-theme-inverse font-bold"
                      : "text-theme-main hover:bg-theme-subtle"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full border shrink-0 border-black/10 shadow-2xs"
                      style={{ backgroundColor: t.accentPreview }}
                    />
                    <span>{t.name}</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export function ThemeSelectorCards() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-40 bg-theme-subtle rounded-xl animate-pulse" />;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono">
      {THEMES.map((t) => {
        const Icon = t.icon;
        const isSelected = theme === t.id;

        return (
          <div
            key={t.id}
            onClick={() => setTheme(t.id)}
            className={`cursor-pointer rounded-xl border p-4 transition-all duration-150 relative overflow-hidden flex flex-col justify-between ${
              isSelected
                ? "border-theme-dark ring-2 ring-neutral-900/10 shadow-md bg-theme-card"
                : "border-theme bg-theme-card hover:border-neutral-400 hover:shadow-xs"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-theme-main" />
                  <span className="text-sm font-bold text-theme-main">{t.name}</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-theme-subtle text-theme-muted font-bold uppercase tracking-wider">
                  {t.badge}
                </span>
              </div>
              <p className="text-xs text-theme-muted mb-3 leading-relaxed">
                {t.description}
              </p>
            </div>

            {/* Mini Visual Palette Swatch */}
            <div className="flex items-center gap-2 pt-2 border-t border-theme-subtle">
              <div
                className="h-6 flex-1 rounded border flex items-center justify-center text-[10px] font-bold"
                style={{
                  backgroundColor: t.bgPreview,
                  borderColor: t.borderPreview,
                  color: t.accentPreview,
                }}
              >
                BG
              </div>
              <div
                className="h-6 flex-1 rounded border flex items-center justify-center text-[10px] font-bold"
                style={{
                  backgroundColor: t.cardPreview,
                  borderColor: t.borderPreview,
                  color: t.accentPreview,
                }}
              >
                Card
              </div>
              <div
                className="h-6 flex-1 rounded border flex items-center justify-center text-[10px] font-bold"
                style={{
                  backgroundColor: t.accentPreview,
                  borderColor: t.accentPreview,
                  color: t.cardPreview,
                }}
              >
                Accent
              </div>
            </div>

            {isSelected && (
              <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
            )}
          </div>
        );
      })}
    </div>
  );
}
