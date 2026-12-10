import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  Bot,
  Loader2,
  MessageCircleMore,
  Orbit,
  RefreshCw,
  Sparkles,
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
import { prepareSpeech, speakText, stopSpeaking } from "@/lib/audio";
import SpokenText from "./SpokenText";
import type { ChatMessage, ChatResponseBody } from "@/types/chat";

type DisplayMessage = ChatMessage & {
  citations?: string[];
};

const starterQuestions = portfolioKnowledge.faqSeeds.slice(0, 4);

const PortfolioChatbot = () => {
  const reducedMotion = useReducedMotion() === true;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUserMessage, setLastUserMessage] = useState<string | null>(null);
  const [currentCharIndex, setCurrentCharIndex] = useState(-1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(() => {
    try {
      const stored = localStorage.getItem("chatbot-muted");
      return stored ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });
  const listRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isMutedRef = useRef(isMuted);

  const closeChat = useCallback(() => {
    setIsOpen(false);
    stopSpeaking();
    setIsSpeaking(false);
    setSpeakingMessageIndex(null);
    setCurrentCharIndex(-1);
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
    if (isOpen) prepareSpeech();
    return () => {
      stopSpeaking();
    };
  }, [isOpen]);

  useEffect(() => {
    isMutedRef.current = isMuted;
    try {
      localStorage.setItem("chatbot-muted", JSON.stringify(isMuted));
    } catch (e) {
      console.error(e);
    }
    if (isMuted) {
      stopSpeaking();
      setIsSpeaking(false);
      setSpeakingMessageIndex(null);
      setCurrentCharIndex(-1);
    }
  }, [isMuted]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  const sendMessage = async (rawMessage: string) => {
    const content = rawMessage.trim();
    if (!content || isLoading) return;

    stopSpeaking();
    setIsSpeaking(false);
    setSpeakingMessageIndex(null);
    setCurrentCharIndex(-1);

    const nextMessages: DisplayMessage[] = [
      ...messages,
      { role: "user", content },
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

      const newMessages: DisplayMessage[] = [
        ...nextMessages,
        {
          role: "assistant",
          content: payload.reply,
          citations: payload.citations,
        },
      ];
      setMessages(newMessages);

      // Speech is a side effect, so start it once after updating the reply.
      if (!isMutedRef.current) {
        const messageIndex = newMessages.length - 1;
        setSpeakingMessageIndex(messageIndex);
        setIsSpeaking(true);
        setCurrentCharIndex(0);
        const utterance = speakText(
          payload.reply,
          (event) => setCurrentCharIndex(event.charIndex),
          () => {
            setIsSpeaking(false);
            setSpeakingMessageIndex(null);
            setCurrentCharIndex(-1);
          }
        );
        if (!utterance) {
          setIsSpeaking(false);
          setSpeakingMessageIndex(null);
        }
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
                      aria-label={isMuted ? "Unmute AI voice" : "Mute AI voice"}
                      className="rounded-full size-11 hover:bg-primary/10 text-muted-foreground hover:text-foreground"
                      onClick={() => setIsMuted((prev: boolean) => !prev)}
                      title={isMuted ? "Unmute AI voice" : "Mute AI voice"}
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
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
                          {message.role === "assistant" && (
                            <button
                              type="button"
                              onClick={() => {
                                if (isSpeaking && speakingMessageIndex === index) {
                                  stopSpeaking();
                                  setIsSpeaking(false);
                                  setSpeakingMessageIndex(null);
                                  setCurrentCharIndex(-1);
                                } else {
                                  stopSpeaking();
                                  setSpeakingMessageIndex(index);
                                  setIsSpeaking(true);
                                  setCurrentCharIndex(0);
                                  const utterance = speakText(
                                    message.content,
                                    (event) => {
                                      setCurrentCharIndex(event.charIndex);
                                    },
                                    () => {
                                      setIsSpeaking(false);
                                      setSpeakingMessageIndex(null);
                                      setCurrentCharIndex(-1);
                                    }
                                  );
                                  if (!utterance) {
                                    setIsSpeaking(false);
                                    setSpeakingMessageIndex(null);
                                  }
                                }
                              }}
                              aria-label={isSpeaking && speakingMessageIndex === index ? "Stop voice" : "Play voice"}
                              className="flex size-11 items-center justify-center rounded-full hover:bg-primary/10 transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
                              title={isSpeaking && speakingMessageIndex === index ? "Stop voice" : "Play voice"}
                            >
                              {isSpeaking && speakingMessageIndex === index ? (
                                <VolumeX className="w-3 h-3" />
                              ) : (
                                <Volume2 className="w-3 h-3" />
                              )}
                            </button>
                          )}
                        </div>
                        {message.role === "assistant" ? (
                          <SpokenText
                            text={message.content}
                            isSpeaking={isSpeaking && speakingMessageIndex === index}
                            currentCharIndex={isSpeaking && speakingMessageIndex === index ? currentCharIndex : -1}
                            className="text-sm leading-6"
                          />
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
