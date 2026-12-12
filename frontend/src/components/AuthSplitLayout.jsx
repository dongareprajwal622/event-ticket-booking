export default function AuthSplitLayout({ children }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12">
      {/* Full-bleed poster-style editorial left panel */}
      <div className="hidden flex-col justify-between border border-ink bg-ink p-10 text-paper dark:border-paper/30 lg:col-span-6 lg:flex lg:min-h-[560px]">
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-paper/70">
          <span>Pune • Live Box Office</span>
          <span className="text-vermilion">No. 01</span>
        </div>

        <div className="my-8 space-y-5">
          <h2 className="font-display text-5xl font-black leading-[0.95] tracking-tight xl:text-6xl">
            Doors open at <span className="italic font-semibold text-vermilion">eight.</span> Don&apos;t
            queue outside.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-paper/75">
            From Koregaon Park jazz rooms to Balewadi stadium floodlights — hold your seats before
            the last stamp hits the poster.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-paper/20 pt-5 font-mono text-[11px] uppercase tracking-wider text-paper/80">
          <div>
            <span className="block text-vermilion">01</span>
            <span>Atomic holds</span>
          </div>
          <div>
            <span className="block text-vermilion">02</span>
            <span>Door-ready stubs</span>
          </div>
          <div>
            <span className="block text-vermilion">03</span>
            <span>Cancel anytime</span>
          </div>
        </div>
      </div>

      {/* Right form column */}
      <div className="flex items-center justify-center lg:col-span-6">{children}</div>
    </div>
  );
}
