import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { eventsApi } from "../api/client";
import EventDetailModal from "../components/EventDetailModal";
import EventRow from "../components/EventRow";
import HeroCarousel from "../components/HeroCarousel";
import PosterCard from "../components/PosterCard";
import { Button, Card, Input, Modal, Skeleton } from "../components/ui";
import { useDiscovery } from "../context/DiscoveryContext";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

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
    setShowAllGrid,
    resetDiscovery,
  } = useDiscovery();

  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [drawerFilters, setDrawerFilters] = useState(EMPTY_DRAWER);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [authPromptEvent, setAuthPromptEvent] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const { addToast } = useToast();

  const pendingBookId = location.state?.bookEventId ?? searchParams.get("bookEventId");

  const hasDrawerFilters = Object.values(drawerFilters).some((v) => String(v).trim() !== "");
  const isFilterMode = Boolean(
    searchQuery.trim() || selectedCategory || showAllGrid || hasDrawerFilters
  );

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const hasQuery = Boolean(searchQuery.trim() || selectedCategory || hasDrawerFilters);
      const queryParams = {
        name: searchQuery.trim(),
        category: selectedCategory,
        ...drawerFilters,
      };
      const data = hasQuery
        ? isAuthenticated
          ? await eventsApi.search(queryParams)
          : await eventsApi.searchPublic(queryParams)
        : isAuthenticated
          ? await eventsApi.listUpcoming()
          : await eventsApi.listPublicUpcoming();
      setEvents(data);
    } catch (err) {
      setError(err.message || "Failed to load events.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, searchQuery, selectedCategory, hasDrawerFilters, drawerFilters]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    if (!isAuthenticated || loading || !pendingBookId || events.length === 0) return;
    const match = events.find((ev) => String(ev.id) === String(pendingBookId));
    if (match) {
      setBookingError("");
      setSelectedEvent(match);
    }
    navigate(location.pathname, { replace: true, state: {} });
  }, [isAuthenticated, loading, pendingBookId, events, location.pathname, navigate]);

  function handleClearAll() {
    setDrawerFilters(EMPTY_DRAWER);
    resetDiscovery();
  }

  function handleOpenDetail(event) {
    if (!isAuthenticated) {
      setAuthPromptEvent(event);
      return;
    }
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
        `Booked ${tickets} ticket${tickets > 1 ? "s" : ""} for ${booking.event.name}.`,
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
      : "Recommended Events";

  return (
    <div className="min-h-screen pb-14">
      {/* Loading or Hero Carousel */}
      {loading ? (
        <div className="mx-auto mt-6 max-w-site px-6 lg:px-8">
          <Skeleton className="h-[240px] w-full rounded-xl sm:h-[310px] md:h-[370px]" />
        </div>
      ) : (
        !error &&
        !isFilterMode &&
        events.length > 0 && <HeroCarousel events={events} onBook={handleOpenDetail} />
      )}

      <div className="mx-auto max-w-site space-y-10 px-6 pt-8 lg:px-8">
        {/* Toolbar with Filters trigger & Clear filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(true)}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters{hasDrawerFilters ? " (Active)" : ""}
            </Button>
            {isFilterMode && (
              <Button variant="ghost" size="sm" onClick={handleClearAll}>
                Clear filters
              </Button>
            )}
          </div>
          {!loading && (
            <span className="text-xs font-medium text-muted">
              {events.length} event{events.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {/* Error state */}
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent bg-accent/10 p-4 text-sm font-medium text-accent-hover"
          >
            <span>{error}</span>
            <Button size="sm" variant="primary" onClick={loadEvents}>
              Retry
            </Button>
          </div>
        )}

        {/* Loading poster skeletons */}
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-56" />
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="space-y-2.5">
                  <Skeleton className="aspect-[2/3] w-full rounded-lg" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          </div>
        ) : events.length === 0 ? (
          <Card className="p-12 text-center">
            <h2 className="text-xl font-bold text-primary">
              Nothing on for this search. Try another category.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Clear your filters or explore another category to browse upcoming events.
            </p>
            {isFilterMode && (
              <Button variant="primary" onClick={handleClearAll} className="mt-5">
                Clear filters
              </Button>
            )}
          </Card>
        ) : isFilterMode ? (
          <section className="space-y-6">
            <h1 className="text-[28px] font-bold leading-tight text-primary">{gridHeading}</h1>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5">
              {events.map((event) => (
                <PosterCard key={event.id} event={event} onSelect={handleOpenDetail} />
              ))}
            </div>
          </section>
        ) : (
          <div className="space-y-10">
            <EventRow
              title="Recommended Events"
              events={events.slice(0, 10)}
              onSelectEvent={handleOpenDetail}
              onSeeAll={() => setShowAllGrid(true)}
            />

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

      {/* Right Slide-Over Filters Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            key="filters-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex justify-end"
          >
            <div
              aria-hidden="true"
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              aria-label="Filter events"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.2 }}
              className="relative z-10 flex h-full w-full max-w-sm flex-col justify-between border-l border-gray-200 bg-white p-6 text-gray-900 shadow-2xl dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            >
              <div>
                <div className="flex items-center justify-between border-b border-default pb-4">
                  <h2 className="text-lg font-bold text-primary">Filters</h2>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close filters"
                    className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-muted hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
                    placeholder="Any venue"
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
                      label="Min (₹)"
                      type="number"
                      min="0"
                      step="0.01"
                      value={drawerFilters.min_price}
                      onChange={(e) => updateDrawerField("min_price", e.target.value)}
                      placeholder="0"
                    />
                    <Input
                      id="drawer-max-price"
                      label="Max (₹)"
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

              <div className="flex items-center justify-between gap-3 border-t border-default pt-4">
                <Button variant="secondary" onClick={handleClearAll}>
                  Clear filters
                </Button>
                <Button variant="primary" onClick={() => setDrawerOpen(false)}>
                  Show results
                </Button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={Boolean(authPromptEvent)}
        onClose={() => setAuthPromptEvent(null)}
        titleId="guest-booking-prompt-title"
        title="Sign in required"
        subtitle={authPromptEvent?.name}
        maxWidth="max-w-sm"
      >
        <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">
          Please sign in to book tickets.
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button
            variant="secondary"
            onClick={() => {
              const id = authPromptEvent.id;
              setAuthPromptEvent(null);
              navigate(`/register?bookEventId=${id}`, { state: { bookEventId: id } });
            }}
          >
            Register
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              const id = authPromptEvent.id;
              setAuthPromptEvent(null);
              navigate(`/login?bookEventId=${id}`, { state: { bookEventId: id } });
            }}
          >
            Sign in
          </Button>
        </div>
      </Modal>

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
