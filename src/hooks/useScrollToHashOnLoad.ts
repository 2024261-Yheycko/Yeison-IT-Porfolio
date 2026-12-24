import { useEffect } from "react";

/** Placeholders rendered while lazy sections load carry this attribute. */
export const SECTION_PLACEHOLDER_ATTR = "data-section-placeholder";

/** Stop waiting for lazy sections after this long, so a failed chunk can't leave an observer running. */
const MAX_WAIT_MS = 10_000;

/**
 * Scrolls to the section named in the URL hash (e.g. /#contact) once the page has finished
 * loading its lazy sections.
 *
 * The browser does its own hash jump on first load, but at that moment the sections below the
 * hero are still 600px placeholders, so it lands in the wrong place (usually the top). This waits
 * until no placeholder is left in the document and then scrolls to the real section.
 */
export function useScrollToHashOnLoad() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    let frame = 0;
    const scrollWhenReady = () => {
      if (document.querySelector(`[${SECTION_PLACEHOLDER_ATTR}]`)) return;
      const target = document.getElementById(id);
      if (!target) return;
      stop();
      // Wait one frame so the newly mounted sections have been laid out.
      frame = requestAnimationFrame(() => target.scrollIntoView({ block: "start", behavior: "instant" }));
    };

    const observer = new MutationObserver(scrollWhenReady);
    const timeout = setTimeout(() => observer.disconnect(), MAX_WAIT_MS);
    const stop = () => { observer.disconnect(); clearTimeout(timeout); };

    observer.observe(document.body, { childList: true, subtree: true });
    scrollWhenReady();

    return () => { stop(); cancelAnimationFrame(frame); };
  }, []);
}
