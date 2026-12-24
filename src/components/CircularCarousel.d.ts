import type { CSSProperties, ReactNode, MutableRefObject } from "react";

/** Anything shown in the carousel. `title` and `subtitle` become the slide's accessible name and caption. */
export interface CarouselItem { alt?: string; title?: string; subtitle?: string; }

/** Imperative controls handed back through `navigationRef`, used by the external arrow buttons. */
export interface CarouselNavigation { next: () => void; previous: () => void; }

/** Props for the 3D cylinder carousel used in the Skills section. */
interface CircularCarouselProps<T extends CarouselItem> {
  items: T[];
  /** Draws one card. Called for the front face (and the back face when rear cards are shown). */
  renderItem: (item: T, index: number) => ReactNode;
  preset?: "cylinder";
  /** "rise" lifts the cards into place on first show; "none" skips it. Reduced motion always uses "none". */
  intro?: "rise" | "none";
  cardWidth?: number;
  aspectRatio?: number;
  gap?: number;
  curve?: number;
  /** Camera tilt in degrees. */
  tilt?: number;
  /** CSS perspective distance in px. */
  perspective?: number;
  /** "drift" rotates continuously; "off" only moves on user input. */
  autoplay?: "drift" | "off";
  /** Drift speed in degrees per second. */
  speed?: number;
  direction?: "left" | "right";
  draggable?: boolean;
  /** 0–1: how long a fling keeps spinning before it settles. */
  momentum?: number;
  /** Settle on the nearest card after dragging. */
  snap?: boolean;
  pauseOnHover?: boolean;
  focusOnClick?: boolean;
  /** 0–1: how much the ring tilts towards the mouse. */
  parallax?: number;
  /** 0–1: how much the ring widens while spinning fast. */
  stretch?: number;
  /** 0–1: how strongly cards at the back fade into `fadeColor`. */
  depthFade?: number;
  fadeColor?: string;
  innerShade?: number;
  cornerRadius?: number;
  captions?: boolean;
  paused?: boolean;
  ariaLabel?: string;
  /** Lower bound for the fit-to-container scale on narrow screens (below 640px). */
  minScale?: number;
  /** Only render card bodies that face the viewer. Saves work with many cards. */
  cullBackfaces?: boolean;
  /** With `cullBackfaces`, still draw the mirrored back of cards facing away. */
  showRearCards?: boolean;
  navigationRef?: MutableRefObject<CarouselNavigation | null>;
  className?: string;
  style?: CSSProperties;
}

export default function CircularCarousel<T extends CarouselItem>(props: CircularCarouselProps<T>): ReactNode;
