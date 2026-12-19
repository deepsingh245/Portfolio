import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  Bot,
  Loader2,
  MessageCircleMore,
  Orbit,
  Play,
  RefreshCw,
  Sparkles,
  Square,
  User2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { portfolioKnowledge } from "@/data/profile";
import { trimChatHistory } from "@/lib/chatbot";
import { cn } from "@/lib/utils";
import { createReplyVoice, type ReplyVoice } from "@/lib/reply-voice";
import type { ChatMessage, ChatResponseBody } from "@/types/chat";

type DisplayMessage = ChatMessage & {
  id: string;
  citations?: string[];
  /** Signed handle for this reply's spoken version; the server decides what gets spoken. */
  speechToken?: string;
};

type VoiceStatus = "idle" | "loading" | "playing" | "blocked" | "error" | "limited";

const voiceNotices: Record<VoiceStatus, string> = {
  idle: "",
  loading: "Preparing voice…",
  playing: "Speaking the reply.",
  blocked: "Your browser blocked autoplay. Use Play reply to listen.",
  error: "Voice is unavailable right now. The text answer is below.",
  limited: "Voice limit reached. Try again in a minute.",
};

const VOICE_STORAGE_KEY = "chatbot-voice";

const starterQuestions = portfolioKnowledge.faqSeeds.slice(0, 4);

