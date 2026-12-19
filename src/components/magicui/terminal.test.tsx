import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TerminalBox } from "./terminal";

vi.mock("../ui/terminal", () => ({
  Terminal: ({ children, footer }: { children: ReactNode; footer: ReactNode }) => <div>{children}{footer}</div>,
}));

describe("Portfolio terminal", () => {
  it("responds to commands, provides section links, and clears the history", () => {
    render(<TerminalBox />);
    const input = screen.getByRole("textbox", { name: "Terminal command" });
    const submit = (command: string) => {
      fireEvent.change(input, { target: { value: command } });
      fireEvent.submit(input.closest("form")!);
    };

    submit("help");
    expect(screen.getByText(/Available: help, whoami/)).toBeInTheDocument();

    submit("projects");
    expect(screen.getByRole("link", { name: "View projects" })).toHaveAttribute("href", "#projects");

    submit("clear");
    expect(screen.queryByText(/Available: help, whoami/)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "View projects" })).not.toBeInTheDocument();
  });
});
