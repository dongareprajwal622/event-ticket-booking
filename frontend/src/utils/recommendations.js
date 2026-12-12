import { hasEventStarted } from "./format";

export const MOOD_OPTIONS = [
  {
    id: "loud",
    label: "Loud",
    category: "concert",
    blurb: "Live amps, brass, late sets",
  },
  {
    id: "thoughtful",
    label: "Thoughtful",
    category: "conference",
    blurb: "Builders, talks, sharp Q&As",
  },
  {
    id: "competitive",
    label: "Competitive",
    category: "sports",
    blurb: "Floodlights, derbies, noise",
  },
  {
    id: "dramatic",
    label: "Dramatic",
    category: "theatre",
    blurb: "Stagecraft, spotlight, tension",
  },
];

export function getBudgetBounds(events) {
  if (!events || events.length === 0) {
    return { min: 10, max: 200 };
  }
  const prices = events.map((ev) => Number(ev.price)).filter((n) => Number.isFinite(n));
  if (prices.length === 0) return { min: 10, max: 200 };
  const minPrice = Math.max(0, Math.floor(Math.min(...prices)));
  const maxPrice = Math.max(minPrice + 10, Math.ceil(Math.max(...prices)));
  return { min: minPrice, max: maxPrice };
}

/**
 * Pick the best upcoming available event matching mood category and maxBudget.
 */
export function recommendEvent(events, { mood = "loud", maxBudget = Infinity } = {}) {
  const pool = (events || []).filter(
    (ev) => !hasEventStarted(ev.starts_at) && ev.seats_available > 0
  );
  if (pool.length === 0) return null;

  const sorted = [...pool].sort(
    (a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
  );

  const moodEntry = MOOD_OPTIONS.find((item) => item.id === mood) || MOOD_OPTIONS[0];
  const targetCategory = moodEntry.category;
  const budgetCap = Number(maxBudget);

  const exactMatch = sorted.find(
    (ev) => ev.category === targetCategory && Number(ev.price) <= budgetCap
  );
  if (exactMatch) {
    return { event: exactMatch, matchType: "exact" };
  }

  const moodOnly = sorted.find((ev) => ev.category === targetCategory);
  if (moodOnly) {
    return { event: moodOnly, matchType: "mood_over_budget" };
  }

  const withinBudget = sorted.find((ev) => Number(ev.price) <= budgetCap);
  if (withinBudget) {
    return { event: withinBudget, matchType: "budget" };
  }

  return { event: sorted[0], matchType: "fallback" };
}

