import { NavLink, useLocation, useNavigate } from "react-router-dom";

const CATEGORY_ITEMS = [
  { value: "", label: "All" },
  { value: "concert", label: "Concerts" },
  { value: "conference", label: "Conferences" },
  { value: "sports", label: "Sports" },
  { value: "theatre", label: "Theatre" },
];

export default function CategoryStrip({
  selectedCategory,
  showAllGrid,
  onSelectCategory,
  isAuthenticated,
  isAdmin,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const onEventsPage = location.pathname === "/" || location.pathname === "/events";

  function handleCategoryClick(category) {
    onSelectCategory(category);
    if (!onEventsPage) {
      navigate("/");
    }
  }

  return (
    <div className="border-b border-default bg-surface-strip">
      <div className="mx-auto flex h-[50px] max-w-site items-center justify-between gap-4 overflow-x-auto px-6 lg:px-8">
        <nav aria-label="Event categories" className="flex h-full items-center gap-6">
          {CATEGORY_ITEMS.map(({ value, label }) => {
            const isActive = onEventsPage && !showAllGrid && selectedCategory === value;
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleCategoryClick(value)}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-full shrink-0 items-center border-b-2 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? "border-accent font-semibold text-primary"
                    : "border-transparent font-medium text-muted hover:text-primary"
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {isAuthenticated && (
          <nav aria-label="Account sections" className="hidden h-full items-center gap-6 md:flex">
            <NavLink
              to="/my-bookings"
              className={({ isActive }) =>
                `flex h-full shrink-0 items-center border-b-2 text-sm font-medium text-primary transition-colors hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive || location.pathname === "/bookings"
                    ? "border-accent"
                    : "border-transparent"
                }`
              }
            >
              My Bookings
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex h-full shrink-0 items-center border-b-2 text-sm font-medium text-primary transition-colors hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isActive ? "border-accent" : "border-transparent"
                  }`
                }
              >
                Admin
              </NavLink>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
