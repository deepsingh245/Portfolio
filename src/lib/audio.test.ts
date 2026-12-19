import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { playHoverSound } from './audio';

describe('Audio Utilities', () => {
  let mockOscillator: any;
  let mockGainNode: any;
  let mockAudioContext: any;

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
  });

  afterEach(() => {
    delete (window as any).AudioContext;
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
});
