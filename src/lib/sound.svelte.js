// Short cheerful sounds (milestone 7), made on the spot with Web Audio, so there are no files
// to load. On unless turned off in the profile sheet; the choice is saved on this phone.
const KEY = 'sorted.sound';

function stored() {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export const sound = $state({ on: stored() });

export function setSound(on) {
  sound.on = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* private mode: just don't remember */
  }
  if (on) playTick();
}

let ctx;

/** Browsers only allow sound once a tap has woken it up, so call this right in the tap. */
function wake() {
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return null;
    // iPhone: follow the silent switch and play along with music instead of stopping it.
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    ctx = new Audio();
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}

/** notes: [frequency in Hz, start in seconds, length in seconds] */
function play(notes, volume = 0.12) {
  if (!sound.on) return;
  try {
    const audio = wake();
    if (!audio) return;
    for (const [freq, at, length] of notes) {
      const start = audio.currentTime + 0.01 + at;
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.type = 'triangle';
      tone.frequency.value = freq;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      tone.connect(gain).connect(audio.destination);
      tone.start(start);
      tone.stop(start + length + 0.02);
    }
  } catch (error) {
    console.error(error); // never let a sound get in the way of ticking
  }
}

/** One thing ticked: two quick notes up. */
export const playTick = () => play([[659, 0, 0.14], [988, 0.08, 0.24]]);

/** The whole day done, or a new level: a little fanfare. */
export const playFanfare = () => play([[523, 0, 0.2], [659, 0.11, 0.2], [784, 0.22, 0.2], [1047, 0.33, 0.6], [784, 0.33, 0.6]]);
