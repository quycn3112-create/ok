// Synthesized offline UI sound effects via Web Audio API
// Zero external asset latency, works 100% offline in Android WebView & browsers.

const SOUND_PREF_KEY = 'sotay_ui_sound_enabled';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function isUiSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    if (raw === null) return true;
    return raw !== '0';
  } catch {
    return true;
  }
}

export function setUiSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'triangle',
  endFreq?: number
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Ceremonial warm ascending chime when entering from the Welcome screen */
export function playEnterAppSound(): void {
  if (!isUiSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    playTone(ctx, 523.25, 0.0, 0.14, 0.13, 'triangle'); // C5
    playTone(ctx, 659.25, 0.06, 0.16, 0.14, 'triangle'); // E5
    playTone(ctx, 783.99, 0.12, 0.24, 0.15, 'sine'); // G5
  } catch {
    // ignore audio playback errors
  }
}

/** Tactile harmonic chime when tapping one of the 6 main function tiles */
export function playFunctionTileSound(tileIndex = 0): void {
  if (!isUiSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    // Subtle pentatonic pitch variation per function tile so each feels alive
    const baseNotes = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0];
    const base = baseNotes[tileIndex % baseNotes.length];
    // Crisp tactile click attack + warm resonant chime
    playTone(ctx, base * 0.75, 0.0, 0.055, 0.11, 'sine', base);
    playTone(ctx, base, 0.02, 0.16, 0.14, 'triangle');
    playTone(ctx, base * 1.5, 0.045, 0.15, 0.07, 'sine');
  } catch {
    // ignore
  }
}

/** Soft, clean descending click when navigating back */
export function playBackSound(): void {
  if (!isUiSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    playTone(ctx, 520, 0.0, 0.085, 0.09, 'sine', 370);
  } catch {
    // ignore
  }
}

/** Light crisp tap for secondary buttons / tabs / cards */
export function playTapSound(): void {
  if (!isUiSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    playTone(ctx, 640, 0.0, 0.07, 0.08, 'triangle', 760);
  } catch {
    // ignore
  }
}
