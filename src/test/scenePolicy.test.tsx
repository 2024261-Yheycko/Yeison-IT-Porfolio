import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useNearViewport } from "@/hooks/useNearViewport";
import { useSectionActive } from "@/hooks/useSectionActive";
import { useIdleMount } from "@/hooks/useIdleMount";
import { isLowPowerDevice } from "@/hooks/useScenePolicy";

describe("scene loading and power policy", () => {
  it("uses static backgrounds on devices with four cores or data saver", () => {
    vi.spyOn(navigator, "hardwareConcurrency", "get").mockReturnValue(4);
    expect(isLowPowerDevice()).toBe(true);
    vi.spyOn(navigator, "hardwareConcurrency", "get").mockReturnValue(8);
    Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true } });
    expect(isLowPowerDevice()).toBe(true);
    Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: false } });
    expect(isLowPowerDevice()).toBe(false);
    delete (navigator as Navigator & { connection?: unknown }).connection;
  });

  it("defers scene mounting until it approaches the viewport", () => {
    let notify: (visible: boolean) => void = () => {};
    const original = globalThis.IntersectionObserver;
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: IntersectionObserverCallback) { notify = visible => callback([{ isIntersecting: visible } as IntersectionObserverEntry], this as unknown as IntersectionObserver); }
      observe() {} disconnect() {}
    });
    try {
      const { result, unmount } = renderHook(() => useNearViewport({ current: document.createElement("div") }));
      expect(result.current).toBe(false);
      act(() => notify(false)); expect(result.current).toBe(false);
      act(() => notify(true)); expect(result.current).toBe(true);
      unmount();
    } finally { vi.stubGlobal("IntersectionObserver", original); }
  });

  it("pauses section motion in a hidden tab", () => {
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    const ref = { current: document.createElement("section") };
    const { result } = renderHook(() => useSectionActive(ref));
    expect(result.current).toBe(true);
    act(() => { hidden.mockReturnValue(true); document.dispatchEvent(new Event("visibilitychange")); });
    expect(result.current).toBe(false);
  });

  it("waits for first paint before requesting idle scene mounting", () => {
    const originalFrame = globalThis.requestAnimationFrame;
    const originalCancel = globalThis.cancelAnimationFrame;
    const originalIdle = window.requestIdleCallback;
    const originalCancelIdle = window.cancelIdleCallback;
    const frames: FrameRequestCallback[] = [];
    let idle: IdleRequestCallback = () => {};
    const requestIdle = vi.fn((callback: IdleRequestCallback) => { idle = callback; return 1; });
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.push(callback); return frames.length; });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    window.requestIdleCallback = requestIdle; window.cancelIdleCallback = vi.fn();
    try {
      const { result, unmount } = renderHook(useIdleMount);
      expect(result.current).toBe(false); expect(requestIdle).not.toHaveBeenCalled();
      act(() => frames[0](0)); expect(requestIdle).not.toHaveBeenCalled();
      act(() => frames[1](16)); expect(requestIdle).toHaveBeenCalledWith(expect.any(Function), { timeout: 1500 });
      act(() => idle({ didTimeout: false, timeRemaining: () => 10 })); expect(result.current).toBe(true);
      unmount();
    } finally {
      vi.stubGlobal("requestAnimationFrame", originalFrame); vi.stubGlobal("cancelAnimationFrame", originalCancel);
      window.requestIdleCallback = originalIdle; window.cancelIdleCallback = originalCancelIdle;
    }
  });
});
