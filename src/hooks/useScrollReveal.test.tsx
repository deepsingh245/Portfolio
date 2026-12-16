import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useScrollReveal } from "./useScrollReveal";

const Probe = () => {
  useScrollReveal();
  return <div data-reveal="up">Portfolio section</div>;
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("scroll reveal", () => {
  it("reveals an offscreen section on scroll when the observer is unavailable", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    let top = 2000;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({
      top, bottom: top + 100, left: 0, right: 100, width: 100, height: 100,
      x: 0, y: top, toJSON: () => ({}),
    }));

    render(<Probe />);
    const section = screen.getByText("Portfolio section");
    expect(section).toHaveClass("motion-pending");

    top = 100;
    fireEvent.scroll(window);
    await waitFor(() => expect(section).toHaveClass("motion-visible"));
    expect(section).not.toHaveClass("motion-pending");
  });

  it("keeps content visible when reduced motion is preferred", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<Probe />);
    expect(screen.getByText("Portfolio section")).not.toHaveClass("motion-pending");
  });
});
