import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Contact from "./Contact";

afterEach(() => vi.unstubAllGlobals());

const type = (value: string) => {
  const input = screen.getByRole("textbox", { name: "Terminal command" });
  fireEvent.change(input, { target: { value } });
  fireEvent.submit(input.closest("form")!);
};

describe("Contact terminal", () => {
  it("is the only contact surface and tells visitors what to type", () => {
    render(<Contact />);
    expect(screen.getByRole("group", { name: "Contact terminal" })).toBeInTheDocument();
    expect(screen.queryByLabelText(/Your alias/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Open to opportunities/i)).not.toBeInTheDocument();
    expect(screen.getByText(/leave me a message/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "send" })).toBeInTheDocument();
  });

  it("guides name, email and message, then posts the existing payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    render(<Contact />);
    type("send");
    type("  Sam  ");
    type("not-an-email");
    expect(screen.getByText(/doesn't look like an email/)).toBeInTheDocument();
    type("sam@example.com");
    type("  Hello  ");
    expect(fetchMock).not.toHaveBeenCalled();
    type("y");

    await waitFor(() => expect(screen.getByText(/delivered/)).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledWith("/.netlify/functions/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Sam", email: "sam@example.com", message: "Hello" }),
    });
  });

  it("never sends when the visitor cancels, and supports quick keys", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<Contact />);
    fireEvent.click(screen.getByRole("button", { name: "send" }));
    type("Sam");
    type("sam@example.com");
    type("Hello");
    fireEvent.click(screen.getByRole("button", { name: "no" }));

    expect(screen.getByText(/nothing was sent/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("offers a clear error for unknown commands", () => {
    render(<Contact />);
    type("frobnicate");
    expect(screen.getByText(/command not found: frobnicate/)).toBeInTheDocument();
  });
});
