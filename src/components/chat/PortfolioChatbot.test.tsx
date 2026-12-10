import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PortfolioChatbot from "./PortfolioChatbot";

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.removeItem("chatbot-muted");
});

describe("Ask about Me", () => {
  it("opens, sends a portfolio question, shows the reply, and restores trigger focus", async () => {
    localStorage.setItem("chatbot-muted", "true");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ reply: "I build frontend and full-stack products.", citations: [] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<PortfolioChatbot />);
    const trigger = screen.getByRole("button", { name: "Ask about Me" });
    fireEvent.click(trigger);

    const chat = screen.getByRole("region", { name: "Ask about Me chat" });
    fireEvent.change(within(chat).getByRole("textbox", { name: "Ask a question about the portfolio" }), {
      target: { value: "What do you build?" },
    });
    fireEvent.click(within(chat).getByRole("button", { name: "Send chat message" }));

    await waitFor(() => expect(chat).toHaveTextContent("I build frontend and full-stack products."));
    expect(fetchMock).toHaveBeenCalledWith("/.netlify/functions/chat", expect.objectContaining({ method: "POST" }));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).messages).toEqual([
      { role: "user", content: "What do you build?" },
    ]);

    fireEvent.click(within(chat).getByRole("button", { name: "Close chat" }));
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
