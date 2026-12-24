import { useEffect, useState } from "react";
import type { RefObject } from "react";

/** How far ahead of the viewport a heavy section starts loading, so it's ready when it scrolls in. */
export const PRELOAD_MARGIN = "400px";

/**
 * Becomes true (and stays true) the first time the element comes within PRELOAD_MARGIN of the
 * viewport. Used to defer heavy components such as the skills carousel and the contact WebGL
 * background until the visitor is about to see them.
 */
export function useNearViewport(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: PRELOAD_MARGIN });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return near;
}
