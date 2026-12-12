import { useEffect } from "react";
import Lenis from "lenis";
import { useMotionPrefs } from "./useMotionPrefs";

export function useSmoothScroll() {
  const { prefersReduced } = useMotionPrefs();

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time) {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    }
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReduced]);
}

