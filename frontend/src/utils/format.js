export const CATEGORIES = ["concert", "conference", "sports", "theatre"];

export const CATEGORY_STYLES = {
  concert: "bg-vermilion/15 text-ink border border-vermilion/40 dark:text-paper",
  conference: "bg-ink/10 text-ink border border-ink/25 dark:bg-paper/10 dark:text-paper dark:border-paper/25",
  sports: "bg-vermilion/20 text-ink border border-vermilion/40 dark:text-paper",
  theatre: "bg-muted/20 text-ink border border-muted/40 dark:text-paper",
};

export const CATEGORY_BANNER_GRADIENTS = {
  concert: "bg-ink text-paper dark:bg-paper/10 dark:text-paper",
  conference: "bg-ink/90 text-paper dark:bg-paper/15 dark:text-paper",
  sports: "bg-vermilion text-paper",
  theatre: "bg-muted text-paper dark:bg-muted/30 dark:text-paper",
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
