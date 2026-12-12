import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useDiscovery } from "../context/DiscoveryContext";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useMotionPrefs } from "../motion";
import CategoryNav from "./CategoryNav";
import SearchBar from "./SearchBar";
import { Badge, Button } from "./ui";

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { prefersReduced } = useMotionPrefs();
  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    showAllGrid,
    setShowAllGrid,
    resetDiscovery,
  } = useDiscovery();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);
    if (prefersReduced || mobileOpen || dropdownOpen) {
      setHidden(false);
      return;
    }
    if (latest > 96 && latest - prev > 6) {
      setHidden(true);
    } else if (prev - latest > 4 || latest < 60) {
      setHidden(false);
    }
  });

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleLogout() {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
    navigate("/login");
  }

  function handleDebouncedSearch(query) {
    setSearchQuery(query);
    if (query.trim() && location.pathname !== "/events" && isAuthenticated) {
      navigate("/events");
    }
  }

  function handleCategorySelect(category) {
    setShowAllGrid(false);
    setSelectedCategory(category);
  }

  const mobileLinkClass = ({ isActive }) =>
    `inline-flex items-center justify-between rounded border px-3.5 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
      isActive
        ? "border-ink bg-ink text-bone dark:border-bone dark:bg-bone dark:text-ink"
        : "border-ink/20 text-ink hover:border-ink dark:border-bone/20 dark:text-bone dark:hover:border-bone"
    }`;

  return (
    <motion.header
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ duration: prefersReduced ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 border-b border-ink/20 bg-bone will-change-transform dark:border-bone/20 dark:bg-ink"
    >
      {/* Row 1 */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          onClick={resetDiscovery}
          className="flex shrink-0 items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
        >
          <motion.span
            animate={{ scale: scrolled && !prefersReduced ? 0.92 : 1 }}
            transition={{ type: "spring", stiffness: 140, damping: 24 }}
            className="inline-flex items-baseline gap-1 font-display text-2xl uppercase tracking-tight text-ink will-change-transform dark:text-bone sm:text-3xl"
          >
            <span>TicketPulse</span>
            <span className="inline-block h-2 w-2 bg-signal" aria-hidden="true" />
          </motion.span>
        </Link>

        {/* Wide minimal line SearchBar */}
        {isAuthenticated && (
          <div className="hidden max-w-md flex-1 md:block">
            <SearchBar
              value={searchQuery}
              onDebouncedChange={handleDebouncedSearch}
              onSubmitSearch={() => {
                if (location.pathname !== "/events") navigate("/events");
              }}
            />
          </div>
        )}

        {/* Right controls */}
        <div className="hidden items-center gap-3 md:flex">
          <span className="font-mono text-xs uppercase tracking-widest text-muted">
            Pune, IN
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded border border-ink/25 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink transition-colors hover:border-signal hover:text-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-signal dark:border-bone/25 dark:text-bone dark:hover:border-signal dark:hover:text-signal"
          >
            {isDark ? "Bone" : "Ink"}
          </button>

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                aria-label="Account menu"
                className="inline-flex items-center gap-2 rounded border border-ink/30 bg-bone px-2 py-1 font-mono text-xs font-bold text-ink transition-colors hover:border-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-signal dark:border-bone/30 dark:bg-ink dark:text-bone"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-ink text-[11px] text-bone dark:bg-bone dark:text-ink">
                  {getInitials(user?.name)}
                </span>
                <span className="max-w-[96px] truncate font-sans font-medium">{user?.name}</span>
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded border border-ink bg-bone p-3.5 text-ink dark:border-bone dark:bg-ink dark:text-bone"
                >
                  <div className="border-b border-ink/15 pb-3 dark:border-bone/15">
                    <p className="truncate font-display text-lg uppercase">{user?.name}</p>
                    <p className="truncate font-mono text-xs text-muted">{user?.email}</p>
                    <div className="mt-2">
                      <Badge tone={isAdmin ? "signal" : "ink"}>{user?.role}</Badge>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="mt-2.5 w-full rounded border border-signal px-3 py-1.5 text-left font-mono text-xs font-medium uppercase tracking-wider text-signal transition-colors hover:bg-signal hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className="px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-signal dark:text-bone"
              >
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="rounded border border-ink bg-ink px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-bone transition-colors hover:border-signal hover:bg-signal hover:text-ink dark:border-bone dark:bg-bone dark:text-ink"
              >
                Register
              </NavLink>
            </div>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded border border-ink/25 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-ink dark:border-bone/25 dark:text-bone"
          >
            {isDark ? "Bone" : "Ink"}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-ink/25 text-ink dark:border-bone/25 dark:text-bone"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile SearchBar */}
      {isAuthenticated && (
        <div className="border-t border-ink/15 px-4 py-2.5 dark:border-bone/15 md:hidden">
          <SearchBar
            value={searchQuery}
            onDebouncedChange={handleDebouncedSearch}
            onSubmitSearch={() => {
              if (location.pathname !== "/events") navigate("/events");
            }}
          />
        </div>
      )}

      {/* Row 2: Category strip + My Bookings / Admin */}
      {isAuthenticated && (
        <CategoryNav
          selectedCategory={selectedCategory}
          showAllGrid={showAllGrid}
          onSelectCategory={handleCategorySelect}
          isAdmin={isAdmin}
        />
      )}

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="border-t border-ink/20 bg-bone px-4 py-4 dark:border-bone/20 dark:bg-ink md:hidden">
          <div className="flex flex-col gap-2">
            <span className="mb-1 font-mono text-[11px] uppercase tracking-widest text-muted">
              Pune, IN
            </span>
            {isAuthenticated ? (
              <>
                <div className="mb-2 flex items-center gap-3 rounded border border-ink/20 p-3 dark:border-bone/20">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-ink font-mono text-xs font-bold text-bone dark:bg-bone dark:text-ink">
                    {getInitials(user?.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base uppercase text-ink dark:text-bone">
                      {user?.name}
                    </p>
                    <Badge tone={isAdmin ? "signal" : "ink"} className="mt-1">
                      {user?.role}
                    </Badge>
                  </div>
                </div>
                <NavLink to="/events" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                  Events
                </NavLink>
                <NavLink
                  to="/bookings"
                  onClick={() => setMobileOpen(false)}
                  className={mobileLinkClass}
                >
                  My Bookings
                </NavLink>
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className={mobileLinkClass}
                  >
                    Admin
                  </NavLink>
                )}
                <Button variant="danger" onClick={handleLogout} className="mt-2 w-full">
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                  Sign in
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className={mobileLinkClass}
                >
                  Register
                </NavLink>
              </>
            )}
          </div>
        </div>
      )}
    </motion.header>
  );
}
