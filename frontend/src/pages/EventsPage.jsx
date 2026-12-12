import { useCallback, useEffect, useState } from "react";
import { CalendarX2, Sparkles } from "lucide-react";
import { eventsApi } from "../api/client";
import BookingDialog from "../components/BookingDialog";
import EventCard from "../components/EventCard";
import SearchFilterBar from "../components/SearchFilterBar";
import { Button, Card, Skeleton } from "../components/ui";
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

  const runSearch = useCallback(
    async (activeFilters) => {
      const hasFilter = Object.values(activeFilters).some((v) => String(v).trim() !== "");
      if (!hasFilter) {
        await loadUpcoming();
        return;
      }

      setLoading(true);
      setError("");
      try {
        const data = await eventsApi.search(activeFilters);
        setEvents(data);
        setIsSearching(true);
      } catch (err) {
        setError(err.message || "Failed to search events.");
      } finally {
        setLoading(false);
      }
    },
    [loadUpcoming]
  );

  async function handleSearch() {
    await runSearch(filters);
  }

  async function handleCategorySelect(categoryValue) {
    const nextFilters = { ...filters, category: categoryValue };
    setFilters(nextFilters);
    await runSearch(nextFilters);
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
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? booking.event : ev)));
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
    <div>
      {/* Hero Banner */}
      <section className="border-b border-canvas-border/70 bg-hero-mesh-light dark:border-ink-800/80 dark:bg-hero-mesh-dark">
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 sm:py-14">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-accent-indigo/30 bg-accent-indigo/10 px-3.5 py-1 text-xs font-semibold text-brand-700 dark:text-brand-100">
              <Sparkles className="h-3.5 w-3.5 text-accent-pink" aria-hidden="true" />
              Live concerts, conferences, sports &amp; theatre
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-txt-light dark:text-txt-dark sm:text-5xl">
              Find your next{" "}
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                unforgettable experience
              </span>
            </h1>
            <p className="text-sm text-txt-mutedLight dark:text-txt-mutedDark sm:text-base">
              Browse upcoming live shows, filter by venue or budget, and lock in your seats
              instantly.
            </p>
          </div>

          <SearchFilterBar
            filters={filters}
            onChange={setFilters}
            onSearch={handleSearch}
            onReset={handleReset}
            onCategorySelect={handleCategorySelect}
            loading={loading}
          />
        </div>
      </section>

      {/* Main grid */}
      <section className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold tracking-tight text-txt-light dark:text-txt-dark sm:text-2xl">
            {isSearching ? "Matching Events" : "Upcoming Events"}
          </h2>
          {!loading && (
            <span className="text-xs font-semibold text-txt-mutedLight dark:text-txt-mutedDark">
              {events.length} event{events.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-tone-rose/30 bg-tone-rose/10 p-4 text-sm text-tone-rose"
          >
            <span>{error}</span>
            <Button size="sm" variant="danger" onClick={loadUpcoming}>
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <Card key={n} className="overflow-hidden p-5">
                <Skeleton className="h-28 w-full" />
                <Skeleton className="mt-4 h-6 w-3/4" />
                <Skeleton className="mt-2 h-4 w-1/2" />
                <Skeleton className="mt-6 h-10 w-full" />
              </Card>
            ))}
          </div>
        ) : events.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-gradient text-txt-dark shadow-glow">
              <CalendarX2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-txt-light dark:text-txt-dark">
              No events found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-txt-mutedLight dark:text-txt-mutedDark">
              {isSearching
                ? "No events matched those filters. Try clearing your filters to explore everything upcoming."
                : "No upcoming events are scheduled right now. Check back soon!"}
            </p>
            {isSearching && (
              <Button variant="secondary" onClick={handleReset} className="mt-5">
                Clear filters
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event, idx) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={handleOpenBooking}
                style={{ animationDelay: `${Math.min(idx, 8) * 55}ms` }}
              />
            ))}
          </div>
        )}
      </section>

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
