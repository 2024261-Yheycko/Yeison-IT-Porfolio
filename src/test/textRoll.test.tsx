import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TextRoll from "@/components/TextRoll";
import { profile } from "@/data/profile";

const phrases = profile.heroPairs.map(pair => pair.phrase);

let intersection: IntersectionObserverCallback;
const originalObserver = globalThis.IntersectionObserver;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: IntersectionObserverCallback) { intersection = callback; }
    observe() { intersection([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver); }
    disconnect() {}
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.stubGlobal("IntersectionObserver", originalObserver);
});

function phrase(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>('.text-roll__incoming [data-character]'))
    .map(letter => letter.dataset.character).join("");
}

describe("TextRoll", () => {
  it("renders the first phrase with individual characters and preserved spaces", () => {
    const { container } = render(<TextRoll phrases={phrases} />);
    expect(phrase(container)).toBe(phrases[0]);
    expect(container.querySelector('[data-character=" "]')?.textContent).toBe(" ");
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("advances after the interval", async () => {
    const { container } = render(<TextRoll phrases={phrases} />);
    await act(async () => { vi.advanceTimersByTime(3499); });
    expect(phrase(container)).toBe(phrases[0]);
    await act(async () => { vi.advanceTimersByTime(1); });
    expect(phrase(container)).toBe(phrases[1]);
  });

  it("stays on the first phrase when the user prefers reduced motion", async () => {
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({
      matches: true, media: query, onchange: null,
      addListener: vi.fn(), removeListener: vi.fn(),
      addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn(),
    }));
    const { container } = render(<TextRoll phrases={phrases} />);
    await act(async () => { vi.advanceTimersByTime(17500); });
    expect(phrase(container)).toBe(phrases[0]);
  });

  it("rolls extra characters in and out and loops in order", async () => {
    const { container } = render(<TextRoll phrases={["Hi", "Hello"]} interval={1000} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(phrase(container)).toBe("Hello");
    expect(container.querySelectorAll(".text-roll__old-letter")).toHaveLength(2);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(phrase(container)).toBe("Hi");
    expect(container.querySelectorAll(".text-roll__old-letter")).toHaveLength(5);
  });

  it("removes outgoing faces on animation end and leaves only the new phrase", async () => {
    const { container } = render(<TextRoll phrases={phrases} />);
    await act(async () => { vi.advanceTimersByTime(3500); });
    const outgoing = container.querySelector(".text-roll__old-letter")!;
    fireEvent.animationEnd(outgoing);
    // React uses the prefixed event when JSDOM lacks window.AnimationEvent.
    fireEvent(outgoing, new Event("webkitAnimationEnd", { bubbles: true }));
    expect(outgoing).not.toBeInTheDocument();
    await act(async () => { vi.advanceTimersByTime(1400); });
    expect(container.querySelector(".text-roll__outgoing")).not.toBeInTheDocument();
    expect(container.querySelector(".text-roll__old-letter")).not.toBeInTheDocument();
    expect(container.querySelector("[data-rolling]")).not.toBeInTheDocument();
    expect(phrase(container)).toBe(phrases[1]);
  });

  it("keeps letters inside whole-word wrappers", () => {
    const { container } = render(<TextRoll phrases={phrases} />);
    const words = container.querySelectorAll(".text-roll__incoming .text-roll__word");
    expect(Array.from(words, word => word.textContent)).toEqual(phrases[0].split(" "));
    expect(words[0].querySelectorAll(".text-roll__letter")).toHaveLength("Let's".length);
  });

  it("pauses off screen and resumes the remaining interval", async () => {
    const { container } = render(<TextRoll phrases={phrases} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    act(() => intersection([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver));
    await act(async () => { vi.advanceTimersByTime(10000); });
    expect(phrase(container)).toBe(phrases[0]);
    act(() => intersection([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
    await act(async () => { vi.advanceTimersByTime(2500); });
    expect(phrase(container)).toBe(phrases[1]);
  });

  it("pauses when the tab is hidden", async () => {
    let hidden = false;
    vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
    const { container } = render(<TextRoll phrases={phrases} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    act(() => { hidden = true; document.dispatchEvent(new Event("visibilitychange")); });
    await act(async () => { vi.advanceTimersByTime(10000); });
    expect(phrase(container)).toBe(phrases[0]);
    act(() => { hidden = false; document.dispatchEvent(new Event("visibilitychange")); });
    await act(async () => { vi.advanceTimersByTime(2500); });
    expect(phrase(container)).toBe(phrases[1]);
  });
});
