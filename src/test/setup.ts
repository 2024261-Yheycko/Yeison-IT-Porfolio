import "@testing-library/jest-dom/vitest";
import { createElement } from "react";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// JSDOM has no canvas 2D context; mock the decorative hero background.
vi.mock("@/components/LetterGlitch", () => ({
  default: () => createElement("div"),
}));

// JSDOM has no WebGL2 context for the contact card background.
vi.mock("@/components/MicroSlats", () => ({
  default: () => createElement("div"),
}));

vi.mock("@/components/GlobeNetwork", () => ({
  default: () => createElement("div"),
}));

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
window.scrollTo = vi.fn();
HTMLElement.prototype.scrollIntoView = vi.fn();

// JSDOM has no viewport intersection engine; keep real Framer Motion components.
vi.stubGlobal("ResizeObserver", class {
  observe() {}
  unobserve() {}
  disconnect() {}
});

vi.stubGlobal("IntersectionObserver", class {
  constructor(private callback: IntersectionObserverCallback) {}
  observe(target: Element) { this.callback([{ target, isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver); }
  unobserve() {}
  disconnect() {}
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
