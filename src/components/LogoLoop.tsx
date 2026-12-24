// Adapted from React Bits: https://github.com/DavidHDev/react-bits/blob/main/src/ts-tailwind/Animations/LogoLoop/LogoLoop.tsx
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { REDUCED_MOTION_QUERY, usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/** One entry in the loop: either custom content (`node`) or an image (`src`). */
export type LogoItem = {
  node: ReactNode;
  href?: string;
  title?: string;
  ariaLabel?: string;
} | {
  src: string;
  alt?: string;
  href?: string;
  title?: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
};

/** Props for {@link LogoLoop}. */
export interface LogoLoopProps {
  logos: LogoItem[];
  /** Scroll speed in px per second. */
  speed?: number;
  direction?: "left" | "right" | "up" | "down";
  /** Logo height in px. */
  logoHeight?: number;
  /** Space between logos in px. */
  gap?: number;
  /** Speed while hovered or focused. 0 pauses, so a link can be clicked. */
  hoverSpeed?: number;
  /** Slightly enlarge the logo under the pointer. */
  scaleOnHover?: boolean;
  /** Fade the ends into `fadeOutColor`. */
  fadeOut?: boolean;
  fadeOutColor?: string;
  /** Accessible name for the list. */
  ariaLabel?: string;
  className?: string;
}

/**
 * An endless scrolling row of logos. It repeats the list as many times as needed to fill the
 * width, eases to `hoverSpeed` on hover or keyboard focus, and stays still with reduced motion.
 */
const LogoLoop = ({ logos, speed = 120, direction = "left", logoHeight = 28, gap = 32,
  hoverSpeed = 0, scaleOnHover = false, fadeOut = false,
  fadeOutColor = "hsl(var(--background))", ariaLabel = "Partner logos", className = "",
}: LogoLoopProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<HTMLUListElement>(null);
  const [copies, setCopies] = useState(2);
  const reducedMotion = usePrefersReducedMotion();
  const vertical = direction === "up" || direction === "down";

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    const sequence = sequenceRef.current;
    if (!container || !track || !sequence || reducedMotion) return;
    const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    let size = 0;
    let offset = 0;
    let velocity = 0;
    let hovered = false;
    let focused = false;
    let visible = typeof IntersectionObserver === "undefined";
    let alive = true;
    let frame: number | null = null;
    let last = 0;
    const signedSpeed = speed * (direction === "left" || direction === "up" ? 1 : -1);
    const targetSpeed = () => hovered || focused ? hoverSpeed : signedSpeed;
    const canAnimate = () => alive && visible && !document.hidden && !motionQuery.matches && size > 0 && targetSpeed() !== 0;
    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      track.style.willChange = "auto";
    };
    const animate = (now: number) => {
      frame = null;
      if (!canAnimate()) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      velocity += (targetSpeed() - velocity) * (1 - Math.exp(-dt / 0.25));
      offset = ((offset + velocity * dt) % size + size) % size;
      track.style.transform = vertical ? `translate3d(0, ${-offset}px, 0)` : `translate3d(${-offset}px, 0, 0)`;
      frame = requestAnimationFrame(animate);
    };
    const sync = () => {
      if (!canAnimate()) { stop(); velocity = 0; }
      else if (frame === null) { track.style.willChange = "transform"; last = performance.now(); frame = requestAnimationFrame(animate); }
    };
    const measure = () => {
      if (!alive) return;
      const rect = sequence.getBoundingClientRect();
      size = vertical ? rect.height : rect.width;
      const viewportSize = vertical ? container.clientHeight : container.clientWidth;
      if (size > 0) {
        setCopies(Math.max(2, Math.ceil(viewportSize / size) + 2));
        offset %= size;
      }
      sync();
    };
    const onEnter = () => { hovered = true; sync(); };
    const onMotionChange = () => {
      if (motionQuery.matches) track.style.transform = "";
      sync();
    };
    const onLeave = () => { hovered = false; sync(); };
    const onFocus = () => { focused = true; sync(); };
    const onBlur = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && container.contains(event.relatedTarget)) return;
      focused = false; sync();
    };
    const intersection = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }) : null;
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    intersection?.observe(container);
    resizeObserver?.observe(container);
    resizeObserver?.observe(sequence);
    container.addEventListener("mouseenter", onEnter);
    container.addEventListener("mouseleave", onLeave);
    container.addEventListener("focusin", onFocus);
    container.addEventListener("focusout", onBlur);
    container.addEventListener("load", measure, true);
    window.addEventListener("resize", measure);
    document.addEventListener("visibilitychange", sync);
    motionQuery.addEventListener("change", onMotionChange);
    void document.fonts?.ready.then(measure);
    measure();
    return () => {
      alive = false; stop();
      track.style.transform = "";
      intersection?.disconnect(); resizeObserver?.disconnect();
      container.removeEventListener("mouseenter", onEnter);
      container.removeEventListener("mouseleave", onLeave);
      container.removeEventListener("focusin", onFocus);
      container.removeEventListener("focusout", onBlur);
      container.removeEventListener("load", measure, true);
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", sync);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [logos, speed, direction, gap, logoHeight, hoverSpeed, vertical, reducedMotion]);

  const style = {
    "--logoloop-gap": `${gap}px`,
    "--logoloop-logoHeight": `${logoHeight}px`,
    "--logoloop-fadeColor": fadeOutColor,
  } as CSSProperties;

  return (
    <div ref={containerRef} role="region" aria-label={ariaLabel} style={style}
      className={`logoloop relative w-full overflow-hidden py-3 ${vertical ? "logoloop--vertical" : ""} ${fadeOut ? "logoloop--fade" : ""} ${scaleOnHover ? "logoloop--scale" : ""} ${className}`}>
      <div ref={trackRef} className={`logoloop-track relative flex w-max items-center ${vertical ? "flex-col" : ""}`}>
        {Array.from({ length: reducedMotion ? 1 : copies }, (_, copy) => (
          <ul key={copy} ref={copy === 0 ? sequenceRef : undefined} aria-hidden={copy > 0 ? true : undefined}
            className={`logoloop-list m-0 flex shrink-0 list-none items-center p-0 ${vertical ? "flex-col" : ""}`}>
            {logos.map((item, index) => {
              const content = "node" in item ? item.node : <img src={item.src} srcSet={item.srcSet} sizes={item.sizes}
                width={item.width} height={item.height} alt={item.alt ?? ""} loading="lazy" decoding="async"
                className="block h-[var(--logoloop-logoHeight)] w-auto object-contain" />;
              const label = "node" in item ? item.ariaLabel ?? item.title : item.alt ?? item.title;
              return (
                <li key={index} className="logoloop-item shrink-0 text-[length:var(--logoloop-logoHeight)] leading-tight">
                  {item.href ? <a href={item.href} aria-label={label} title={item.title} target="_blank" rel="noopener noreferrer"
                    tabIndex={copy > 0 ? -1 : undefined} className="logoloop-content inline-flex items-center">{content}</a>
                    : <span className="logoloop-content inline-flex items-center">{content}</span>}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
};

export default LogoLoop;
