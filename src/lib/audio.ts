let hoverAudioContext: AudioContext | null = null;
let hoverAudioConstructor: typeof AudioContext | null = null;
let hoverPreparationScheduled = false;

const getHoverAudioContext = () => {
  const AudioContextConstructor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextConstructor) return null;

  if (
    !hoverAudioContext ||
    hoverAudioContext.state === "closed" ||
    hoverAudioConstructor !== AudioContextConstructor
  ) {
    hoverAudioContext = new AudioContextConstructor();
    hoverAudioConstructor = AudioContextConstructor;
  }
  return hoverAudioContext;
};

/** Set up the audio device while the page is idle, before a dock hover. */
export const prepareHoverSound = () => {
  if (hoverAudioContext || hoverPreparationScheduled) return;
  hoverPreparationScheduled = true;
  const prepare = () => {
    hoverPreparationScheduled = false;
    try {
      getHoverAudioContext();
    } catch {
      // The dock remains usable when audio is unavailable.
    }
  };
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(prepare, { timeout: 1500 });
  } else {
    globalThis.setTimeout(prepare, 250);
  }
};

/** Reuse the audio device instead of opening and closing it for every icon. */
export const playHoverSound = () => {
  try {
    const audioContext = getHoverAudioContext();
    if (!audioContext) return;
    if (audioContext.state === "suspended") {
      void audioContext.resume().catch(() => undefined);
    }
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "sine";
    // Start at a low frequency and ramp up slightly for a "pop" feel
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.05);

    gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.05);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.onended = () => {
      oscillator.disconnect();
      gainNode.disconnect();
    };
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.05);
  } catch (error) {
    console.error("Failed to play sound:", error);
  }
};
