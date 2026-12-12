import { useCallback, useEffect, useState } from "react";
import { eventsApi } from "../api/client";
import BookingDialog from "../components/BookingDialog";
import EventCard from "../components/EventCard";
import SearchFilterBar from "../components/SearchFilterBar";
import { useToast } from "../hooks/useToast";

const EMPTY_FILTERS = {
  name: "",
  venue: "",
  category: "",
  date_from: "",
  date_to: "",
  min_price: "",
  max_price: "",
};

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [isSearching, setIsSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const { addToast } = useToast();

  const loadUpcoming = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await eventsApi.listUpcoming();
      setEvents(data);
      setIsSearching(false);
    } catch (err) {
      setError(err.message || "Failed to load upcoming events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUpcoming();
  }, [loadUpcoming]);

  async function handleSearch() {
    const hasFilter = Object.values(filters).some((v) => String(v).trim() !== "");
    if (!hasFilter) {
      await loadUpcoming();
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await eventsApi.search(filters);
      setEvents(data);
      setIsSearching(true);
    } catch (err) {
      setError(err.message || "Failed to search events.");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset() {
    setFilters(EMPTY_FILTERS);
    await loadUpcoming();
  }

  function handleOpenBooking(event) {
    setBookingError("");
    setSelectedEvent(event);
  }

  async function handleConfirmBooking(eventId, tickets) {
    setBookingLoading(true);
    setBookingError("");
    try {
      const booking = await eventsApi.book(eventId, tickets);
      setEvents((prev) =>
        prev.map((ev) => (ev.id === eventId ? booking.event : ev))
      );
      setSelectedEvent(null);
      addToast(
        `Booked ${tickets} ticket${tickets > 1 ? "s" : ""} for ${booking.event.name}!`,
        "success"
      );
    } catch (err) {
      setBookingError(err.message || "Unable to complete booking.");
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {isSearching ? "Search Results" : "Upcoming Events"}
        </h1>
        <p className="text-sm text-slate-600">
          Discover live concerts, conferences, sports, and theatre near you.
        </p>
      </div>

      <SearchFilterBar
        filters={filters}
        onChange={setFilters}
        onSearch={handleSearch}
        onReset={handleReset}
        loading={loading}
      />

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={loadUpcoming}
            className="rounded-lg bg-rose-100 px-3 py-1 font-semibold text-rose-900 hover:bg-rose-200"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-4 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-6 w-3/4 rounded bg-slate-200" />
              <div className="mt-6 space-y-2">
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-2/3 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-base font-semibold text-slate-900">No events found</h2>
          <p className="mt-1 text-sm text-slate-500">
            {isSearching
              ? "Try adjusting or clearing your search filters."
              : "Check back later for newly scheduled events."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={handleOpenBooking} />
          ))}
        </div>
      )}

      <BookingDialog
        event={selectedEvent}
        loading={bookingLoading}
        error={bookingError}
        onClose={() => setSelectedEvent(null)}
        onConfirm={handleConfirmBooking}
      />
    </div>
  );
}

