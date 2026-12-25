import React from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { DIFFICULTY_LEVELS, SKILL_CATEGORIES, SORT_OPTIONS } from '../data/skills';

interface FilterPanelProps {
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  selectedDifficulty: string;
  onDifficultyChange: (diff: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  resultCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  selectedCategory,
  onCategoryChange,
  selectedDifficulty,
  onDifficultyChange,
  sortBy,
  onSortChange,
  resultCount,
  hasActiveFilters,
  onClearFilters,
}) => {
  return (
    <div className="space-y-4">
      {/* Category segmented filter buttons */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        role="group"
        aria-label="Filter by category"
      >
        {SKILL_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              aria-pressed={active}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] shadow-[var(--theme-shadow-sm)]'
                  : 'bg-[var(--theme-surface)] border border-[var(--theme-border)] text-[var(--theme-text-body)] hover:text-[var(--theme-heading)] hover:border-[var(--theme-border-strong)]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Secondary bar: difficulty filter, sort, count, clear */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[var(--theme-divider)]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--theme-secondary)] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Level
          </span>
          <div className="inline-flex items-center bg-[var(--theme-surface-seg)] p-1 rounded-lg gap-0.5" role="group" aria-label="Filter by difficulty">
            {DIFFICULTY_LEVELS.map((level) => {
              const active = selectedDifficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onDifficultyChange(level)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[var(--theme-surface)] text-[var(--theme-heading)] shadow-sm'
                      : 'text-[var(--theme-secondary)] hover:text-[var(--theme-heading)]'
                  }`}
                >
                  {level === 'All Levels' ? 'All' : level}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-4">
          <p className="text-xs text-[var(--theme-secondary)] tabular-nums whitespace-nowrap">
            <strong className="text-[var(--theme-heading)] font-semibold">{resultCount}</strong>{' '}
            {resultCount === 1 ? 'skill' : 'skills'} found
          </p>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-skills-select" className="sr-only">
              Sort skills
            </label>
            <select
              id="sort-skills-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="h-9 pl-3 pr-7 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] rounded-lg text-xs font-medium text-[var(--theme-text)] focus:border-[var(--theme-primary)] outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-1 h-9 px-3 text-xs font-medium text-[var(--theme-primary)] hover:bg-[var(--theme-primary-soft)] rounded-lg whitespace-nowrap transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
