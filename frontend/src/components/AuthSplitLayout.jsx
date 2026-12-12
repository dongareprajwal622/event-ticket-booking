import { ShieldCheck, Sparkles, Ticket, Zap } from "lucide-react";

const FEATURES = [
  {
    Icon: Zap,
    title: "Instant atomic reservations",
    desc: "Real-time seat locking guarantees your tickets the second you confirm.",
  },
  {
    Icon: Ticket,
    title: "Smart digital passes",
    desc: "Manage every upcoming show and cancel before doors open with one tap.",
  },
  {
    Icon: ShieldCheck,
    title: "Verified venues & transparent pricing",
    desc: "Zero hidden surprises—see live remaining seats before you book.",
  },
];

export default function AuthSplitLayout({ children }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-6xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:py-12">
      {/* Left Brand Panel (hidden on mobile) */}
      <div className="hidden flex-col justify-between rounded-3xl bg-brand-gradient p-10 text-txt-dark shadow-glow-lg lg:flex lg:min-h-[560px]">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-pill bg-ink-950/25 px-3.5 py-1 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            TicketPulse Live
          </span>
          <h2 className="font-display text-4xl font-extrabold leading-tight tracking-tight">
            Live moments start with a single ticket.
          </h2>
          <p className="text-sm text-txt-dark/85">
            Concerts, conferences, stadium rivalries, and theatre premieres—curated in one place.
          </p>
        </div>

        <ul className="space-y-4">
          {FEATURES.map(({ Icon, title, desc }) => (
            <li
              key={title}
              className="flex items-start gap-3.5 rounded-2xl bg-ink-950/20 p-3.5 backdrop-blur-sm"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-txt-dark/15">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-bold">{title}</p>
                <p className="mt-0.5 text-xs text-txt-dark/80">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Right Form Column */}
      <div className="flex items-center justify-center">{children}</div>
    </div>
  );
}

