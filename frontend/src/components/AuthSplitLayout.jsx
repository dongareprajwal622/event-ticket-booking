export default function AuthSplitLayout({ children }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
      {/* Left Brand Poster Card */}
      <div className="hidden flex-col justify-between rounded-xl bg-ink p-10 text-paper shadow-lift dark:border dark:border-paper/15 dark:bg-ink-surface lg:col-span-6 lg:flex lg:min-h-[540px]">
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-paper/65">
          <span>Pune • Live Box Office</span>
          <span className="rounded-sm bg-vermilion px-2 py-0.5 font-bold text-paper">LIVE</span>
        </div>

        <div className="my-8 space-y-4">
          <h2 className="font-display text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Doors open at <span className="italic text-vermilion">eight.</span> Don&apos;t queue
            outside.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-paper/75">
            Concerts, stadium fixtures, sharp conferences, and intimate theatre across Pune — pick
            your poster and lock your seats in seconds.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-paper/15 pt-5 text-xs text-paper/80">
          <div>
            <span className="block font-mono font-bold text-vermilion">01</span>
            <span className="mt-1 block font-medium">Instant seat holds</span>
          </div>
          <div>
            <span className="block font-mono font-bold text-vermilion">02</span>
            <span className="mt-1 block font-medium">Digital ticket stubs</span>
          </div>
          <div>
            <span className="block font-mono font-bold text-vermilion">03</span>
            <span className="mt-1 block font-medium">Easy cancellation</span>
          </div>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="flex items-center justify-center lg:col-span-6">{children}</div>
    </div>
  );
}
