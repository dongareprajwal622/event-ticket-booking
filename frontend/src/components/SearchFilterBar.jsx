import { useState } from "react";
import { CATEGORIES } from "../utils/format";
import { Button, Card, Input } from "./ui";

export default function SearchFilterBar({
  filters,
  onChange,
  onSearch,
  onReset,
  loading,
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  function handleField(field, value) {
    onChange({ ...filters, [field]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSearch();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col gap-3 border-b border-default pb-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <Input
            id="filter-name"
            type="text"
            aria-label="Search events by name"
            value={filters.name}
            onChange={(e) => handleField("name", e.target.value)}
            placeholder="Search by event name..."
          />
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" onClick={() => setMoreOpen((o) => !o)}>
            Filters
          </Button>
          <Button type="submit" loading={loading}>
            {loading ? "Searching..." : "Search"}
          </Button>
          <Button type="button" variant="ghost" onClick={onReset}>
            Reset
          </Button>
        </div>
      </div>

      {moreOpen && (
        <Card className="p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Input
              id="filter-venue"
              label="Venue"
              type="text"
              value={filters.venue}
              onChange={(e) => handleField("venue", e.target.value)}
              placeholder="Any venue"
            />
            <div>
              <label htmlFor="filter-category" className="block text-sm font-medium text-primary">
                Category
              </label>
              <select
                id="filter-category"
                value={filters.category}
                onChange={(e) => handleField("category", e.target.value)}
                className="mt-1.5 block w-full rounded-md border border-default bg-surface px-3 py-2 text-sm capitalize text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              >
                <option value="" className="bg-surface text-primary">
                  All
                </option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-surface text-primary">
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <Input
              id="filter-date-from"
              label="From"
              type="date"
              value={filters.date_from}
              onChange={(e) => handleField("date_from", e.target.value)}
            />
            <Input
              id="filter-date-to"
              label="To"
              type="date"
              value={filters.date_to}
              onChange={(e) => handleField("date_to", e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                id="filter-min-price"
                label="Min ($)"
                type="number"
                value={filters.min_price}
                onChange={(e) => handleField("min_price", e.target.value)}
              />
              <Input
                id="filter-max-price"
                label="Max ($)"
                type="number"
                value={filters.max_price}
                onChange={(e) => handleField("max_price", e.target.value)}
              />
            </div>
          </div>
        </Card>
      )}
    </form>
  );
}
