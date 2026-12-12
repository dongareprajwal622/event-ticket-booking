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
    `inline-flex items-center justify-between rounded-md border px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? "border-rose bg-rose/10 text-rose-hover"
        : "border-border bg-surface text-ink hover:bg-page"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-surface">
      {/* Row 1: 80px white header */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto flex h-20 max-w-site items-center justify-between gap-6 px-6">
          <div className="flex flex-1 items-center gap-6">
            <Link
              to="/"
              onClick={resetDiscovery}
              className="flex shrink-0 items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
            >
              <span
                className="inline-block h-3.5 w-3.5 rounded-sm bg-rose"
                aria-hidden="true"
              />
              <span className="text-xl font-bold tracking-tight text-ink">TicketPulse</span>
            </Link>

            {isAuthenticated && (
              <div className="hidden max-w-xl flex-1 md:block">
                <SearchBar
                  value={searchQuery}
                  onDebouncedChange={handleDebouncedSearch}
                  onSubmitSearch={() => {
                    if (location.pathname !== "/events") navigate("/events");
                  }}
                />
              </div>
            )}
          </div>

          {/* Right controls */}
          <div className="hidden shrink-0 items-center gap-4 md:flex">
            <span className="inline-flex items-center gap-1 text-sm font-medium text-ink">
              Pune
              <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
            </span>

            {isAuthenticated ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                  aria-label="Account menu"
                  className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-sm font-medium text-ink transition-colors hover:bg-page focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-rose text-xs font-bold text-white">
                    {getInitials(user?.name)}
                  </span>
                  <span className="max-w-[110px] truncate">{user?.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </button>

                {dropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 rounded-lg border border-border bg-surface p-4 text-ink shadow-lg"
                  >
                    <div className="border-b border-border pb-3">
                      <p className="truncate text-sm font-bold text-ink">{user?.name}</p>
                      <p className="truncate text-xs text-muted">{user?.email}</p>
                      <div className="mt-2">
                        <Badge tone={isAdmin ? "rose" : "ink"}>{user?.role}</Badge>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="mt-3 w-full rounded-md border border-border px-3 py-1.5 text-left text-xs font-semibold text-rose-hover transition-colors hover:bg-rose hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-md bg-rose px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
              >
                Sign in
              </Link>
            )}
          </div>

          {/* Mobile Hamburger */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-rose"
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
        {isAuthenticated && (
          <div className="border-t border-border px-6 py-3 md:hidden">
            <SearchBar
              value={searchQuery}
              onDebouncedChange={handleDebouncedSearch}
              onSubmitSearch={() => {
                if (location.pathname !== "/events") navigate("/events");
              }}
            />
          </div>
        )}
      </div>

      {/* Row 2: #F0F0F0 50px CategoryStrip */}
      {isAuthenticated && (
        <CategoryStrip
          selectedCategory={selectedCategory}
          showAllGrid={showAllGrid}
          onSelectCategory={handleCategorySelect}
          isAdmin={isAdmin}
        />
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-border bg-surface px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <div className="mb-1 flex items-center gap-1 text-xs font-medium text-muted">
              <span>City: Pune</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </div>

            {isAuthenticated ? (
              <>
                <div className="mb-2 flex items-center gap-3 rounded-md border border-border bg-page p-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose text-xs font-bold text-white">
                    {getInitials(user?.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{user?.name}</p>
                    <Badge tone={isAdmin ? "rose" : "ink"} className="mt-1">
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
    </header>
  );
}

