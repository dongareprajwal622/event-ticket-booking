import { CATEGORY_STYLES, formatDateTime, formatPrice, hasEventStarted } from "../utils/format";

export default function EventCard({ event, onBook }) {
  const started = hasEventStarted(event.starts_at);
  const soldOut = event.seats_available <= 0;
  const disabled = started || soldOut;

  let buttonLabel = "Book";
  if (started) buttonLabel = "Event started";
  else if (soldOut) buttonLabel = "Sold out";

  const badgeStyle =
    CATEGORY_STYLES[event.category] || "bg-slate-100 text-slate-700 ring-slate-200";

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
            {event.code}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${badgeStyle}`}
          >
            {event.category}
          </span>
        </div>

        <h2 className="mt-3 text-lg font-bold text-slate-900">{event.name}</h2>

        <dl className="mt-3 space-y-1.5 text-sm text-slate-600">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Venue</dt>
            <dd className="font-medium text-slate-800">{event.venue}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Starts</dt>
            <dd className="font-medium text-slate-800">{formatDateTime(event.starts_at)}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Availability</dt>
            <dd
              className={`font-semibold ${
                soldOut ? "text-rose-600" : "text-emerald-700"
              }`}
            >
              {event.seats_available} seats left
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <span className="block text-xs text-slate-500">Price per ticket</span>
          <span className="text-xl font-bold text-slate-900">{formatPrice(event.price)}</span>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}

