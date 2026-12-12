import { NavLink, useLocation, useNavigate } from "react-router-dom";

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

  return (
    <div className="border-t border-ink/15 dark:border-bone/15">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 overflow-x-auto px-4 sm:px-6">
        <nav aria-label="Event categories" className="flex items-center gap-5 sm:gap-7">
          {CATEGORY_ITEMS.map(({ value, label }) => {
            const isActive =
              onEventsPage && !showAllGrid && selectedCategory === value;
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleCategoryClick(value)}
                aria-current={isActive ? "page" : undefined}
                className={`relative shrink-0 border-b-2 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                  isActive
                    ? "border-signal font-bold text-ink dark:text-bone"
                    : "border-transparent text-muted hover:text-ink dark:hover:text-bone"
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <nav aria-label="Account sections" className="hidden items-center gap-6 md:flex">
          <NavLink
            to="/bookings"
            className={({ isActive }) =>
              `relative shrink-0 border-b-2 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                isActive
                  ? "border-signal font-bold text-ink dark:text-bone"
                  : "border-transparent text-muted hover:text-ink dark:hover:text-bone"
              }`
            }
          >
            My Bookings
          </NavLink>
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `relative shrink-0 border-b-2 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal ${
                  isActive
                    ? "border-signal font-bold text-ink dark:text-bone"
                    : "border-transparent text-muted hover:text-ink dark:hover:text-bone"
                }`
              }
            >
              Admin
            </NavLink>
          )}
        </nav>
      </div>
    </div>
  );
}
