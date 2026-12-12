import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { useDiscovery } from "../context/DiscoveryContext";
import { useAuth } from "../hooks/useAuth";
import CategoryStrip from "./CategoryStrip";
import SearchBar from "./SearchBar";
import { Badge, Button } from "./ui";

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Header() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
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
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handleLogout() {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
    navigate("/");
  }

  function handleDebouncedSearch(query) {
    setSearchQuery(query);
    if (query.trim() && location.pathname !== "/" && location.pathname !== "/events") {
      navigate("/");
    }
  }

  function handleCategorySelect(category) {
    setShowAllGrid(false);
    setSelectedCategory(category);
  }

  const mobileLinkClass = ({ isActive }) =>
    `inline-flex items-center justify-between rounded-md border px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? "border-accent bg-accent text-white"
        : "border-default bg-surface text-primary hover:bg-surface-muted"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-surface">
      {/* Row 1: 80px header */}
      <div className="relative z-50 border-b border-default bg-surface">
        <div className="mx-auto flex h-20 max-w-site items-center justify-between gap-6 px-6 lg:px-8">
          <div className="flex flex-1 items-center gap-6">
            <Link
              to="/"
              onClick={resetDiscovery}
              className="flex shrink-0 items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="shrink-0 text-accent"
              >
                <path
                  d="M5 4h18a2 2 0 0 1 2 2v5a3 3 0 0 0 0 6v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5a3 3 0 0 0 0-6V6a2 2 0 0 1 2-2Z"
                  fill="currentColor"
                />
                <path d="M9.5 9.5h9v2.2h-3.3V19h-2.4v-7.3H9.5V9.5Z" fill="#FFFFFF" />
              </svg>
              <span className="text-xl font-bold tracking-tight text-primary">TicketPulse</span>
            </Link>

            <div className="hidden max-w-xl flex-1 md:block">
              <SearchBar
                value={searchQuery}
                onDebouncedChange={handleDebouncedSearch}
                onSubmitSearch={() => {
                  if (location.pathname !== "/" && location.pathname !== "/events") navigate("/");
                }}
              />
            </div>
          </div>

          {/* Right controls */}
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            {isAuthenticated ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  aria-label="Account menu"
                  className="inline-flex items-center gap-2.5 rounded-full border border-default bg-surface py-1 pl-1 pr-3 text-sm font-medium text-primary transition-colors hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                    {getInitials(user?.name)}
                  </span>
                  <span className="max-w-[110px] truncate">{user?.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </button>

                {dropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 z-50 mt-2 min-w-[260px] rounded-xl border border-default bg-surface p-4 text-primary shadow-lg"
                  >
                    <div>
                      <p className="truncate text-sm font-bold text-primary">{user?.name}</p>
                      <p className="truncate text-xs text-muted">{user?.email}</p>
                      <div className="mt-2.5">
                        <Badge tone={isAdmin ? "accent" : "ink"} className="uppercase">
                          {user?.role || "user"}
                        </Badge>
                      </div>
                    </div>

                    <div className="my-3 border-t border-default" />

                    <div className="space-y-2">
                      <Link
                        to="/my-bookings"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="block w-full rounded-md px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        My Bookings
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full rounded-md border border-default bg-surface px-3 py-2 text-left text-xs font-semibold text-primary transition-colors hover:border-accent hover:bg-accent hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-md border border-default bg-surface px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default bg-surface text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="border-t border-default px-6 py-3 md:hidden lg:px-8">
          <SearchBar
            value={searchQuery}
            onDebouncedChange={handleDebouncedSearch}
            onSubmitSearch={() => {
              if (location.pathname !== "/" && location.pathname !== "/events") navigate("/");
            }}
          />
        </div>
      </div>

      {/* Row 2: 50px CategoryStrip (always visible; My Bookings/Admin only when logged in) */}
      <CategoryStrip
        selectedCategory={selectedCategory}
        showAllGrid={showAllGrid}
        onSelectCategory={handleCategorySelect}
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
      />

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="relative z-50 border-b border-default bg-surface px-6 py-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <div className="mb-2 flex items-center gap-3 rounded-lg border border-default bg-surface-muted p-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                    {getInitials(user?.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-primary">{user?.name}</p>
                    <p className="truncate text-xs text-muted">{user?.email}</p>
                    <Badge tone={isAdmin ? "accent" : "ink"} className="mt-1.5 uppercase">
                      {user?.role || "user"}
                    </Badge>
                  </div>
                </div>
                <NavLink to="/" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                  Events
                </NavLink>
                <NavLink
                  to="/my-bookings"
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
                <NavLink to="/" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                  Events
                </NavLink>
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
    </header>
  );
}
