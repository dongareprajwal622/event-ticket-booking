export const CATEGORIES = ["concert", "conference", "sports", "theatre"];

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const CATEGORY_STYLES = {
  concert: "bg-signal text-bone border border-signal",
  conference: "bg-ink text-bone border border-ink dark:bg-bone dark:text-ink",
  sports: "bg-signal text-bone border border-signal",
  theatre: "bg-muted text-bone border border-muted",
};

export const CATEGORY_BANNER_GRADIENTS = {
  concert: "bg-ink text-bone",
  conference: "bg-ink text-bone",
  sports: "bg-ink text-bone",
  theatre: "bg-ink text-bone",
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

export function formatTimeOnly(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function getWeekdayShort(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const map = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return map[date.getDay()];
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
