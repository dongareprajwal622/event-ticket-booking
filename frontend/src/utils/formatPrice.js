const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatPrice(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return INR_FORMATTER.format(0);
  }
  return INR_FORMATTER.format(num);
}
