// Synthesized sound for VEILWARDEN: every bleep is made by WebAudio at
// run time. No audio files, no network. M toggles mute.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gainValue, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(gainValue, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    unlock() {
      ensure();
    },
    thrust() {
      tone(90, 0.08, 'sawtooth', 0.03, 70);
    },
    scanTick() {
      tone(880, 0.05, 'sine', 0.04);
    },
    scanDone() {
      tone(520, 0.12, 'sine', 0.06, 1040);
    },
    pickup() {
      tone(660, 0.09, 'triangle', 0.06, 990);
    },
    core() {
      tone(440, 0.16, 'triangle', 0.07, 1320);
    },
    hit() {
      tone(160, 0.18, 'square', 0.07, 60);
    },
    dock() {
      tone(392, 0.14, 'sine', 0.06, 784);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sine', 0.06), i * 130));
    },
    lose() {
      tone(220, 0.5, 'sawtooth', 0.06, 55);
    },
  };
}
