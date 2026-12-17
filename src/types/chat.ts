export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequestBody {
  messages: ChatMessage[];
  /** The visitor has Voice On, so the reply also needs a short spoken version. */
  voice?: boolean;
}

export interface ChatResponseBody {
  reply: string;
  citations?: string[];
  suggestedQuestions?: string[];
  /** Opaque, signed handle for this reply's spoken version. Absent when voice is not configured. */
  speechToken?: string;
}
