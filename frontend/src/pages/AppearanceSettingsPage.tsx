import React from 'react';
import { Sun, Moon, Monitor, Check, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { AccentTheme, ThemeMode } from '../types';

const MODES: Array<{ id: ThemeMode; label: string; desc: string; Icon: React.ElementType }> = [
  { id: 'light', label: 'Light Mode', desc: 'Crisp enterprise daylight surface', Icon: Sun },
  { id: 'dark', label: 'Dark Mode', desc: 'Low-glare deep navy & slate contrast', Icon: Moon },
  { id: 'system', label: 'System Mode', desc: 'Automatically matches your OS theme', Icon: Monitor },
];

const ACCENTS: Array<{ id: AccentTheme; label: string; swatch: string }> = [
  { id: 'indigo', label: 'Campus Indigo', swatch: '#4F46E5' },
  { id: 'ocean', label: 'Ocean Blue', swatch: '#0284C7' },
  { id: 'emerald', label: 'Emerald', swatch: '#059669' },
  { id: 'violet', label: 'Violet', swatch: '#7C3AED' },
  { id: 'rose', label: 'Rose', swatch: '#E11D48' },
];

export function AppearanceSettingsPage() {
  const { mode, setMode, accent, setAccent, reducedMotion, setReducedMotion, compactDensity, setCompactDensity, resolvedTheme } =
    useTheme();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const syncPreference = async (patch: { themePreference?: ThemeMode; accentPreference?: AccentTheme }) => {
    if (!user) return;
    try {
      await api.patch('/auth/preferences', patch);
    } catch {
      // Local storage remains persisted even if offline
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Appearance &amp; Accessibility</h1>
        <p className="text-sm text-cc-muted mt-1">
          Customize theme mode, brand accent color, and motion preferences across CampusCare.
        </p>
      </div>

      {/* Theme Mode Selector */}
      <section className="rounded-2xl border border-cc-border bg-cc-surface p-6 space-y-4 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Theme Mode</h2>
            <p className="text-xs text-cc-muted">
              Currently active: <span className="font-semibold capitalize text-cc-text">{resolvedTheme}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {MODES.map(({ id, label, desc, Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  syncPreference({ themePreference: id });
                  pushToast(`Switched to ${label}`, 'info');
                }}
                className={`text-left p-4 rounded-xl border transition-all ${
                  active
                    ? 'border-cc-primary bg-cc-primary-soft/50 ring-2 ring-cc-primary/20'
                    : 'border-cc-border hover:border-cc-primary/50 bg-cc-bg/40'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg ${active ? 'bg-cc-primary text-white' : 'bg-cc-bg-secondary text-cc-text'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  {active && <Check className="w-4 h-4 text-cc-primary" />}
                </div>
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-xs text-cc-muted mt-0.5">{desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accent Theme Selector */}
      <section className="rounded-2xl border border-cc-border bg-cc-surface p-6 space-y-4 shadow-card">
        <div>
          <h2 className="text-base font-semibold">Accent Color</h2>
          <p className="text-xs text-cc-muted">
            Updates primary buttons, active navigation, and focus rings while preserving semantic status colors.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {ACCENTS.map((item) => {
            const active = accent === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAccent(item.id);
                  syncPreference({ accentPreference: item.id });
                  pushToast(`Accent updated to ${item.label}`, 'info');
                }}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                  active
                    ? 'border-cc-primary bg-cc-primary-soft/50 font-semibold'
                    : 'border-cc-border hover:border-cc-primary/40'
                }`}
              >
                <span className="w-5 h-5 rounded-full shrink-0 border border-white/20 shadow-sm" style={{ backgroundColor: item.swatch }} />
                <span className="text-xs truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Motion & Density */}
      <section className="rounded-2xl border border-cc-border bg-cc-surface p-6 space-y-4 shadow-card">
        <h2 className="text-base font-semibold">Motion &amp; Density</h2>

        <label className="flex items-center justify-between gap-4 p-3 rounded-xl border border-cc-border cursor-pointer hover:bg-cc-bg-secondary/40">
          <div>
            <p className="text-sm font-medium">Reduce Nonessential Motion</p>
            <p className="text-xs text-cc-muted">
              Disables page entrance transitions and hover elevation animations (also respects OS prefers-reduced-motion).
            </p>
          </div>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
            className="w-5 h-5 accent-cc-primary rounded"
          />
        </label>

        <label className="flex items-center justify-between gap-4 p-3 rounded-xl border border-cc-border cursor-pointer hover:bg-cc-bg-secondary/40">
          <div>
            <p className="text-sm font-medium">Compact Table Density</p>
            <p className="text-xs text-cc-muted">Increases row density for high-volume agent incident queues.</p>
          </div>
          <input
            type="checkbox"
            checked={compactDensity}
            onChange={(e) => setCompactDensity(e.target.checked)}
            className="w-5 h-5 accent-cc-primary rounded"
          />
        </label>
      </section>

      {/* Live Preview */}
      <section className="rounded-2xl border border-cc-border bg-cc-surface p-6 space-y-4 shadow-card">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cc-muted">
          <Sparkles className="w-3.5 h-3.5 text-cc-primary" />
          Live Component Preview
        </div>
        <div className="p-4 rounded-xl border border-cc-border bg-cc-bg flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">CampusCare Theme Preview</p>
            <p className="text-xs text-cc-muted">
              Operational status indicators remain green, degraded amber, and outage red across all themes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              Operational
            </span>
            <button
              type="button"
              className="px-3.5 py-2 rounded-xl bg-cc-primary hover:bg-cc-primary-hover text-white text-xs font-semibold transition-colors"
            >
              Primary Action
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
