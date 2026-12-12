import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { eventsApi } from "../api/client";
import EventDetailModal from "../components/EventDetailModal";
import PosterCard from "../components/PosterCard";
import { Button, Card, Input, Skeleton } from "../components/ui";
import { useDiscovery } from "../context/DiscoveryContext";
import { useToast } from "../hooks/useToast";
import { HorizontalScrollSection, Reveal, ScrollPinned, useMotionPrefs } from "../motion";

const EMPTY_DRAWER = {
  venue: "",
  date_from: "",
  date_to: "",
  min_price: "",
  max_price: "",
};

const CATEGORY_SECTIONS = [
  { key: "concert", label: "Concerts", note: "Loud rooms, late encores." },
  { key: "sports", label: "Sports", note: "Floodlights and matchday noise." },
  { key: "conference", label: "Conferences", note: "Talks worth taking notes for." },
  { key: "theatre", label: "Theatre", note: "Curtains up across town." },
];

export default function EventsPage() {
  const {
    searchQuery,
    selectedCategory,
    setSelectedCategory,
    showAllGrid,
    setShowAllGrid,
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

  const featuredEvent = events[0];
  const gridHeading = selectedCategory
    ? CATEGORY_SECTIONS.find((c) => c.key === selectedCategory)?.label || "Events"
    : searchQuery.trim()
      ? `Results for "${searchQuery.trim()}"`
      : "Everything on the calendar";

  return (
    <div className="pb-16">
      {/* Compact Editorial Hero (fits cleanly above the fold) */}
      {!loading && !error && !isFilterMode && featuredEvent && (
        <section className="border-b border-ink/10 dark:border-paper/10">
          <ScrollPinned>
            {() => (
              <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-6">
                  <span className="inline-block font-mono text-xs font-semibold uppercase tracking-[0.2em] text-vermilion">
                    Pune Live Calendar
                  </span>
                  <h1 className="font-display text-4xl font-bold leading-[1.02] tracking-tight text-ink dark:text-paper sm:text-5xl lg:text-6xl">
                    What&apos;s on{" "}
                    <span className="italic text-vermilion">in Pune</span>
                  </h1>
                  <p className="max-w-lg text-base text-muted">
                    Late-night gigs, stadium fixtures, sharp keynotes, and curtain calls across the
                    city. Pick a poster and lock your seats.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button onClick={() => handleOpenDetail(featuredEvent)} size="lg">
                      Book featured show →
                    </Button>
                    <Button variant="secondary" size="lg" onClick={() => setDrawerOpen(true)}>
                      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                      Filters
                    </Button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <PosterCard event={featuredEvent} onSelect={handleOpenDetail} featured />
                </div>
              </div>
            )}
          </ScrollPinned>
        </section>
      )}

      {/* Horizontal "This month in Pune" strip */}
      {!loading && !error && !isFilterMode && events.length > 0 && (
        <HorizontalScrollSection
          header={
            <div className="flex items-end justify-between gap-4 border-b border-ink/10 pb-3 dark:border-paper/10">
              <div>
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-vermilion">
                  Soonest doors
                </span>
                <Reveal
                  text="This month in Pune"
                  as="h2"
                  className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowAllGrid(true)}
                className="font-mono text-xs font-bold uppercase tracking-wider text-vermilion underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
              >
                See all →
              </button>
            </div>
          }
        >
          {events.slice(0, 8).map((ev) => (
            <PosterCard key={ev.id} event={ev} onSelect={handleOpenDetail} />
          ))}
        </HorizontalScrollSection>
      )}

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-6 sm:px-6">
        {/* Toolbar for Filter mode / quick drawer trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4 dark:border-paper/10">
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
            className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-vermilion/40 bg-vermilion/10 p-4 text-sm text-vermilion"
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
              <Skeleton key={n} className="aspect-[2/3] w-full rounded-xl" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <Card className="p-12 text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-vermilion">
              0 matches
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold italic text-ink dark:text-paper">
              Nothing here yet. Try another night.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              {isFilterMode
                ? "Clear the active filters to browse every upcoming show in Pune."
                : "New dates drop soon. Check back in a bit."}
            </p>
            {isFilterMode && (
              <Button variant="primary" onClick={handleClearAll} className="mt-6">
                Clear filters
              </Button>
            )}
          </Card>
        ) : isFilterMode ? (
          <section className="space-y-6">
            <Reveal
              text={gridHeading}
              as="h1"
              className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
            />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {events.map((event) => (
                <PosterCard key={event.id} event={event} onSelect={handleOpenDetail} />
              ))}
            </div>
          </section>
        ) : (
          <div className="space-y-12">
            {CATEGORY_SECTIONS.map(({ key, label, note }) => {
              const items = events.filter((e) => e.category === key);
              if (items.length === 0) return null;

              return (
                <section key={key} className="space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-3 dark:border-paper/10">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
                        {note}
                      </span>
                      <Reveal
                        text={label}
                        as="h2"
                        className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(key)}
                      className="font-mono text-xs font-bold uppercase tracking-wider text-vermilion underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
                    >
                      See all →
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                    {items.map((item) => (
                      <PosterCard key={item.id} event={item} onSelect={handleOpenDetail} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Slide-Over Filters Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            key="filters-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.1 : 0.2 }}
            className="fixed inset-0 z-50 flex justify-end bg-ink/70 backdrop-blur-sm"
          >
            <motion.aside
              aria-label="Filter events"
              initial={prefersReduced ? { opacity: 0 } : { x: "100%" }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
              transition={{ type: "spring", stiffness: 170, damping: 26 }}
              className="flex h-full w-full max-w-sm flex-col justify-between border-l border-ink/15 bg-surface p-6 text-ink shadow-lift will-change-transform dark:border-paper/15 dark:bg-ink-surface dark:text-paper"
            >
              <div>
                <div className="flex items-center justify-between border-b border-ink/10 pb-4 dark:border-paper/10">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-vermilion">
                      Refine calendar
                    </span>
                    <h2 className="font-display text-2xl font-bold">Filters</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close filters"
                    className="rounded-md p-1.5 text-muted transition hover:bg-ink/5 hover:text-ink dark:hover:bg-paper/10 dark:hover:text-paper"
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

              <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-4 dark:border-paper/10">
                <Button variant="secondary" onClick={handleClearAll}>
                  Clear filters
                </Button>
                <Button onClick={() => setDrawerOpen(false)}>Show results</Button>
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
