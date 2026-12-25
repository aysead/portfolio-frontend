/** Small synthesised sound effects, so no audio files are needed. */
export type Material = "wood" | "ceramic" | "ball" | "soft" | "metal";

export function createSound() {
  let ctx: AudioContext | null = null;
  let noise: AudioBuffer | null = null;
  let muted = false;
  const last: Partial<Record<Material, number>> = {};

  /** Must be called from a user gesture at least once. */
  const unlock = () => {
    try {
      ctx ??= new AudioContext();
      if (ctx.state === "suspended") void ctx.resume();
    } catch { /* audio is optional */ }
  };

  const tone = (type: OscillatorType, from: number, to: number, gain: number, length: number, delay = 0) => {
    if (!ctx || muted) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length);
  };

  const thud = (frequency: number, gain: number, length: number) => {
    if (!ctx || muted) return;
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    }
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    source.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    amp.gain.value = gain;
    source.connect(filter).connect(amp).connect(ctx.destination);
    source.start();
    source.stop(ctx.currentTime + length);
  };

  return {
    unlock,
    hit(material: Material, speed: number) {
      if (!ctx || speed < 1.2) return;
      const now = ctx.currentTime;
      if (now - (last[material] ?? -1) < 0.06) return;
      last[material] = now;
      const v = Math.min(speed / 9, 1);
      const pitch = 0.9 + Math.random() * 0.2;
      if (material === "wood") { thud(700 * pitch, 0.9 * v, 0.14); tone("triangle", 190 * pitch, 120, 0.16 * v, 0.1); }
      else if (material === "ceramic") { tone("sine", 1900 * pitch, 1750, 0.09 * v, 0.22); tone("sine", 2870 * pitch, 2700, 0.05 * v, 0.16); thud(2400, 0.3 * v, 0.05); }
      else if (material === "ball") { tone("sine", 230 * pitch, 75, 0.35 * v, 0.2); }
      else if (material === "metal") { tone("square", 640 * pitch, 610, 0.05 * v, 0.3); tone("sine", 1310 * pitch, 1280, 0.08 * v, 0.45); }
      else { thud(260 * pitch, 0.9 * v, 0.18); }
    },
    meow() {
      tone("sawtooth", 520, 800, 0.07, 0.18);
      tone("sawtooth", 800, 400, 0.08, 0.4, 0.17);
    },
    chime() { [660, 880, 1320].forEach((f, i) => tone("sine", f, f, 0.12, 0.5, i * 0.12)); },
    jump() { tone("sine", 260, 520, 0.08, 0.14); },
    toggle() { muted = !muted; return muted; },
    dispose() { void ctx?.close(); ctx = null; },
  };
}
