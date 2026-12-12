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
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        aria-label="Search events by name"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder="Search events, concerts, sports, plays"
        className="h-10 w-full rounded-md border border-default bg-surface pl-9 pr-9 text-sm text-primary placeholder-text-muted transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
      />
      {localValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted transition-colors hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </form>
  );
}
