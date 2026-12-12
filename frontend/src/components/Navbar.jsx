import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Ticket,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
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
  const navigate = useNavigate();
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

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-pill px-4 py-2 text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo ${
      isActive
        ? "bg-brand-gradient text-txt-dark shadow-glow"
        : "text-txt-mutedLight hover:bg-canvas-border/40 hover:text-txt-light dark:text-txt-mutedDark dark:hover:bg-ink-800 dark:hover:text-txt-dark"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-canvas-border/80 bg-canvas-card/80 backdrop-blur-xl dark:border-ink-800/80 dark:bg-ink-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-brand-gradient text-txt-dark shadow-glow">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-txt-light dark:text-txt-dark">
            Ticket<span className="bg-brand-gradient bg-clip-text text-transparent">Pulse</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <>
              <NavLink to="/events" className={navLinkClass}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin
                </NavLink>
              )}
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-pill bg-brand-gradient px-4 py-2 text-sm font-semibold text-txt-dark shadow-glow transition hover:bg-brand-gradient-hover"
              >
                Register
              </NavLink>
            </>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-pill border border-canvas-border bg-canvas-light text-txt-light transition hover:border-accent-indigo/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:border-ink-700 dark:bg-ink-900 dark:text-txt-dark"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-tone-amber" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-accent-indigo" aria-hidden="true" />
            )}
          </button>

          {isAuthenticated && (
            <div className="relative ml-1" ref={menuRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                aria-label="Account menu"
                className="inline-flex items-center gap-2 rounded-pill border border-canvas-border bg-canvas-light/80 py-1 pl-1 pr-2.5 transition hover:border-accent-indigo/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo dark:border-ink-700 dark:bg-ink-900"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-pill bg-brand-gradient text-xs font-bold text-txt-dark">
                  {getInitials(user?.name)}
                </span>
                <ChevronDown
                  className="h-3.5 w-3.5 text-txt-mutedLight dark:text-txt-mutedDark"
                  aria-hidden="true"
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 animate-fade-in-up rounded-2xl border border-canvas-border bg-canvas-card p-3 shadow-glass dark:border-ink-700 dark:bg-ink-900 dark:shadow-glass-dark"
                >
                  <div className="border-b border-canvas-border pb-3 dark:border-ink-800">
                    <p className="truncate font-display text-sm font-bold text-txt-light dark:text-txt-dark">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-txt-mutedLight dark:text-txt-mutedDark">
                      {user?.email}
                    </p>
                    <div className="mt-2">
                      <Badge tone={isAdmin ? "pink" : "indigo"} className="capitalize">
                        {user?.role}
                      </Badge>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-tone-rose transition hover:bg-tone-rose/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-tone-rose"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-canvas-border bg-canvas-light text-txt-light dark:border-ink-700 dark:bg-ink-900 dark:text-txt-dark"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-tone-amber" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-accent-indigo" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-canvas-border bg-canvas-light text-txt-light dark:border-ink-700 dark:bg-ink-900 dark:text-txt-dark"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="border-t border-canvas-border bg-canvas-card px-4 py-4 dark:border-ink-800 dark:bg-ink-950 md:hidden">
          <div className="flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <div className="mb-2 flex items-center gap-3 rounded-2xl border border-canvas-border bg-canvas-light p-3 dark:border-ink-800 dark:bg-ink-900">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-pill bg-brand-gradient text-xs font-bold text-txt-dark">
                    {getInitials(user?.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-txt-light dark:text-txt-dark">
                      {user?.name}
                    </p>
                    <Badge tone={isAdmin ? "pink" : "indigo"} className="mt-1 capitalize">
                      {user?.role}
                    </Badge>
                  </div>
                </div>
                <NavLink
                  to="/events"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Events
                </NavLink>
                <NavLink
                  to="/bookings"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  My Bookings
                </NavLink>
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className={navLinkClass}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Admin
                  </NavLink>
                )}
                <Button variant="danger" onClick={handleLogout} className="mt-2 w-full">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Sign in
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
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
