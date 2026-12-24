// Adapted from https://github.com/DavidHDev/react-bits/blob/main/src/ts-tailwind/Backgrounds/LetterGlitch/LetterGlitch.tsx
import { useEffect, useRef } from "react";
import { REDUCED_MOTION_QUERY } from "@/hooks/usePrefersReducedMotion";

/** Props for {@link LetterGlitch}. */
export interface LetterGlitchProps {
  /** Hex colours the letters switch between. */
  glitchColors?: string[];
  /** Time between glitch updates in ms. Lower is busier. */
  glitchSpeed?: number;
  /** Darken the middle so text on top stays readable. */
  centerVignette?: boolean;
  /** Darken the edges. */
  outerVignette?: boolean;
  /** Fade between colours instead of switching instantly. */
  smooth?: boolean;
  backgroundColor?: string;
  className?: string;
  /** The characters the grid picks from. */
  characters?: string;
  /** Draw one still frame instead of animating (low-power devices). */
  staticScene?: boolean;
}

interface Rgb { r: number; g: number; b: number }
interface Letter {
  char: string;
  rgb: Rgb;
  fromRgb: Rgb;
  targetRgb: Rgb;
  colorProgress: number;
}

const DEFAULT_COLORS = ["#2b4539", "#61dca3", "#61b3dc"];
/** Glyph cell size relative to the font size (monospace width and line height). */
const CELL_WIDTH_RATIO = 0.625;
const CELL_HEIGHT_RATIO = 1.25;
/** Font size below and from 1280 px wide. */
const BASE_FONT_SIZE = 16;
const WIDE_FONT_SIZE = 20;
const WIDE_BREAKPOINT = 1280;
/** Upper limit on glyphs per frame; on very large screens the font grows instead. */
const MAX_CELLS = 2500;
const DEFAULT_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789";

const hexToRgb = (hex: string): Rgb => {
  const expanded = hex.replace(/^#?([a-f\d])([a-f\d])([a-f\d])$/i,
    (_match: string, r: string, g: string, b: string) => r + r + g + g + b + b);
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(expanded);
  return match
    ? { r: parseInt(match[1], 16), g: parseInt(match[2], 16), b: parseInt(match[3], 16) }
    : { r: 0, g: 183, b: 255 };
};

/**
 * Background grid of random characters that keep changing colour, like a terminal glitch.
 * Only the letters that changed get redrawn each frame. It draws a single still frame on phones,
 * on low-power devices and with reduced motion, and pauses when off screen.
 */
