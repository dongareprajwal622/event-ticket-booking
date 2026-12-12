export const CATEGORY_STYLES = {
  concert: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200",
  conference: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  sports: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  theatre: "bg-amber-50 text-amber-700 ring-amber-200",
};

export const CATEGORIES = ["concert", "conference", "sports", "theatre"];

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

export function hasEventStarted(startsAt) {
  return new Date(startsAt).getTime() <= Date.now();
}

