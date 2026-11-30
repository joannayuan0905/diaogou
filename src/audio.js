// 極簡 WebAudio：鐵鏈聲、筆的沙沙聲、日光燈嗡嗡聲。沒有配樂高潮，也沒有驚嚇音效。
let ac = null;
let hum = null;
let muted = false;

function ctx() {
  if (!ac) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  return ac;
}

function noise(a, dur, freq, q, gain) {
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  return src;
}

function clink(a, when, pitch) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = 'triangle';
  o.frequency.value = pitch;
  g.gain.setValueAtTime(0.12, when);
  g.gain.exponentialRampToValueAtTime(0.001, when + 0.25);
  o.connect(g).connect(a.destination);
  o.start(when);
  o.stop(when + 0.3);
}

export function sfx(name) {
  if (muted) return;
  const a = ctx();
  if (!a) return;
  const now = a.currentTime;
  if (name === 'chain') {
    for (let i = 0; i < 3; i++) clink(a, now + i * 0.11, 1900 - i * 260);
  } else if (name === 'rattle') {
    clink(a, now, 700);
    clink(a, now + 0.07, 820);
  } else if (name === 'scratch') {
    noise(a, 0.5, 3200, 2, 0.15).start(now);
  } else if (name === 'rip') {
    noise(a, 0.35, 1400, 1, 0.25).start(now);
  }
}

/** 日光燈的嗡嗡聲。只在守衛亭響。 */
export function setHum(on) {
  const a = ctx();
  if (!a) return;
  if (on && !hum && !muted) {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'sawtooth';
    o.frequency.value = 60;
    g.gain.value = 0.012;
    o.connect(g).connect(a.destination);
    o.start();
    hum = { o, g };
  } else if (!on && hum) {
    hum.o.stop();
    hum = null;
  }
}

export function toggleMute() {
  muted = !muted;
  if (muted) setHum(false);
  return muted;
}

export function resume() {
  ctx()?.resume?.();
}
