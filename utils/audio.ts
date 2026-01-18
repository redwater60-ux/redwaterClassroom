
let audioCtx: AudioContext | null = null;

const getAudioCtx = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

const playTone = (freq: number, type: OscillatorType, duration: number, volume: number = 0.1) => {
  try {
    const ctx = getAudioCtx();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn("Audio playback failed:", e);
  }
};

export const sounds = {
  tick: () => playTone(800, 'sine', 0.1, 0.05),
  win: () => {
    playTone(523.25, 'triangle', 0.2, 0.15); // C5
    setTimeout(() => playTone(659.25, 'triangle', 0.2, 0.15), 100); // E5
    setTimeout(() => playTone(783.99, 'triangle', 0.4, 0.2), 200); // G5
  },
  click: () => playTone(400, 'square', 0.05, 0.1),
  group: () => playTone(300, 'sawtooth', 0.3, 0.1)
};
