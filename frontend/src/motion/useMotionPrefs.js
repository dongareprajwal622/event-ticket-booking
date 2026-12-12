import { useEffect, useState } from "react";

function queryMatches(query) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return Boolean(window.matchMedia(query)?.matches);
}

export function useMotionPrefs() {
  const [prefersReduced, setPrefersReduced] = useState(() =>
    queryMatches("(prefers-reduced-motion: reduce)")
  );
  const [isDesktop, setIsDesktop] = useState(() =>
    queryMatches("(min-width: 768px)")
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopMq = window.matchMedia("(min-width: 768px)");

    const update = () => {
      setPrefersReduced(Boolean(reducedMq?.matches));
      setIsDesktop(Boolean(desktopMq?.matches));
    };

    update();
    reducedMq?.addEventListener?.("change", update);
    desktopMq?.addEventListener?.("change", update);

    return () => {
      reducedMq?.removeEventListener?.("change", update);
      desktopMq?.removeEventListener?.("change", update);
    };
  }, []);

  return {
    prefersReduced,
    isDesktop,
    canPin: !prefersReduced && isDesktop,
  };
}

