import { useEffect, useState } from "react";
import { X } from "lucide-react";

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
      <input
        type="search"
        aria-label="Search events by name"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder="Search tonight in Pune — gigs, matches, plays..."
        className="w-full rounded-none border-0 border-b border-ink/30 bg-transparent py-1.5 pr-7 font-sans text-sm text-ink placeholder-muted transition-colors focus:border-signal focus:outline-none dark:border-bone/30 dark:text-bone dark:focus:border-signal sm:text-base"
      />
      {localValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-0 top-1/2 -translate-y-1/2 rounded p-1 text-muted transition-colors hover:text-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </form>
  );
}
