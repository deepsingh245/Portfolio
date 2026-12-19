export interface SynthesizedSpeech {
  audio: Buffer;
  contentType: "audio/mpeg";
}

export class TtsConfigError extends Error {}

export class TtsProviderError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}
