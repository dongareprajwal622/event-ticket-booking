import { useCallback, useEffect, useState } from "react";
import { Calendar, CalendarX2, ChevronDown, ChevronUp, MapPin, RotateCcw, SlidersHorizontal } from "lucide-react";
import { eventsApi } from "../api/client";
import EventDetailModal from "../components/EventDetailModal";
import EventRow from "../components/EventRow";
import HeroCarousel from "../components/HeroCarousel";
import PosterCard from "../components/PosterCard";
import { Button, Card, Input, Skeleton } from "../components/ui";
import { useDiscovery } from "../context/DiscoveryContext";
import { useToast } from "../hooks/useToast";

const EMPTY_DRAWER = {
  venue: "",
  date_from: "",
  date_to: "",
  min_price: "",
  max_price: "",
};

const CATEGORY_LABELS = {
  concert: "Concerts",
  conference: "Conferences",
  sports: "Sports",
  theatre: "Theatre",
};

export default function EventsPage() {
  const {
    searchQuery,
    selectedCategory,
    setSelectedCategory,
    showAllGrid,
    setShowAllGrid,
    resetDiscovery,
  } = useDiscovery();

  const [drawerFilters, setDrawerFilters] = useState(EMPTY_DRAWER);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const { addToast } = useToast();

  const hasDrawerFilters = Object.values(drawerFilters).some((v) => String(v).trim() !== "");
  const isFilterMode = Boolean(
    searchQuery.trim() || selectedCategory || showAllGrid || hasDrawerFilters
  );

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const hasQuery = Boolean(searchQuery.trim() || selectedCategory || hasDrawerFilters);
      const data = hasQuery
        ? await eventsApi.search({
            name: searchQuery.trim(),
            category: selectedCategory,
            ...drawerFilters,
          })
        : await eventsApi.listUpcoming();
      setEvents(data);
    } catch (err) {
      setError(err.message || "Failed to load events.");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, hasDrawerFilters, drawerFilters]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function handleClearAll() {
    setDrawerFilters(EMPTY_DRAWER);
    resetDiscovery();
  }

  function handleOpenDetail(event) {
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

  function updateDrawerField(field, value) {
    setDrawerFilters((prev) => ({ ...prev, [field]: value }));
  }

  const concerts = events.filter((e) => e.category === "concert");
  const sports = events.filter((e) => e.category === "sports");
  const conferences = events.filter((e) => e.category === "conference");
  const theatre = events.filter((e) => e.category === "theatre");

  const gridHeading = selectedCategory
    ? CATEGORY_LABELS[selectedCategory] || "Events"
    : searchQuery.trim()
      ? `Results for "${searchQuery.trim()}"`
      : "All Upcoming Events";

  return (
    <div className="pb-14">
      {/* Hero Carousel in discovery mode */}
      {!loading && !error && !isFilterMode && events.length > 0 && (
        <HeroCarousel events={events} onBook={handleOpenDetail} />
      )}

      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 sm:px-6">
        {/* Collapsible Filters toolbar */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setFiltersOpen((o) => !o)}
                aria-expanded={filtersOpen}
              >
                <SlidersHorizontal className="h-4 w-4 text-accent-indigo" aria-hidden="true" />
                Filters
                {filtersOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>

              {isFilterMode && (
                <Button variant="ghost" size="sm" onClick={handleClearAll}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear filters
                </Button>
              )}
            </div>

            {isFilterMode && !loading && (
              <span className="text-xs font-semibold text-txt-mutedLight dark:text-txt-mutedDark">
                {events.length} event{events.length === 1 ? "" : "s"} found
              </span>
            )}
          </div>

          {filtersOpen && (
            <Card className="animate-fade-in-up p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <Input
                  id="drawer-venue"
                  label="Venue"
                  icon={MapPin}
                  type="text"
                  value={drawerFilters.venue}
                  onChange={(e) => updateDrawerField("venue", e.target.value)}
                  placeholder="Any venue"
                />
                <Input
                  id="drawer-date-from"
                  label="From date"
                  icon={Calendar}
                  type="date"
                  value={drawerFilters.date_from}
                  onChange={(e) => updateDrawerField("date_from", e.target.value)}
                />
                <Input
                  id="drawer-date-to"
                  label="To date"
                  icon={Calendar}
                  type="date"
                  value={drawerFilters.date_to}
                  onChange={(e) => updateDrawerField("date_to", e.target.value)}
                />
                <Input
                  id="drawer-min-price"
                  label="Min price ($)"
                  type="number"
                  min="0"
                  step="0.01"
                  value={drawerFilters.min_price}
                  onChange={(e) => updateDrawerField("min_price", e.target.value)}
                  placeholder="0"
                />
                <Input
                  id="drawer-max-price"
                  label="Max price ($)"
                  type="number"
                  min="0"
                  step="0.01"
                  value={drawerFilters.max_price}
                  onChange={(e) => updateDrawerField("max_price", e.target.value)}
                  placeholder="500"
                />
              </div>
            </Card>
          )}
        </div>

        {/* Error state */}
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-tone-rose/30 bg-tone-rose/10 p-4 text-sm text-tone-rose"
          >
            <span>{error}</span>
            <Button size="sm" variant="danger" onClick={loadEvents}>
              Retry
            </Button>
          </div>
        )}

        {/* Loading skeleton posters */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Skeleton key={n} className="aspect-[2/3] w-full" />
            ))}
          </div>
        ) : events.length === 0 ? (
          /* Friendly empty state */
          <Card className="flex flex-col items-center justify-center p-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-gradient text-txt-dark shadow-glow">
              <CalendarX2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-txt-light dark:text-txt-dark">
              No events found
            </h2>
            <p className="mt-1 max-w-sm text-sm text-txt-mutedLight dark:text-txt-mutedDark">
              {isFilterMode
                ? "Try adjusting your search or clearing the active filters."
                : "No upcoming events are scheduled right now. Check back soon!"}
            </p>
            {isFilterMode && (
              <Button variant="secondary" onClick={handleClearAll} className="mt-5">
                Clear filters
              </Button>
            )}
          </Card>
        ) : isFilterMode ? (
          /* Filtered results responsive poster grid */
          <section className="space-y-4">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-txt-light dark:text-txt-dark">
              {gridHeading}
            </h1>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {events.map((event, idx) => (
                <PosterCard
                  key={event.id}
                  event={event}
                  onSelect={handleOpenDetail}
                  style={{ animationDelay: `${Math.min(idx, 9) * 45}ms` }}
                />
              ))}
            </div>
          </section>
        ) : (
          /* Horizontal poster-first discovery rows */
          <div className="space-y-10">
            <EventRow
              title="Recommended Events"
              events={events}
              onSelectEvent={handleOpenDetail}
              onSeeAll={() => setShowAllGrid(true)}
            />
            <EventRow
              title="Concerts"
              events={concerts}
              onSelectEvent={handleOpenDetail}
              onSeeAll={() => setSelectedCategory("concert")}
            />
            <EventRow
              title="Sports"
              events={sports}
              onSelectEvent={handleOpenDetail}
              onSeeAll={() => setSelectedCategory("sports")}
            />
            <EventRow
              title="Conferences"
              events={conferences}
              onSelectEvent={handleOpenDetail}
              onSeeAll={() => setSelectedCategory("conference")}
            />
            <EventRow
              title="Theatre"
              events={theatre}
              onSelectEvent={handleOpenDetail}
              onSeeAll={() => setSelectedCategory("theatre")}
            />
          </div>
        )}
      </div>

      <EventDetailModal
        event={selectedEvent}
        loading={bookingLoading}
        error={bookingError}
        onClose={() => setSelectedEvent(null)}
        onConfirm={handleConfirmBooking}
      />
    </div>
  );
}
