import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { HandUnderline } from "./ui";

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
    <div className="border-t border-ink/15 dark:border-paper/15">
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
                className={`relative shrink-0 py-2.5 text-xs font-medium tracking-tight transition sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion ${
                  isActive
                    ? "font-bold text-ink dark:text-paper"
                    : "text-muted hover:text-ink dark:hover:text-paper"
                }`}
              >
                {label}
                {isActive && (
                  <HandUnderline className="absolute -bottom-0.5 left-0 right-0" />
                )}
              </button>
            );
          })}
        </nav>

        <nav aria-label="Account sections" className="hidden items-center gap-6 md:flex">
          <NavLink
            to="/bookings"
            className={({ isActive }) =>
              `relative shrink-0 py-2.5 text-xs font-medium tracking-tight transition sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion ${
                isActive
                  ? "font-bold text-ink dark:text-paper"
                  : "text-muted hover:text-ink dark:hover:text-paper"
              }`
            }
          >
            {({ isActive }) => (
              <>
                My Bookings
                {isActive && <HandUnderline className="absolute -bottom-0.5 left-0 right-0" />}
              </>
            )}
          </NavLink>
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `relative shrink-0 py-2.5 text-xs font-medium tracking-tight transition sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion ${
                  isActive
                    ? "font-bold text-ink dark:text-paper"
                    : "text-muted hover:text-ink dark:hover:text-paper"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  Admin
                  {isActive && (
                    <HandUnderline className="absolute -bottom-0.5 left-0 right-0" />
                  )}
                </>
              )}
            </NavLink>
          )}
        </nav>
      </div>
    </div>
  );
}
