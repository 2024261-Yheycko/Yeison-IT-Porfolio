import { useEffect, useState } from "react";
import type { RefObject } from "react";

/**
 * True while the element is on screen and the tab is visible. Looping animations use it to
 * pause when nobody can see them.
 */
export function useSectionActive(ref: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    let visible = false;
    const sync = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(ref.current);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [ref]);
  return active;
}
