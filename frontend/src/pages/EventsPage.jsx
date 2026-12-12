import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { eventsApi } from "../api/client";
import AthleticHero from "../components/AthleticHero";
import EventDetailModal from "../components/EventDetailModal";
import EventRow from "../components/EventRow";
import FindYourNight from "../components/FindYourNight";
import Footer from "../components/Footer";
import HowBookingWorks from "../components/HowBookingWorks";
import NextEventCountdown from "../components/NextEventCountdown";
import PosterCard from "../components/PosterCard";
import WeekTimetable from "../components/WeekTimetable";
import { Button, Card, Input, Skeleton } from "../components/ui";
import { useDiscovery } from "../context/DiscoveryContext";
import { useToast } from "../hooks/useToast";
import { Reveal, useMotionPrefs } from "../motion";

const EMPTY_DRAWER = {
  venue: "",
  date_from: "",
  date_to: "",
  min_price: "",
  max_price: "",
};

const CATEGORY_SECTIONS = [
  { key: "concert", label: "Concerts" },
  { key: "sports", label: "Sports" },
  { key: "conference", label: "Conferences" },
  { key: "theatre", label: "Theatre" },
];

export default function EventsPage() {
  const {
    searchQuery,
    selectedCategory,
    setSelectedCategory,
    showAllGrid,
    resetDiscovery,
  } = useDiscovery();

  const { prefersReduced } = useMotionPrefs();
  const [drawerFilters, setDrawerFilters] = useState(EMPTY_DRAWER);
  const [drawerOpen, setDrawerOpen] = useState(false);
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
        `Locked in ${tickets} ticket${tickets > 1 ? "s" : ""} for ${booking.event.name}.`,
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

  const gridHeading = selectedCategory
    ? CATEGORY_SECTIONS.find((c) => c.key === selectedCategory)?.label || "Events"
    : searchQuery.trim()
      ? `Results for "${searchQuery.trim()}"`
      : "Everything on the calendar";

  return (
    <div className="min-h-screen">
      {/* Default Landing Sequence: Hero+Marquee -> Week -> Find Your Night -> Countdown -> How Booking Works -> Category Rows */}
      {!loading && !error && !isFilterMode && events.length > 0 && (
        <>
          <AthleticHero
            events={events}
            onBook={handleOpenDetail}
            onOpenFilters={() => setDrawerOpen(true)}
          />
          <WeekTimetable events={events} onBook={handleOpenDetail} />
          <FindYourNight events={events} onBook={handleOpenDetail} />
          <NextEventCountdown events={events} onBook={handleOpenDetail} />
          <HowBookingWorks />
        </>
      )}

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        {/* Toolbar for Filter mode / quick drawer trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 pb-4 dark:border-bone/15">
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(true)}>
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filters{hasDrawerFilters ? " • Active" : ""}
            </Button>
            {isFilterMode && (
              <Button variant="ghost" size="sm" onClick={handleClearAll}>
                Clear filters
              </Button>
            )}
          </div>
          {!loading && (
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              {events.length} listing{events.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {/* Error state */}
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded border border-signal bg-signal/10 p-4 text-sm text-signal"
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
          <Card className="p-12 text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-signal">
              0 matches
            </span>
            <h2 className="mt-2 font-display text-4xl uppercase text-ink dark:text-bone">
              Nothing here yet. Try another night.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              {isFilterMode
                ? "Clear the active filters to see every upcoming event in Pune."
                : "New dates drop soon. Check back shortly."}
            </p>
            {isFilterMode && (
              <Button variant="signal" onClick={handleClearAll} className="mt-6">
                Clear filters
              </Button>
            )}
          </Card>
        ) : isFilterMode ? (
          <section className="space-y-6">
            <Reveal
              text={gridHeading}
              as="h1"
              className="font-display text-4xl uppercase tracking-tight sm:text-5xl"
            />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {events.map((event) => (
                <PosterCard key={event.id} event={event} onSelect={handleOpenDetail} />
              ))}
            </div>
          </section>
        ) : (
          <div className="space-y-10">
            {CATEGORY_SECTIONS.map(({ key, label }) => {
              const items = events.filter((e) => e.category === key);
              if (items.length === 0) return null;

              return (
                <EventRow
                  key={key}
                  title={label}
                  events={items}
                  onSelectEvent={handleOpenDetail}
                  onSeeAll={() => setSelectedCategory(key)}
                />
              );
            })}
          </div>
        )}
      </div>

      <Footer />

      {/* Right Slide-Over Filters Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            key="filters-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.1 : 0.2 }}
            className="fixed inset-0 z-50 flex justify-end bg-ink/85"
          >
            <motion.aside
              aria-label="Filter events"
              initial={prefersReduced ? { opacity: 0 } : { x: "100%" }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
              transition={{ type: "spring", stiffness: 140, damping: 24 }}
              className="flex h-full w-full max-w-sm flex-col justify-between border-l-2 border-ink bg-bone p-6 text-ink will-change-transform dark:border-bone dark:bg-ink dark:text-bone"
            >
              <div>
                <div className="flex items-center justify-between border-b border-ink/20 pb-4 dark:border-bone/20">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-signal">
                      Refine calendar
                    </span>
                    <h2 className="font-display text-3xl uppercase">Filters</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close filters"
                    className="rounded border border-ink/20 p-1.5 text-muted transition-colors hover:border-signal hover:text-signal dark:border-bone/20"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 space-y-4">
                  <Input
                    id="drawer-venue"
                    label="Venue"
                    type="text"
                    value={drawerFilters.venue}
                    onChange={(e) => updateDrawerField("venue", e.target.value)}
                    placeholder="Any room or arena"
                  />
                  <Input
                    id="drawer-date-from"
                    label="From date"
                    type="date"
                    value={drawerFilters.date_from}
                    onChange={(e) => updateDrawerField("date_from", e.target.value)}
                  />
                  <Input
                    id="drawer-date-to"
                    label="To date"
                    type="date"
                    value={drawerFilters.date_to}
                    onChange={(e) => updateDrawerField("date_to", e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      id="drawer-min-price"
                      label="Min ($)"
                      type="number"
                      min="0"
                      step="0.01"
                      value={drawerFilters.min_price}
                      onChange={(e) => updateDrawerField("min_price", e.target.value)}
                      placeholder="0"
                    />
                    <Input
                      id="drawer-max-price"
                      label="Max ($)"
                      type="number"
                      min="0"
                      step="0.01"
                      value={drawerFilters.max_price}
                      onChange={(e) => updateDrawerField("max_price", e.target.value)}
                      placeholder="500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-ink/20 pt-4 dark:border-bone/20">
                <Button variant="secondary" onClick={handleClearAll}>
                  Clear filters
                </Button>
                <Button variant="signal" onClick={() => setDrawerOpen(false)}>
                  Show results
                </Button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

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
