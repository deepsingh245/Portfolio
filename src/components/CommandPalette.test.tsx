import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommandPalette, useCommandPaletteShortcut } from "./CommandPalette";

afterEach(() => {
  window.location.hash = "";
});

describe("Command palette", () => {
  it("finds a section and navigates to it with Enter", async () => {
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    });
    const onClose = vi.fn();
    render(
      <>
        <section id="projects"><h2>Projects section</h2></section>
        <CommandPalette isOpen onClose={onClose} />
      </>
    );

    const input = screen.getByRole("combobox", { name: /Search sections/i });
    fireEvent.change(input, { target: { value: "Projects" } });
    expect(screen.getByRole("option", { name: /^ProjectsNavigate$/i })).toBeInTheDocument();

    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(window.location.hash).toBe("#projects"));
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.getByRole("heading", { name: "Projects section" })).toHaveFocus();
  });

  it("opens with Ctrl+K except while typing in a form field", () => {
    const open = vi.fn();
    const Harness = () => {
      useCommandPaletteShortcut(open);
      return <input aria-label="Editor" />;
    };
    render(<Harness />);

    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(open).toHaveBeenCalledOnce();
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Editor" }), { key: "k", ctrlKey: true });
    expect(open).toHaveBeenCalledOnce();
  });
});
