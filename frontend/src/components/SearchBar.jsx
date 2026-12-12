import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";

export default function SearchBar({ value, onDebouncedChange, onSubmitSearch }) {
  const [localValue, setLocalValue] = useState(value || "");

  useEffect(() => {
    setLocalValue(value || "");
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onDebouncedChange(localValue);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localValue, value, onDebouncedChange]);

  function handleClear() {
    setLocalValue("");
    onDebouncedChange("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    onDebouncedChange(localValue);
    if (onSubmitSearch) {
      onSubmitSearch(localValue);
    }
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="relative w-full">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-accent-indigo"
        aria-hidden="true"
      />
      <input
        type="search"
        aria-label="Search events by name"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder="Search concerts, sports, conferences, theatre..."
        className="w-full rounded-pill border border-canvas-border bg-canvas-light/90 py-2 pl-10 pr-9 text-sm text-txt-light placeholder-txt-mutedLight transition focus:border-accent-indigo focus:bg-canvas-card focus:outline-none focus:ring-2 focus:ring-accent-indigo/25 dark:border-ink-700 dark:bg-ink-900/90 dark:text-txt-dark dark:placeholder-txt-mutedDark dark:focus:border-accent-violet dark:focus:bg-ink-800"
      />
      {localValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-txt-mutedLight transition hover:text-txt-light focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:text-txt-mutedDark dark:hover:text-txt-dark"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </form>
  );
}

