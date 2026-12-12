import { useState } from "react";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Drama,
  MapPin,
  Mic2,
  Music,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from "lucide-react";
import { CATEGORIES } from "../utils/format";
import { Button, Input } from "./ui";

const CATEGORY_CHIPS = [
  { value: "", label: "All", Icon: Sparkles },
  { value: "concert", label: "Concert", Icon: Music },
  { value: "conference", label: "Conference", Icon: Mic2 },
  { value: "sports", label: "Sports", Icon: Trophy },
  { value: "theatre", label: "Theatre", Icon: Drama },
];

export default function SearchFilterBar({
  filters,
  onChange,
  onSearch,
  onReset,
  loading,
  onCategorySelect,
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  function handleField(field, value) {
    onChange({ ...filters, [field]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSearch();
  }

  function handleChipClick(categoryValue) {
    if (onCategorySelect) {
      onCategorySelect(categoryValue);
    } else {
      handleField("category", categoryValue);
    }
  }

  return (
    <div className="space-y-4">
      {/* Prominent search bar inside/under hero */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-3 rounded-3xl border border-canvas-border bg-canvas-card/90 p-3 shadow-glass backdrop-blur-xl dark:border-ink-700/80 dark:bg-ink-900/85 dark:shadow-glass-dark sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-accent-indigo"
              aria-hidden="true"
            />
            <input
              id="filter-name"
              type="text"
              aria-label="Search events by name"
              value={filters.name}
              onChange={(e) => handleField("name", e.target.value)}
              placeholder="Search concerts, conferences, matches, theatre..."
              className="w-full rounded-2xl border border-transparent bg-canvas-light/80 py-2.5 pl-10 pr-4 text-sm text-txt-light placeholder-txt-mutedLight focus:border-accent-indigo focus:outline-none focus:ring-2 focus:ring-accent-indigo/25 dark:bg-ink-800/80 dark:text-txt-dark dark:placeholder-txt-mutedDark"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setMoreOpen((o) => !o)}
              aria-expanded={moreOpen}
              className="flex-1 sm:flex-none"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              More filters
              {moreOpen ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>

            <Button type="submit" loading={loading} className="flex-1 sm:flex-none">
              {loading ? "Searching..." : "Search"}
            </Button>
          </div>
        </div>

        {/* Category chips */}
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-2"
        >
          {CATEGORY_CHIPS.map(({ value, label, Icon }) => {
            const active = filters.category === value;
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleChipClick(value)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-pill px-4 py-2 text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo ${
                  active
                    ? "bg-brand-gradient text-txt-dark shadow-glow"
                    : "border border-canvas-border bg-canvas-card/80 text-txt-mutedLight hover:border-accent-indigo/40 hover:text-txt-light dark:border-ink-700 dark:bg-ink-900/75 dark:text-txt-mutedDark dark:hover:text-txt-dark"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onReset}
            className="ml-auto inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-xs font-semibold text-txt-mutedLight transition hover:text-accent-pink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:text-txt-mutedDark"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset all
          </button>
        </div>

        {/* Collapsible More filters panel */}
        {moreOpen && (
          <div className="animate-fade-in-up rounded-2xl border border-canvas-border bg-canvas-card/90 p-5 shadow-glass backdrop-blur-md dark:border-ink-700/80 dark:bg-ink-900/80 dark:shadow-glass-dark">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Input
                id="filter-venue"
                label="Venue"
                icon={MapPin}
                type="text"
                value={filters.venue}
                onChange={(e) => handleField("venue", e.target.value)}
                placeholder="Any venue"
              />

              <div>
                <label
                  htmlFor="filter-category"
                  className="block text-sm font-medium text-txt-light dark:text-txt-dark"
                >
                  Category
                </label>
                <select
                  id="filter-category"
                  value={filters.category}
                  onChange={(e) => handleField("category", e.target.value)}
                  className="mt-1.5 block w-full rounded-2xl border border-canvas-border bg-canvas-card px-3.5 py-2.5 text-sm capitalize text-txt-light focus:border-accent-indigo focus:outline-none focus:ring-2 focus:ring-accent-indigo/25 dark:border-ink-700 dark:bg-ink-800/80 dark:text-txt-dark"
                >
                  <option value="">All categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                id="filter-date-from"
                label="From date"
                icon={Calendar}
                type="date"
                value={filters.date_from}
                onChange={(e) => handleField("date_from", e.target.value)}
              />

              <Input
                id="filter-date-to"
                label="To date"
                icon={Calendar}
                type="date"
                value={filters.date_to}
                onChange={(e) => handleField("date_to", e.target.value)}
              />

              <div className="grid grid-cols-2 gap-2">
                <Input
                  id="filter-min-price"
                  label="Min ($)"
                  type="number"
                  min="0"
                  step="0.01"
                  value={filters.min_price}
                  onChange={(e) => handleField("min_price", e.target.value)}
                  placeholder="0"
                />
                <Input
                  id="filter-max-price"
                  label="Max ($)"
                  type="number"
                  min="0"
                  step="0.01"
                  value={filters.max_price}
                  onChange={(e) => handleField("max_price", e.target.value)}
                  placeholder="500"
                />
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
