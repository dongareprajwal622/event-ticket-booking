export const CATEGORY_STYLES = {
  concert: "bg-accent-pink/20 text-txt-dark ring-txt-dark/30",
  conference: "bg-accent-indigo/20 text-txt-dark ring-txt-dark/30",
  sports: "bg-tone-emerald/20 text-txt-dark ring-txt-dark/30",
  theatre: "bg-tone-amber/20 text-txt-dark ring-txt-dark/30",
};

export const CATEGORY_BANNER_GRADIENTS = {
  concert: "bg-cat-concert",
  conference: "bg-cat-conference",
  sports: "bg-cat-sports",
  theatre: "bg-cat-theatre",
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
