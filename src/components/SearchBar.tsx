import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search skills, categories, or keywords...',
  id = 'skill-search-input',
}) => {
  return (
    <div className="relative w-full">
      <label htmlFor={id} className="sr-only">
        Search skills
      </label>
      <Search
        className="w-4 h-4 text-[var(--theme-secondary)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-12 pl-11 pr-10 bg-[var(--theme-surface)] border border-[var(--theme-border-input)] hover:border-[var(--theme-border-strong)] focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/20 rounded-xl text-sm text-[var(--theme-heading)] placeholder:text-[var(--theme-secondary-muted)] transition-colors outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-[var(--theme-secondary)] hover:text-[var(--theme-heading)] hover:bg-[var(--theme-surface-subtle)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
