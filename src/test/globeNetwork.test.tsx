import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import GlobeNetwork from "@/components/GlobeNetwork";

vi.unmock("@/components/GlobeNetwork");

let reportVisibility: (visible: boolean) => void;
let changeMotion: () => void;
let reducedMotion: boolean;
let frameId: number;
let scheduledFrame: FrameRequestCallback;
const requestFrame = vi.fn((callback: FrameRequestCallback) => { scheduledFrame = callback; return ++frameId; });
const cancelFrame = vi.fn();
const arc = vi.fn();
const disconnect = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  reducedMotion = false;
  frameId = 0;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect: vi.fn(), setTransform: vi.fn(), arc,
    beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn(), fill: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    width: 100, height: 100,
  } as DOMRect);
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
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

describe("GlobeNetwork animation lifecycle", () => {
  it("skips drawing when less than one 30fps interval has passed", () => {
    vi.spyOn(performance, "now").mockReturnValue(0);
    render(<GlobeNetwork />); reportVisibility(true); arc.mockClear();
    scheduledFrame(16); expect(arc).not.toHaveBeenCalled();
    scheduledFrame(34); expect(arc).toHaveBeenCalledTimes(450);
    arc.mockClear(); scheduledFrame(50); expect(arc).not.toHaveBeenCalled();
  });
  it("keeps low-power backgrounds static", () => {
    render(<GlobeNetwork staticScene />); reportVisibility(true);
    expect(arc).toHaveBeenCalled(); expect(requestFrame).not.toHaveBeenCalled();
  });

  it("uses 150 points on mobile and redraws at capped device pixel ratio", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({
      matches: query.includes("max-width") || query.includes("reduced-motion"),
      addEventListener: vi.fn(), removeEventListener: vi.fn(),
    } as unknown as MediaQueryList));
    vi.stubGlobal("devicePixelRatio", 3);
    const { container } = render(<GlobeNetwork />);
    expect(arc).toHaveBeenCalledTimes(150);
    expect(container.querySelector("canvas")).toHaveAttribute("width", "200");
    expect(requestFrame).not.toHaveBeenCalled();
  });
  it("draws a static frame without scheduling animation for reduced motion", () => {
    reducedMotion = true;
    render(<GlobeNetwork />);
    reportVisibility(true);
    expect(arc).toHaveBeenCalledTimes(450);
    expect(requestFrame).not.toHaveBeenCalled();
  });

  it("pauses offscreen and in hidden tabs, then resumes only when both are visible", () => {
    const hidden = vi.spyOn(document, "hidden", "get");
    const { unmount } = render(<GlobeNetwork />);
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
    render(<GlobeNetwork />);
    reportVisibility(true);
    reducedMotion = true;
    changeMotion();
    expect(cancelFrame).toHaveBeenCalledWith(1);
    reducedMotion = false;
    changeMotion();
    expect(requestFrame).toHaveBeenCalledTimes(2);
  });
});
