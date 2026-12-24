import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LetterGlitch from "@/components/LetterGlitch";

vi.unmock("@/components/LetterGlitch");

let reportVisibility: (visible: boolean) => void;
let changeMotion: () => void;
let reducedMotion: boolean;
let frameId: number;
let scheduledFrame: FrameRequestCallback;
const requestFrame = vi.fn((callback: FrameRequestCallback) => { scheduledFrame = callback; return ++frameId; });
const cancelFrame = vi.fn();
const fillText = vi.fn();
const disconnect = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  reducedMotion = false;
  frameId = 0;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect: vi.fn(), setTransform: vi.fn(), fillText,
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    width: 100, height: 100,
  } as DOMRect);
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.spyOn(window, "matchMedia").mockImplementation(query => ({
    get matches() { return query.includes("reduced-motion") && reducedMotion; },
    addEventListener: (_type: string, listener: () => void) => { if (query.includes("reduced-motion")) changeMotion = listener; },
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList));
  vi.stubGlobal("requestAnimationFrame", requestFrame);
  vi.stubGlobal("cancelAnimationFrame", cancelFrame);
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: IntersectionObserverCallback) {
      reportVisibility = visible => callback(
        [{ isIntersecting: visible } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      );
    }
    observe() {}
    disconnect = disconnect;
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("LetterGlitch animation lifecycle", () => {
  it("caps the grid and DPR on a large screen", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 3840, height: 2160 } as DOMRect);
    vi.stubGlobal("devicePixelRatio", 3);
    const { container } = render(<LetterGlitch staticScene />);
    expect(fillText.mock.calls.length).toBeLessThanOrEqual(2500);
    expect(container.querySelector("canvas")).toHaveAttribute("width", "5760");
    reportVisibility(true);
    expect(requestFrame).not.toHaveBeenCalled();
  });

  it("draws one static mobile frame", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({ matches: query.includes("max-width"), addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as MediaQueryList));
    render(<LetterGlitch />); reportVisibility(true);
    expect(fillText).toHaveBeenCalled(); expect(requestFrame).not.toHaveBeenCalled();
  });

  it("updates only dirty cells and skips drawing above 30fps", () => {
    vi.spyOn(performance, "now").mockReturnValue(0);
    render(<LetterGlitch glitchSpeed={0} smooth={false} />);
    const total = fillText.mock.calls.length;
    reportVisibility(true); fillText.mockClear();
    scheduledFrame(100);
    expect(fillText.mock.calls.length).toBeGreaterThan(0);
    expect(fillText.mock.calls.length).toBeLessThan(total);
    fillText.mockClear(); scheduledFrame(116);
    expect(fillText).not.toHaveBeenCalled();
    scheduledFrame(134); expect(fillText).toHaveBeenCalled();
  });

  it("draws a static frame without scheduling animation for reduced motion", () => {
    reducedMotion = true;
    render(<LetterGlitch />);
    reportVisibility(true);
    expect(fillText).toHaveBeenCalled();
    expect(requestFrame).not.toHaveBeenCalled();
  });

  it("pauses offscreen and in hidden tabs, then resumes only when both are visible", () => {
    const hidden = vi.spyOn(document, "hidden", "get");
    const { unmount } = render(<LetterGlitch />);
    expect(requestFrame).not.toHaveBeenCalled();
    reportVisibility(true);
    expect(requestFrame).toHaveBeenCalledTimes(1);
    reportVisibility(false);
    expect(cancelFrame).toHaveBeenCalledWith(1);
    hidden.mockReturnValue(true);
    reportVisibility(true);
    expect(requestFrame).toHaveBeenCalledTimes(1);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(requestFrame).toHaveBeenCalledTimes(2);
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(cancelFrame).toHaveBeenCalledWith(2);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(requestFrame).toHaveBeenCalledTimes(3);
    unmount();
    expect(cancelFrame).toHaveBeenCalledWith(3);
    expect(disconnect).toHaveBeenCalled();
    document.dispatchEvent(new Event("visibilitychange"));
    expect(requestFrame).toHaveBeenCalledTimes(3);
  });

  it("responds to changes in the reduced-motion preference", () => {
    render(<LetterGlitch />);
    reportVisibility(true);
    reducedMotion = true;
    changeMotion();
    expect(cancelFrame).toHaveBeenCalledWith(1);
    reducedMotion = false;
    changeMotion();
    expect(requestFrame).toHaveBeenCalledTimes(2);
  });
});