const LetterGlitch = ({
  glitchColors = DEFAULT_COLORS,
  glitchSpeed = 50,
  centerVignette = false,
  outerVignette = true,
  smooth = true,
  backgroundColor = "hsl(var(--background))",
  className = "",
  characters = DEFAULT_CHARACTERS,
  staticScene = false,
}: LetterGlitchProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = (glitchColors.length ? glitchColors : DEFAULT_COLORS).map(hexToRgb);
    const symbols = Array.from(characters || DEFAULT_CHARACTERS);
    const randomChar = () => symbols[Math.floor(Math.random() * symbols.length)];
    const randomRgb = () => palette[Math.floor(Math.random() * palette.length)];
    let letters: Letter[] = [];
    let columns = 0;
    let width = 0;
    let height = 0;
    let animation: number | null = null;
    let lastGlitch = 0;
    let lastDraw = 0;
    let fontSize = BASE_FONT_SIZE;
    let cellWidth = Math.ceil(BASE_FONT_SIZE * CELL_WIDTH_RATIO);
    let cellHeight = Math.ceil(BASE_FONT_SIZE * CELL_HEIGHT_RATIO);
    const transitioning = new Set<number>();
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    let alive = true;
    // Wait for the observer's initial report before scheduling animation.
    let visible = typeof IntersectionObserver === "undefined";
    const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);

    const draw = (dirty?: Set<number>) => {
      ctx.font = `${fontSize}px monospace`;
      ctx.textBaseline = "top";
      const drawLetter = (index: number) => {
        const x = (index % columns) * cellWidth;
        const y = Math.floor(index / columns) * cellHeight;
        if (dirty) ctx.clearRect(x, y, cellWidth, cellHeight);
        const { r, g, b } = letters[index].rgb;
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillText(letters[index].char, x, y);
      };
      if (dirty) dirty.forEach(drawLetter);
      else { ctx.clearRect(0, 0, width, height); letters.forEach((_letter, index) => drawLetter(index)); }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fontSize = width >= WIDE_BREAKPOINT ? WIDE_FONT_SIZE : BASE_FONT_SIZE;
      do {
        cellWidth = Math.ceil(fontSize * CELL_WIDTH_RATIO);
        cellHeight = Math.ceil(fontSize * CELL_HEIGHT_RATIO);
        if (Math.ceil(width / cellWidth) * Math.ceil(height / cellHeight) <= MAX_CELLS) break;
        fontSize++;
      } while (fontSize < 512);
      const nextColumns = Math.ceil(width / cellWidth);
      const count = nextColumns * Math.ceil(height / cellHeight);
      // Preserve the static reduced-motion frame across same-size resizes.
      if (columns !== nextColumns || letters.length !== count) {
        transitioning.clear();
        columns = nextColumns;
        letters = Array.from({ length: count }, () => {
          const rgb = randomRgb();
          return { char: randomChar(), rgb, fromRgb: rgb, targetRgb: rgb, colorProgress: 1 };
        });
      }
      draw();
    };

    const shouldAnimate = () => alive && visible && !document.hidden && !motionQuery.matches && !mobileQuery.matches && !staticScene;
    const stop = () => {
      if (animation !== null) cancelAnimationFrame(animation);
      animation = null;
    };
    const animate = (now: number) => {
      animation = null;
      if (!shouldAnimate()) return;
      if (now - lastDraw < 1000 / 30 - 0.1) {
        animation = requestAnimationFrame(animate);
        return;
      }
      lastDraw = now;
      const dirty = new Set<number>();
      if (now - lastGlitch >= Math.max(0, glitchSpeed)) {
        const count = Math.max(1, Math.floor(letters.length * 0.05));
        for (let i = 0; i < count && letters.length; i++) {
          const index = Math.floor(Math.random() * letters.length);
          const letter = letters[index];
          dirty.add(index);
          if (smooth) transitioning.add(index);
          letter.char = randomChar();
          letter.fromRgb = letter.rgb;
          letter.targetRgb = randomRgb();
          letter.colorProgress = smooth ? 0 : 1;
          if (!smooth) letter.rgb = letter.targetRgb;
        }
        lastGlitch = now;

      }
      if (smooth) {
        transitioning.forEach(index => {
          const letter = letters[index];
          dirty.add(index);
          letter.colorProgress = Math.min(1, letter.colorProgress + 0.1);
          const mix = (start: number, end: number) => Math.round(start + (end - start) * letter.colorProgress);
          letter.rgb = {
            r: mix(letter.fromRgb.r, letter.targetRgb.r),
            g: mix(letter.fromRgb.g, letter.targetRgb.g),
            b: mix(letter.fromRgb.b, letter.targetRgb.b),
          };
          if (letter.colorProgress >= 1) transitioning.delete(index);
        });
      }
      if (dirty.size) draw(dirty);
      animation = requestAnimationFrame(animate);
    };
    const syncAnimation = () => {
      if (!shouldAnimate()) stop();
      else if (animation === null) {
        lastGlitch = performance.now();
        lastDraw = 0;
        animation = requestAnimationFrame(animate);
      }
    };

    resize(); // Reduced motion still receives a fully drawn, static frame.
    const intersectionObserver = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          syncAnimation();
        })
      : null;
    intersectionObserver?.observe(container);
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(container);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", syncAnimation);
    motionQuery.addEventListener("change", syncAnimation);
    mobileQuery.addEventListener("change", syncAnimation);
    syncAnimation();

    return () => {
      alive = false;
      stop();
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncAnimation);
      motionQuery.removeEventListener("change", syncAnimation);
      mobileQuery.removeEventListener("change", syncAnimation);
    };
  }, [glitchColors, glitchSpeed, smooth, characters, staticScene]);

  return (
    <div ref={containerRef} aria-hidden="true" className={`relative w-full h-full overflow-hidden ${className}`} style={{ backgroundColor }}>
      <canvas ref={canvasRef} className="hidden" />
      {outerVignette && (
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `radial-gradient(circle, transparent 60%, ${backgroundColor} 100%)`,
        }} />
      )}
      {centerVignette && (
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `radial-gradient(circle, ${backgroundColor} 0%, transparent 60%)`,
          opacity: 0.8,
        }} />
      )}
    </div>
  );
};

export default LetterGlitch;
