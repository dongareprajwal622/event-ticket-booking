import { Children, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

function ScrollPosterSlot({ index, total, scrollYProgress, children }) {
  const step = total > 1 ? index / (total - 1) : 0.5;
  const low = Math.max(0, step - 0.35);
  const high = Math.min(1, step + 0.35);
  const scale = useTransform(scrollYProgress, [low, step, high], [0.92, 1.02, 0.92]);
  const opacity = useTransform(scrollYProgress, [low, step, high], [0.68, 1, 0.68]);

  return (
    <motion.div style={{ scale, opacity }} className="w-64 shrink-0 lg:w-72">
      {children}
    </motion.div>
  );
}

function DesktopHorizontalPinned({ header, items }) {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const maxShift = Math.max(0, (items.length - 3) * 260);
  const x = useTransform(scrollYProgress, [0, 1], [0, -maxShift]);

  return (
    <section
      ref={sectionRef}
      data-horizontal-mode="pinned"
      style={{ height: `${Math.max(150, items.length * 42)}vh` }}
      className="relative"
    >
      <div className="sticky top-20 overflow-hidden py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">{header}</div>
        <div className="mt-6 overflow-hidden pl-4 sm:pl-6 lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <motion.div style={{ x }} className="flex gap-6 will-change-transform">
            {items.map((child, idx) => (
              <ScrollPosterSlot
                key={child.key ?? idx}
                index={idx}
                total={items.length}
                scrollYProgress={scrollYProgress}
              >
                {child}
              </ScrollPosterSlot>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default function HorizontalScrollSection({ header, children }) {
  const { canPin, prefersReduced } = useMotionPrefs();
  const items = Children.toArray(children);

  if (items.length === 0) return null;

  if (!canPin || items.length <= 2) {
    return (
      <section
        data-horizontal-mode="native"
        data-reduced-motion={prefersReduced ? "true" : "false"}
        className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6"
      >
        {header}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: prefersReduced ? 0.15 : 0.35 }}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((child, idx) => (
            <div
              key={child.key ?? idx}
              className="w-[calc(50%-0.5rem)] shrink-0 snap-start sm:w-[calc(33.333%-0.75rem)] md:w-64"
            >
              {child}
            </div>
          ))}
        </motion.div>
      </section>
    );
  }

  return <DesktopHorizontalPinned header={header} items={items} />;
}