const PortfolioChatbot = ({ defaultOpen = false }: { defaultOpen?: boolean } = {}) => {
  const reducedMotion = useReducedMotion() === true;
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUserMessage, setLastUserMessage] = useState<string | null>(null);
  const [voiceOn, setVoiceOn] = useState(() => {
    try {
      return localStorage.getItem(VOICE_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [voice, setVoice] = useState<{ messageId: string | null; status: VoiceStatus }>({
    messageId: null,
    status: "idle",
  });
  const listRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const voiceOnRef = useRef(voiceOn);
  const isOpenRef = useRef(false);
  const voiceRef = useRef<ReplyVoice | null>(null);
  const nextIdRef = useRef(0);

  const getVoice = useCallback(() => {
    if (!voiceRef.current) {
      voiceRef.current = createReplyVoice({
        onEnded: (messageId) =>
          setVoice((current) => (current.messageId === messageId ? { messageId, status: "idle" } : current)),
      });
    }
    return voiceRef.current;
  }, []);

  const stopVoice = useCallback(() => {
    voiceRef.current?.stop();
    setVoice({ messageId: null, status: "idle" });
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
    stopVoice();
    requestAnimationFrame(() => triggerRef.current?.querySelector("button")?.focus());
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector('[role="dialog"][aria-modal="true"]')) {
        event.preventDefault();
        closeChat();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeChat]);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  // Release the audio element and cached reply audio when the chatbot unmounts.
  useEffect(
    () => () => {
      voiceRef.current?.dispose();
      voiceRef.current = null;
    },
    []
  );

  useEffect(() => {
    voiceOnRef.current = voiceOn;
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, JSON.stringify(voiceOn));
    } catch (e) {
      console.error(e);
    }
  }, [voiceOn]);

  // Failures are announced briefly, then cleared. A blocked autoplay keeps its Play reply button.
  useEffect(() => {
    if (voice.status !== "error" && voice.status !== "limited") return;
    const timer = window.setTimeout(() => setVoice((current) => (current === voice ? { messageId: null, status: "idle" } : current)), 6000);
    return () => window.clearTimeout(timer);
  }, [voice]);

  const startPlayback = useCallback(
    async (messageId: string, token: string) => {
      setVoice({ messageId, status: "loading" });
      const result = await getVoice().play(messageId, token);
      if (result === "superseded") return;
      setVoice({ messageId, status: result });
    },
    [getVoice]
  );

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    if (next) {
      // This click is the user gesture that lets later replies autoplay.
      getVoice().prime();
    } else {
      stopVoice();
    }
  };

  const handleReplyVoice = (message: DisplayMessage) => {
    if (!message.speechToken) return;
    const active = voice.messageId === message.id && (voice.status === "playing" || voice.status === "loading");
    if (active) {
      stopVoice();
    } else {
      void startPlayback(message.id, message.speechToken);
    }
  };

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  const sendMessage = async (rawMessage: string) => {
    const content = rawMessage.trim();
    if (!content || isLoading) return;

    // A new question always cuts off whatever is still playing or loading.
    stopVoice();

    const nextMessages: DisplayMessage[] = [
      ...messages,
      { id: `m${++nextIdRef.current}`, role: "user", content },
    ];

    setMessages(nextMessages);
    setInput("");
    setError(null);
    setIsLoading(true);
    setLastUserMessage(content);

    try {
      const response = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: trimChatHistory(
            nextMessages.map(({ role, content: messageContent }) => ({
              role,
              content: messageContent,
            }))
          ),
          voice: voiceOn,
        }),
      });

      const payload = (await response.json()) as Partial<ChatResponseBody> & {
        error?: string;
      };

      if (!response.ok || !payload.reply) {
        throw new Error(
          payload.error || "The portfolio assistant is unavailable right now."
        );
      }

      const reply: DisplayMessage = {
        id: `m${++nextIdRef.current}`,
        role: "assistant",
        content: payload.reply,
        citations: payload.citations,
        speechToken: payload.speechToken,
      };
      setMessages([...nextMessages, reply]);

      // Only the latest reply autoplays, and only if voice is still on and the chat still open.
      // Voice problems never affect the text reply above.
      if (voiceOnRef.current && isOpenRef.current && reply.speechToken) {
        void startPlayback(reply.id, reply.speechToken);
      }
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The portfolio assistant is unavailable right now."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    await sendMessage(input);
  };

  const handleRetry = async () => {
    if (lastUserMessage) {
      await sendMessage(lastUserMessage);
    }
  };

  return (
    <>
      <div
        ref={triggerRef}
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+6rem)] right-4 lg:bottom-6 lg:right-6 z-[60]"
      >
        <Button
          type="button"
          aria-expanded={isOpen}
          aria-controls="portfolio-chat-panel"
          onClick={() => isOpen ? closeChat() : setIsOpen(true)}
          className={cn(
            "h-14 rounded-full px-5 shadow-2xl border backdrop-blur-md",
            "transition-[background-color,border-color,box-shadow] duration-[var(--studio-duration)]",
            isOpen
              ? "border-primary/40 bg-primary text-primary-foreground shadow-[0_18px_45px_rgba(99,102,241,0.35)]"
              : "border-primary/20 bg-background/95 text-foreground hover:bg-background"
          )}
        >
          <span className="flex items-center gap-2" aria-hidden="true">
            {isOpen ? <Orbit className="size-5" /> : <MessageCircleMore className="size-5" />}
          </span>
          <span className="font-semibold">
            {isOpen ? "Close chat" : "Ask about Me"}
          </span>
        </Button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            id="portfolio-chat-panel"
            role="region"
            aria-label="Ask about Me chat"
            className="fixed z-[70] left-4 right-4 bottom-[calc(env(safe-area-inset-bottom)+10rem)] md:left-auto md:right-6 md:w-[26rem] lg:bottom-24"
          >
            <Card className="flex h-[min(70dvh,42rem)] max-h-[calc(100dvh-11rem)] flex-col overflow-hidden border border-border/70 bg-background/95 backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.35)] rounded-lg lg:h-[min(78dvh,42rem)] lg:max-h-[calc(100dvh-7rem)]">
              <div className="shrink-0 border-b border-border/70 p-4 bg-gradient-to-r from-primary/10 via-background to-background">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">
                          My Portfolio Assistant
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={voiceOn ? "Turn voice off" : "Turn voice on"}
                      aria-pressed={voiceOn}
                      className={cn(
                        "rounded-full size-11 hover:bg-primary/10 text-muted-foreground hover:text-foreground",
                        voiceOn && "bg-primary/10 text-primary"
                      )}
                      onClick={toggleVoice}
                      title={voiceOn ? "Turn voice off" : "Turn voice on"}
                    >
                      {voiceOn ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Close chat"
                      className="rounded-full size-11"
                      onClick={closeChat}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p
                  role="status"
                  aria-live="polite"
                  className={cn("mt-2 text-xs text-muted-foreground", !voiceNotices[voice.status] && "sr-only")}
                >
                  {voiceNotices[voice.status]}
                </p>
              </div>

              <div
                ref={listRef}
                className="min-h-0 flex-1 overflow-y-auto p-4 space-y-4"
              >
                {messages.length === 0 ? (
                  <div className="space-y-4">
                    <div className="rounded-3xl border border-dashed border-border/70 bg-muted/25 p-4">
                      <div className="flex items-start gap-3">
                        <Sparkles className="w-4 h-4 mt-1 text-primary" />
                        <div className="space-y-2">
                          <p className="text-sm font-semibold">
                            Ask anything that helps you understand the profile
                            better
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {starterQuestions.map((question) => (
                        <button
                          key={question}
                          type="button"
                          onClick={() => void sendMessage(question)}
                          className="min-h-11 rounded-full border border-border bg-background px-3 py-2 text-left text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-primary/5"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((message, index) => (
                    <div
                      key={`${message.role}-${index}-${message.content.slice(0, 16)}`}
                      className={cn(
                        "flex",
                        message.role === "user" ? "justify-end" : "justify-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[88%] rounded-3xl border px-4 py-3 shadow-sm",
                          message.role === "user"
                            ? "bg-primary text-primary-foreground border-primary/30"
                            : "bg-muted/40 border-border/70"
                        )}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.2em] opacity-70">
                          <div className="flex items-center gap-2">
                            {message.role === "user" ? (
                              <User2 className="w-3 h-3" />
                            ) : (
                              <Bot className="w-3 h-3" />
                            )}
                            {message.role}
                          </div>
                          {message.role === "assistant" && message.speechToken && (() => {
                            const status = voice.messageId === message.id ? voice.status : "idle";
                            const active = status === "playing" || status === "loading";
                            const label = active ? "Stop voice" : "Play reply";
                            return (
                              <button
                                type="button"
                                onClick={() => handleReplyVoice(message)}
                                aria-label={label}
                                title={label}
                                className={cn(
                                  "flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                                  status === "blocked" && "bg-primary/10 px-3 text-xs font-semibold normal-case tracking-normal text-foreground"
                                )}
                              >
                                {status === "loading" ? (
                                  <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                                ) : active ? (
                                  <Square className="w-3 h-3" aria-hidden="true" />
                                ) : (
                                  <Play className="w-3 h-3" aria-hidden="true" />
                                )}
                                {status === "blocked" && <span>Play reply</span>}
                              </button>
                            );
                          })()}
                        </div>
                        {message.role === "assistant" ? (
                          <p className="text-sm leading-6 whitespace-pre-wrap">
                            {message.content}
                          </p>
                        ) : (
                          <p className="text-sm leading-6 whitespace-pre-wrap">
                            {message.content}
                          </p>
                        )}
                        {message.role === "assistant" &&
                          message.citations?.length ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {message.citations.map((citation) => (
                                <Badge
                                  key={citation}
                                  variant="secondary"
                                  className="text-[10px]"
                                >
                                  {citation}
                                </Badge>
                              ))}
                            </div>
                          ) : null}
                      </div>
                    </div>
                  ))
                )}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="max-w-[88%] rounded-3xl border border-border/70 bg-muted/40 px-4 py-3">
                      <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] opacity-70">
                        <Bot className="w-3 h-3" />
                        assistant
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Thinking through the portfolio...
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t border-border/70 p-4 space-y-3 bg-background/95">
                {error ? (
                  <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/5 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                    <span>{error}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="min-h-11 px-3"
                      onClick={() => void handleRetry()}
                      disabled={!lastUserMessage || isLoading}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Retry
                    </Button>
                  </div>
                ) : null}

                <div className="flex items-end gap-3">
                  <Textarea
                    ref={inputRef}
                    aria-label="Ask a question about the portfolio"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        void handleSubmit();
                      }
                    }}
                    placeholder="Ask about experience, projects, skills, or achievements..."
                    rows={3}
                    className="min-h-[88px] rounded-lg resize-none border-border/70 bg-background"
                  />
                  <Button
                    type="button"
                    size="icon"
                    aria-label="Send chat message"
                    className="h-12 w-12 rounded-full"
                    onClick={() => void handleSubmit()}
                    disabled={isLoading || !input.trim()}
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PortfolioChatbot;
