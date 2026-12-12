export const CATEGORIES = ["concert", "conference", "sports", "theatre"];

export const CATEGORY_LABELS = {
  concert: "Concerts",
  conference: "Conferences",
  sports: "Sports",
  theatre: "Theatre",
};

export const CATEGORY_STYLES = {
  concert: "bg-accent text-white border border-accent",
  conference: "bg-surface-muted text-primary border border-default",
  sports: "bg-accent text-white border border-accent",
  theatre: "bg-surface-muted text-primary border border-default",
};

export const CATEGORY_FALLBACK_BG = {
  concert: "bg-cat-concert text-white",
  conference: "bg-cat-conference text-white",
  sports: "bg-cat-sports text-white",
  theatre: "bg-cat-theatre text-white",
};

export function formatPrice(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "$0.00";
  return `$${num.toFixed(2)}`;
}

export function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function getDateParts(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return { day: "--", month: "---", time: "" };
  }
  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: new Intl.DateTimeFormat(undefined, { month: "short" }).format(date).toUpperCase(),
    time: new Intl.DateTimeFormat(undefined, { timeStyle: "short" }).format(date),
  };
}

export function hasEventStarted(startsAt) {
  return new Date(startsAt).getTime() <= Date.now();
}
