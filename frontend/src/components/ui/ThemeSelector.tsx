import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Monitor, Check, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { ThemeMode } from '../../types';

export function ThemeSelector() {
  const { mode, setMode, resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const options: Array<{ value: ThemeMode; label: string; Icon: React.ElementType }> = [
    { value: 'light', label: 'Light Mode', Icon: Sun },
    { value: 'dark', label: 'Dark Mode', Icon: Moon },
    { value: 'system', label: 'System Mode', Icon: Monitor },
  ];

  const ActiveIcon = mode === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Select appearance theme"
        aria-expanded={open}
        className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-cc-border bg-cc-surface hover:bg-cc-bg-secondary text-cc-text text-xs font-medium transition-colors"
      >
        <ActiveIcon className="w-4 h-4 text-cc-primary" />
        <span className="hidden md:inline capitalize">{mode}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="cc-dialog-enter absolute right-0 mt-2 w-48 rounded-xl border border-cc-border bg-cc-elevated shadow-elevated p-1.5 z-50"
        >
          {options.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              role="menuitem"
              onClick={() => {
                setMode(value);
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                mode === value
                  ? 'bg-cc-primary-soft text-cc-primary font-medium'
                  : 'text-cc-text hover:bg-cc-bg-secondary'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4" />
                {label}
              </span>
              {mode === value && <Check className="w-3.5 h-3.5" />}
            </button>
          ))}
          <div className="my-1 border-t border-cc-border" />
          <Link
            to="/settings/appearance"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-cc-muted hover:text-cc-text hover:bg-cc-bg-secondary transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Appearance &amp; Accents
          </Link>
        </div>
      )}
    </div>
  );
}
