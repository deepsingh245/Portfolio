import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const voiceMock = vi.hoisted(() => ({
  play: vi.fn(),
  stop: vi.fn(),
  prime: vi.fn(),
  dispose: vi.fn(),
}));

vi.mock("@/lib/reply-voice", () => ({ createReplyVoice: () => voiceMock }));

import PortfolioChatbot from "./PortfolioChatbot";

const chatReply = (extra: Record<string, unknown> = {}) => ({
  ok: true,
  json: async () => ({ reply: "I build frontend and full-stack products.", citations: [], ...extra }),
});

const openChat = () => {
  fireEvent.click(screen.getByRole("button", { name: "Ask about Me" }));
  return screen.getByRole("region", { name: "Ask about Me chat" });
};

const ask = (chat: HTMLElement, question: string) => {
  fireEvent.change(within(chat).getByRole("textbox", { name: "Ask a question about the portfolio" }), {
    target: { value: question },
  });
  fireEvent.click(within(chat).getByRole("button", { name: "Send chat message" }));
};

beforeEach(() => {
  voiceMock.play.mockReset().mockResolvedValue("playing");
  voiceMock.stop.mockReset();
  voiceMock.prime.mockReset();
  voiceMock.dispose.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.removeItem("chatbot-voice");
});

describe("Ask about Me", () => {
  it("opens, sends a portfolio question, shows the reply, and restores trigger focus", async () => {
    const fetchMock = vi.fn().mockResolvedValue(chatReply());
    vi.stubGlobal("fetch", fetchMock);

    render(<PortfolioChatbot />);
    const trigger = screen.getByRole("button", { name: "Ask about Me" });
    const chat = openChat();
    ask(chat, "What do you build?");

    await waitFor(() => expect(chat).toHaveTextContent("I build frontend and full-stack products."));
    expect(fetchMock).toHaveBeenCalledWith("/.netlify/functions/chat", expect.objectContaining({ method: "POST" }));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).messages).toEqual([
      { role: "user", content: "What do you build?" },
    ]);

    fireEvent.click(within(chat).getByRole("button", { name: "Close chat" }));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  describe("voice", () => {
    it("starts with voice off: no voice request, no playback", async () => {
      const fetchMock = vi.fn().mockResolvedValue(chatReply({ speechToken: "tok-1" }));
      vi.stubGlobal("fetch", fetchMock);

      render(<PortfolioChatbot />);
      const chat = openChat();
      expect(within(chat).getByRole("button", { name: "Turn voice on" })).toHaveAttribute("aria-pressed", "false");
      ask(chat, "What do you build?");

      await waitFor(() => expect(chat).toHaveTextContent("I build frontend"));
      expect(JSON.parse(fetchMock.mock.calls[0][1].body).voice).toBe(false);
      expect(voiceMock.play).not.toHaveBeenCalled();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("speaks the reply automatically when voice is on", async () => {
      const fetchMock = vi.fn().mockResolvedValue(chatReply({ speechToken: "tok-1" }));
      vi.stubGlobal("fetch", fetchMock);

      render(<PortfolioChatbot />);
      const chat = openChat();
      fireEvent.click(within(chat).getByRole("button", { name: "Turn voice on" }));
      expect(voiceMock.prime).toHaveBeenCalled();
      expect(within(chat).getByRole("button", { name: "Turn voice off" })).toHaveAttribute("aria-pressed", "true");

      ask(chat, "What do you build?");
      await waitFor(() => expect(voiceMock.play).toHaveBeenCalledWith(expect.any(String), "tok-1"));
      expect(JSON.parse(fetchMock.mock.calls[0][1].body).voice).toBe(true);
      await waitFor(() => expect(within(chat).getByRole("status")).toHaveTextContent("Speaking the reply."));
    });

    it("offers a Play reply button when autoplay is blocked and plays on click", async () => {
      voiceMock.play.mockResolvedValueOnce("blocked").mockResolvedValue("playing");
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(chatReply({ speechToken: "tok-1" })));

      render(<PortfolioChatbot />);
      const chat = openChat();
      fireEvent.click(within(chat).getByRole("button", { name: "Turn voice on" }));
      ask(chat, "What do you build?");

      const playButton = await within(chat).findByRole("button", { name: "Play reply" });
      expect(playButton).toHaveTextContent("Play reply");
      expect(within(chat).getByRole("status")).toHaveTextContent("blocked autoplay");

      fireEvent.click(playButton);
      await waitFor(() => expect(voiceMock.play).toHaveBeenCalledTimes(2));
      expect(voiceMock.play.mock.calls[1]).toEqual(voiceMock.play.mock.calls[0]);
    });

    it("keeps the text answer and shows a brief status when speech fails", async () => {
      voiceMock.play.mockResolvedValue("error");
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(chatReply({ speechToken: "tok-1" })));

      render(<PortfolioChatbot />);
      const chat = openChat();
      fireEvent.click(within(chat).getByRole("button", { name: "Turn voice on" }));
      ask(chat, "What do you build?");

      await waitFor(() => expect(within(chat).getByRole("status")).toHaveTextContent("Voice is unavailable"));
      expect(chat).toHaveTextContent("I build frontend and full-stack products.");
      expect(within(chat).queryByRole("alert")).not.toBeInTheDocument();
    });

    it("stops playback when voice is turned off, a new question is sent, or the chat closes", async () => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(chatReply({ speechToken: "tok-1" })));

      render(<PortfolioChatbot />);
      const chat = openChat();
      fireEvent.click(within(chat).getByRole("button", { name: "Turn voice on" }));
      ask(chat, "First question");
      await waitFor(() => expect(voiceMock.play).toHaveBeenCalledTimes(1));

      voiceMock.stop.mockClear();
      ask(chat, "Second question");
      expect(voiceMock.stop).toHaveBeenCalled();
      await waitFor(() => expect(voiceMock.play).toHaveBeenCalledTimes(2));

      voiceMock.stop.mockClear();
      fireEvent.click(within(chat).getByRole("button", { name: "Turn voice off" }));
      expect(voiceMock.stop).toHaveBeenCalled();
      expect(within(chat).getByRole("button", { name: "Turn voice on" })).toBeInTheDocument();

      fireEvent.click(within(chat).getByRole("button", { name: "Turn voice on" }));
      voiceMock.stop.mockClear();
      fireEvent.click(within(chat).getByRole("button", { name: "Close chat" }));
      expect(voiceMock.stop).toHaveBeenCalled();
    });

    it("does not offer voice playback when the server issued no speech token", async () => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(chatReply()));

      render(<PortfolioChatbot />);
      const chat = openChat();
      fireEvent.click(within(chat).getByRole("button", { name: "Turn voice on" }));
      ask(chat, "What do you build?");

      await waitFor(() => expect(chat).toHaveTextContent("I build frontend"));
      expect(voiceMock.play).not.toHaveBeenCalled();
      expect(within(chat).queryByRole("button", { name: "Play reply" })).not.toBeInTheDocument();
    });
  });
});
