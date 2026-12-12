export default function AuthSplitLayout({ children }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
      {/* Left Athletic Poster Column */}
      <div className="hidden flex-col justify-between rounded border border-ink bg-ink p-10 text-bone dark:border-bone/25 lg:col-span-6 lg:flex lg:min-h-[560px]">
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-muted">
          <span>Pune • Live Box Office</span>
          <span className="rounded-sm bg-signal px-2.5 py-0.5 font-bold text-ink">DOORS OPEN</span>
        </div>

        <div className="my-8 space-y-4">
          <h2 className="font-display text-6xl uppercase leading-[0.92] tracking-tight text-bone xl:text-7xl">
            Doors open at <span className="text-signal">eight.</span> Don&apos;t queue outside.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-bone/80">
            Stadium fixtures, loud gigs, sharp talks, and evening plays across Pune — grab your
            seats in seconds.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-bone/20 pt-5 text-xs text-bone/85">
          <div>
            <span className="block font-mono font-bold text-signal">01</span>
            <span className="mt-1 block font-medium">Instant seat holds</span>
          </div>
          <div>
            <span className="block font-mono font-bold text-signal">02</span>
            <span className="mt-1 block font-medium">Ticket stubs ready</span>
          </div>
          <div>
            <span className="block font-mono font-bold text-signal">03</span>
            <span className="mt-1 block font-medium">Quick cancellation</span>
          </div>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="flex items-center justify-center lg:col-span-6">{children}</div>
    </div>
  );
}
