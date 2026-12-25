import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Moon, Palette, Sparkles, Sun, Sprout } from 'lucide-react';
import { ThemeId, useTheme } from '../context/ThemeContext';

const THEME_ICONS: Record<ThemeId, React.ComponentType<{ className?: string }>> = {
  light: Sun,
  dark: Moon,
  emerald: Sprout,
  lavender: Sparkles,
};

interface ThemeSwitcherProps {
  /** 'dropdown' for desktop top bar, 'inline' for mobile navigation menu */
  variant?: 'dropdown' | 'inline';
  onSelect?: () => void;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  variant = 'dropdown',
  onSelect,
}) => {
  const { theme, activeTheme, themes, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || variant !== 'dropdown') return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open, variant]);

  const handleChoose = (id: ThemeId) => {
    setTheme(id);
    setOpen(false);
    onSelect?.();
  };

  if (variant === 'inline') {
    return (
      <div className="pt-3 mt-3 border-t border-[var(--theme-divider)]">
        <div className="px-3 mb-2">
          <p className="font-display text-xs font-semibold text-[var(--theme-heading)] flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[var(--theme-primary)]" aria-hidden="true" />
            Appearance
          </p>
          <p className="text-[11px] text-[var(--theme-secondary)] mt-0.5">
            Choose your preferred experience.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 px-1" role="radiogroup" aria-label="Choose color theme">
          {themes.map((option) => {
            const isSelected = option.id === theme;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleChoose(option.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-colors ${
                  isSelected
                    ? 'bg-[var(--theme-primary-soft)] border-[var(--theme-primary)] text-[var(--theme-heading)]'
                    : 'bg-[var(--theme-surface)] border-[var(--theme-border)] text-[var(--theme-text-body)] hover:bg-[var(--theme-surface-subtle)]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: option.preview.primary }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold truncate">
                    {option.name.replace(' Mode', '')}
                  </span>
                </span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[var(--theme-primary)] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const ActiveIcon = THEME_ICONS[theme];

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Appearance settings. Current theme: ${activeTheme.name}`}
        className="inline-flex items-center gap-2 h-9 px-2.5 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] hover:bg-[var(--theme-surface-subtle)] hover:border-[var(--theme-border-strong)] text-[var(--theme-text)] transition-colors whitespace-nowrap shrink-0"
      >
        <ActiveIcon className="w-4 h-4 text-[var(--theme-primary)] shrink-0" aria-hidden="true" />
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
          style={{ backgroundColor: activeTheme.preview.primary }}
          aria-hidden="true"
        />
        <span className="sr-only xl:not-sr-only text-xs font-semibold">
          {activeTheme.name.replace(' Mode', '')}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="menu"
            aria-label="Theme selection"
            className="absolute right-0 mt-2.5 w-72 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface)] shadow-[var(--theme-shadow-lg)] p-2 z-50"
          >
            <div className="px-3 pt-2.5 pb-3 border-b border-[var(--theme-divider)]">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[var(--theme-primary)]" aria-hidden="true" />
                <p className="font-display text-sm font-bold text-[var(--theme-heading)]">
                  Appearance
                </p>
              </div>
              <p className="text-xs text-[var(--theme-secondary)] mt-0.5">
                Choose your preferred experience.
              </p>
            </div>

            <div className="py-1.5 space-y-1">
              {themes.map((option) => {
                const isSelected = option.id === theme;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => handleChoose(option.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                      isSelected
                        ? 'bg-[var(--theme-primary-soft)] text-[var(--theme-heading)]'
                        : 'text-[var(--theme-text)] hover:bg-[var(--theme-surface-subtle)]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      {/* Dual preview color circles */}
                      <span className="flex -space-x-1.5 shrink-0" aria-hidden="true">
                        <span
                          className="w-4 h-4 rounded-full border border-black/15"
                          style={{ backgroundColor: option.preview.bg }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-black/10 ring-1 ring-[var(--theme-surface)]"
                          style={{ backgroundColor: option.preview.primary }}
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-[var(--theme-heading)] leading-tight">
                          {option.name}
                        </span>
                        <span className="block text-[11px] text-[var(--theme-secondary)] mt-0.5 truncate">
                          {option.description}
                        </span>
                      </span>
                    </span>
                    {isSelected && (
                      <Check
                        className="w-4 h-4 text-[var(--theme-primary)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
