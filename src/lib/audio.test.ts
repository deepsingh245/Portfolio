import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { playHoverSound, speakText, stopSpeaking } from './audio';

describe('Audio Utilities', () => {
  let mockOscillator: any;
  let mockGainNode: any;
  let mockAudioContext: any;
  let mockSpeak: any;
  let mockCancel: any;

  class MockSpeechSynthesisUtterance {
    text: string;
    rate = 1.0;
    pitch = 1.0;
    volume = 1.0;
    onboundary: any = null;
    onend: any = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  beforeEach(() => {
    // Mock AudioContext
    mockOscillator = {
      type: 'sine',
      frequency: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };

    mockGainNode = {
      gain: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
      disconnect: vi.fn(),
    };

    mockAudioContext = {
      currentTime: 10,
      createOscillator: vi.fn(() => mockOscillator),
      createGain: vi.fn(() => mockGainNode),
      destination: {},
      state: 'running',
      resume: vi.fn().mockResolvedValue(undefined),
      close: vi.fn().mockResolvedValue(undefined),
    };

    window.AudioContext = vi.fn().mockImplementation(function() {
      return mockAudioContext;
    });

    // Mock SpeechSynthesis
    mockSpeak = vi.fn();
    mockCancel = vi.fn();

    window.speechSynthesis = {
      speak: mockSpeak,
      cancel: mockCancel,
      getVoices: vi.fn(() => []),
    } as any;

    window.SpeechSynthesisUtterance = MockSpeechSynthesisUtterance as any;
  });

  afterEach(() => {
    delete (window as any).AudioContext;
    delete (window as any).speechSynthesis;
    delete (window as any).SpeechSynthesisUtterance;
    vi.useRealTimers();
  });

  describe('playHoverSound', () => {
    it('creates audio context nodes and triggers playback', () => {
      playHoverSound();

      expect(window.AudioContext).toHaveBeenCalled();
      expect(mockAudioContext.createOscillator).toHaveBeenCalled();
      expect(mockAudioContext.createGain).toHaveBeenCalled();
      expect(mockOscillator.connect).toHaveBeenCalledWith(mockGainNode);
      expect(mockGainNode.connect).toHaveBeenCalledWith(mockAudioContext.destination);
      expect(mockOscillator.start).toHaveBeenCalled();
      expect(mockOscillator.stop).toHaveBeenCalled();
    });

    it('reuses one AudioContext across icon hovers', () => {
      playHoverSound();
      playHoverSound();
      expect(window.AudioContext).toHaveBeenCalledTimes(1);
      expect(mockAudioContext.createOscillator).toHaveBeenCalledTimes(2);
      expect(mockAudioContext.close).not.toHaveBeenCalled();
    });
  });

  describe('speakText', () => {
    it('cancels ongoing speech and triggers new synthesis', () => {
      const text = 'Hello world';
      const onEnd = vi.fn();
      const onBoundary = vi.fn();

      speakText(text, onBoundary, onEnd);

      expect(mockCancel).not.toHaveBeenCalled();
      expect(mockSpeak).toHaveBeenCalled();
    });

    it('cancels an active utterance before replacing it', () => {
      (window.speechSynthesis as any).speaking = true;
      speakText('Next reply');
      expect(mockCancel).toHaveBeenCalledOnce();
    });
  });

  describe('stopSpeaking', () => {
    it('calls cancel on speechSynthesis', () => {
      stopSpeaking();
      expect(mockCancel).toHaveBeenCalled();
    });
  });
});
