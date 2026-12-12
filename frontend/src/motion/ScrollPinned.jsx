import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

function PinnedHeroInner({ renderContent }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const headlineScale = useTransform(scrollYProgress, [0, 0.75], [1, 0.82]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0.12]);
  const posterScale = useTransform(scrollYProgress, [0, 0.8], [0.92, 1.04]);
  const posterY = useTransform(scrollYProgress, [0, 0.8], [36, -12]);

  return (
    <div ref={containerRef} data-pinned="true" className="relative min-h-[135vh]">
      <div className="sticky top-20 overflow-hidden py-8">
        {renderContent({
          headlineStyle: { scale: headlineScale, opacity: headlineOpacity },
          posterStyle: { scale: posterScale, y: posterY },
          MotionDiv: motion.div,
          isPinned: true,
        })}
      </div>
    </div>
  );
}

export default function ScrollPinned({ children }) {
  const { canPin, prefersReduced } = useMotionPrefs();

  if (!canPin) {
    return (
      <motion.div
        data-pinned="false"
        data-reduced-motion={prefersReduced ? "true" : "false"}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: prefersReduced ? 0.15 : 0.35 }}
        className="py-6"
      >
        {children({
          headlineStyle: undefined,
          posterStyle: undefined,
          MotionDiv: "div",
          isPinned: false,
        })}
      </motion.div>
    );
  }

  return <PinnedHeroInner renderContent={children} />;
}

