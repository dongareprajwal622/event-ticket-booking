import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, Ticket } from "lucide-react";

const CATEGORY_ITEMS = [
  { value: "", label: "All" },
  { value: "concert", label: "Concerts" },
  { value: "conference", label: "Conferences" },
  { value: "sports", label: "Sports" },
  { value: "theatre", label: "Theatre" },
];

export default function CategoryNav({
  selectedCategory,
  showAllGrid,
  onSelectCategory,
  isAdmin,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const onEventsPage = location.pathname === "/events";

  function handleCategoryClick(category) {
    onSelectCategory(category);
    if (!onEventsPage) {
      navigate("/events");
    }
  }

  const rightLinkClass = ({ isActive }) =>
    `inline-flex shrink-0 items-center gap-1.5 border-b-2 px-1 py-2.5 text-xs font-semibold transition sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo ${
      isActive
        ? "border-accent-pink text-txt-light dark:text-txt-dark"
        : "border-transparent text-txt-mutedLight hover:text-txt-light dark:text-txt-mutedDark dark:hover:text-txt-dark"
    }`;

  return (
    <div className="border-t border-canvas-border/70 bg-canvas-light/60 dark:border-ink-800/80 dark:bg-ink-900/50">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 overflow-x-auto px-4 sm:px-6">
        <nav aria-label="Event categories" className="flex items-center gap-4 sm:gap-6">
          {CATEGORY_ITEMS.map(({ value, label }) => {
            const isActive =
              onEventsPage && !showAllGrid && selectedCategory === value;
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleCategoryClick(value)}
                aria-current={isActive ? "page" : undefined}
                className={`shrink-0 border-b-2 py-2.5 text-xs font-semibold transition sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-indigo ${
                  isActive
                    ? "border-accent-pink text-txt-light dark:text-txt-dark"
                    : "border-transparent text-txt-mutedLight hover:text-txt-light dark:text-txt-mutedDark dark:hover:text-txt-dark"
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <nav aria-label="Account sections" className="hidden items-center gap-5 md:flex">
          <NavLink to="/bookings" className={rightLinkClass}>
            <Ticket className="h-3.5 w-3.5 text-accent-violet" aria-hidden="true" />
            My Bookings
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={rightLinkClass}>
              <ShieldCheck className="h-3.5 w-3.5 text-accent-pink" aria-hidden="true" />
              Admin
            </NavLink>
          )}
        </nav>
      </div>
    </div>
  );
}

