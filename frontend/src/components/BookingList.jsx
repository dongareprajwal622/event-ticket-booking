import { formatDateTime, formatPrice, hasEventStarted } from "../utils/format";

const STATUS_BADGES = {
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

export default function BookingList({ bookings, cancellingId, onCancel }) {
  return (
    <div className="space-y-4">
      {bookings.map((booking) => {
        const started = hasEventStarted(booking.event.starts_at);
        const canCancel = booking.status === "confirmed" && !started;
        const statusStyle = STATUS_BADGES[booking.status] || STATUS_BADGES.cancelled;

        return (
          <article
            key={booking.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                  {booking.event.code}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${statusStyle}`}
                >
                  {booking.status}
                </span>
                <span className="text-xs text-slate-400">
                  Booked {formatDateTime(booking.booked_at)}
                </span>
              </div>

              <h2 className="text-lg font-bold text-slate-900">{booking.event.name}</h2>
              <p className="text-sm text-slate-600">
                {booking.event.venue} • {formatDateTime(booking.event.starts_at)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-6 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
              <div className="text-left sm:text-right">
                <div className="text-sm text-slate-600">
                  {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""}
                </div>
                <div className="text-lg font-bold text-slate-900">
                  {formatPrice(booking.total_price)}
                </div>
              </div>

              {canCancel && (
                <button
                  type="button"
                  disabled={cancellingId === booking.id}
                  onClick={() => onCancel(booking.id)}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                >
                  {cancellingId === booking.id ? "Cancelling..." : "Cancel booking"}
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

