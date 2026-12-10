import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Contact from "./Contact";

vi.mock("@/components/magicui/terminal", () => ({ TerminalBox: () => <div>Terminal</div> }));

afterEach(() => vi.unstubAllGlobals());

describe("Contact form", () => {
  it("sends the existing payload to the contact endpoint and confirms success", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    render(<Contact />);
    fireEvent.change(screen.getByLabelText(/Your alias/), { target: { value: "  Sam  " } });
    fireEvent.change(screen.getByLabelText(/Return address/), { target: { value: "sam@example.com" } });
    fireEvent.change(screen.getByLabelText(/The payload/), { target: { value: "  Hello  " } });
    fireEvent.click(screen.getByRole("button", { name: /Send message/i }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Message sent"));
    expect(fetchMock).toHaveBeenCalledWith("/.netlify/functions/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Sam", email: "sam@example.com", message: "Hello" }),
    });
    expect(screen.getByLabelText(/Your alias/)).toHaveValue("");
  });

  it("keeps whitespace-only messages from reaching the endpoint", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<Contact />);
    fireEvent.change(screen.getByLabelText(/Your alias/), { target: { value: "Sam" } });
    fireEvent.change(screen.getByLabelText(/Return address/), { target: { value: "sam@example.com" } });
    fireEvent.change(screen.getByLabelText(/The payload/), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: /Send message/i }));

    expect(screen.getByRole("alert")).toHaveTextContent("complete all fields");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
