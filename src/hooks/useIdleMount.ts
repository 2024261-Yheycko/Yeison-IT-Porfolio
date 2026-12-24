import { useEffect, useState } from "react";

/** Longest the browser may postpone the idle callback before the scenes mount anyway. */
const IDLE_DEADLINE_MS = 1500;
/** Fallback delay for browsers without requestIdleCallback (Safari). */
const NO_IDLE_FALLBACK_MS = 200;

/**
 * Becomes true once the page has painted and the browser is idle. The hero's decorative
 * canvases wait for this so the heading and buttons appear first.
 */
export function useIdleMount() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let secondFrame = 0;
    let idle: number | undefined;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    // Two frames: the first runs before the initial paint, the second after it.
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(() => setReady(true), { timeout: IDLE_DEADLINE_MS });
        else timeout = setTimeout(() => setReady(true), NO_IDLE_FALLBACK_MS);
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame);
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      if (timeout !== undefined) clearTimeout(timeout);
    };
  }, []);
  return ready;
}
