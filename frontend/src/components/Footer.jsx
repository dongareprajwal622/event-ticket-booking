import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t-2 border-ink bg-ink text-bone dark:border-bone">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:flex-row sm:items-end sm:px-6">
        <div>
          <span className="font-display text-4xl uppercase tracking-tight">
            TicketPulse<span className="text-signal">.</span>
          </span>
          <p className="mt-2 font-mono text-xs uppercase tracking-wider text-muted">
            Pune Live Box Office • Concerts, Sports, Conferences &amp; Theatre
          </p>
        </div>

        <div className="flex items-center gap-6 font-mono text-xs uppercase tracking-wider text-bone/80">
          <Link to="/events" className="transition-colors hover:text-signal">
            Lineup
          </Link>
          <Link to="/bookings" className="transition-colors hover:text-signal">
            My Bookings
          </Link>
          <span className="text-muted">© {new Date().getFullYear()} TicketPulse</span>
        </div>
      </div>
    </footer>
  );
}

