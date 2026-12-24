import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/** Floor for the interval, so a bad value can't make the text flicker. */
const MIN_INTERVAL_MS = 100;

/**
 * Where a rotating text is in its cycle. `previous` is -1 before the first change, and `turn`
 * counts changes so components can tell a new roll from a re-render.
 */
export interface TextCycle { index: number; previous: number; turn: number; reducedMotion: boolean }

/**
 * Steps through `count` items every `interval` ms. The hero uses one shared cycle so the role
 * and the phrase under it change together.
 *
 * The timer only runs while the surrounding section is on screen and the tab is visible, and it
 * resumes with the time that was left rather than starting over. With reduced motion on it
 * stays on the first item.
 *
 * @param rootRef element inside the section to watch
 * @param count number of items to cycle through
 * @param interval time each item stays, in ms
 * @param enabled set false when another cycle drives the text instead
 */
export function useTextCycle(rootRef: RefObject<HTMLElement | null>, count: number, interval: number, enabled = true): TextCycle {
  const reducedMotion = usePrefersReducedMotion();
  const [cycle, setCycle] = useState({ index: 0, previous: -1, turn: 0 });

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled || reducedMotion || count < 2) return;
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let remaining = Math.max(MIN_INTERVAL_MS, interval);
    let started = 0;
    const stop = () => {
      if (timer === undefined) return;
      clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, remaining - (performance.now() - started));
    };
    const start = () => {
      if (!visible || document.hidden || timer !== undefined) return;
      started = performance.now();
      timer = setTimeout(() => {
        timer = undefined;
        setCycle(previous => ({
          index: (previous.index + 1) % count,
          previous: previous.index,
          turn: previous.turn + 1,
        }));
        remaining = Math.max(MIN_INTERVAL_MS, interval);
        start();
      }, remaining);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    // Observe the hero, so scrolling past only the heading does not stop it early.
    observer.observe(root.closest("section") ?? root);
    const visibilityChanged = () => { if (document.hidden) stop(); else start(); };
    document.addEventListener("visibilitychange", visibilityChanged);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibilityChanged);
    };
  }, [rootRef, count, interval, reducedMotion, enabled]);

  return { ...cycle, reducedMotion };
}
