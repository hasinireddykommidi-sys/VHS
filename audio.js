// Gentle musical sonification shared by every visualizer.
// Sound is feedback, not a stream of distracting beeps.
let audioCtx = null;
let masterGain = null;

function getAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.055;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playRawTone(freq, duration = 85, wave = 'sine', peakGain = 0.09, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  const now = ctx.currentTime + delay;
  const dur = duration / 1000;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain), now + Math.min(.018, dur * .2));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + dur + .02);
}

function playToneForValue(value, min, max, opts = {}) {
  const style = window.dsaSoundStyle || 'playful';
  if (style === 'off') return;
  if (style === 'minimal') return;
  const { duration = style === 'playful' ? 72 : 95, wave = style === 'classic' ? 'triangle' : 'sine', loFreq = 196, hiFreq = 659 } = opts;
  const range = max - min || 1;
  const t = Math.max(0, Math.min(1, (value - min) / range));
  // Pentatonic spacing keeps adjacent values musical instead of alarm-like.
  const scale = [0, 2, 4, 7, 9, 12];
  const degree = scale[Math.min(scale.length - 1, Math.round(t * (scale.length - 1)))];
  const freq = Math.min(hiFreq, loFreq * Math.pow(2, degree / 12));
  playRawTone(freq, duration, wave, style === 'playful' ? 0.075 : 0.095);
}

function playChime(kind) {
  const style = window.dsaSoundStyle || 'playful';
  if (style === 'off') return;
  const chimes = style === 'playful' ? {
    found: [[523, 65], [659, 65], [784, 115]],
    done: [[523, 55], [659, 55], [784, 70], [988, 145]],
    swap: [[392, 48], [523, 62], [659, 78]],
    push: [[440, 55], [554, 72], [659, 88]],
    pop: [[659, 55], [554, 68], [440, 88]],
    notFound: [[330, 75], [247, 115]]
  } : {
    found: [[523, 85], [659, 105]],
    done: [[523, 70], [659, 70], [784, 125]],
    swap: [[440, 65], [554, 80]],
    push: [[440, 70], [660, 90]],
    pop: [[660, 70], [440, 90]],
    notFound: [[330, 90], [247, 130]]
  };
  const seq = chimes[kind];
  if (!seq) return;
  let offset = 0;
  seq.forEach(([freq, duration]) => {
    playRawTone(freq, duration, style === 'classic' ? 'triangle' : 'sine', style === 'playful' ? 0.075 : 0.095, offset / 1000);
    offset += duration * 0.78;
  });
}

function playStepSound(soundEnabled, soundSpec) {
  if (!soundEnabled || !soundSpec || (window.dsaSoundStyle || 'playful') === 'off') return;
  if (soundSpec.type === 'tone') {
    playToneForValue(soundSpec.value, soundSpec.min, soundSpec.max, soundSpec.opts || {});
  } else if (soundSpec.type === 'chime') {
    playChime(soundSpec.kind);
  }
}
