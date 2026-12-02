// Звук для «Break the Ice» на Web Audio. Каждый файл необязателен: нет файла — нет этого звука, игра работает.

const BASE = "/advent/sounds/";
// Звон после раскола (ice-reveal) убран по просьбе Ксении 16.11.2026: календарь не должен звенеть. Файл лежит в public/advent/sounds/.
const FILES = ["ice-tap-1", "ice-tap-2", "ice-crack-1", "ice-crack-2", "ice-shatter", "ice-freeze"] as const;
type Name = (typeof FILES)[number];
type Group = "tap" | "crack";
const GROUPS: Record<Group, Name[]> = { tap: ["ice-tap-1", "ice-tap-2"], crack: ["ice-crack-1", "ice-crack-2"] };

type AudioWindow = {
  AudioContext?: typeof AudioContext;
  OfflineAudioContext?: typeof OfflineAudioContext;
  webkitAudioContext?: typeof AudioContext;
  webkitOfflineAudioContext?: typeof OfflineAudioContext;
};

const rand = (spread: number) => (Math.random() * 2 - 1) * spread;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Старый Safari умеет decodeAudioData только с колбэками, поэтому поддерживаем оба вида. */
function decode(ctx: BaseAudioContext, data: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise((resolve, reject) => {
    const result = ctx.decodeAudioData(data, resolve, reject) as Promise<AudioBuffer> | undefined;
    if (result && typeof result.then === "function") result.then(resolve, reject);
  });
}

export class IceAudio {
  enabled = true;
  private buffers = new Map<Name, AudioBuffer>();
  private last = new Map<Group, Name>();
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private closed = false;

  /** Загружаем и декодируем заранее, без жеста: OfflineAudioContext не требует разрешения на звук. */
  load() {
    const w = window as unknown as AudioWindow;
    const Offline = w.OfflineAudioContext ?? w.webkitOfflineAudioContext;
    if (!Offline || typeof fetch !== "function") return;
    let decoder: OfflineAudioContext;
    try {
      decoder = new Offline(2, 1, 44100);
    } catch {
      return;
    }
    for (const name of FILES) {
      fetch(`${BASE}${name}.mp3`)
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
        .then((data) => decode(decoder, data))
        .then((buffer) => { if (!this.closed) this.buffers.set(name, buffer); })
        .catch(() => { /* файла нет или он битый: этот звук просто пропускаем */ });
    }
  }

  /** Вызывается внутри жеста (pointerdown, keydown, click): создает или будит AudioContext. */
  unlock() {
    if (this.closed || !this.enabled) return;
    try {
      if (!this.ctx) {
        const w = window as unknown as AudioWindow;
        const Ctor = w.AudioContext ?? w.webkitAudioContext;
        if (!Ctor) return;
        const ctx = new Ctor({ latencyHint: "interactive" });
        // Общий запас по громкости и мягкий ограничитель: сумма слоев не уходит в перегруз.
        const out = ctx.createGain();
        out.gain.value = 0.8;
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -8;
        limiter.knee.value = 4;
        limiter.ratio.value = 12;
        limiter.attack.value = 0.002;
        limiter.release.value = 0.12;
        out.connect(limiter);
        limiter.connect(ctx.destination);
        this.ctx = ctx;
        this.out = out;
        // iOS открывает звук только после того, как в жесте что-то прозвучало: тихий пустой буфер.
        const silent = ctx.createBufferSource();
        silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
        silent.connect(ctx.destination);
        silent.start();
      }
      const ctx = this.ctx;
      if (ctx && ctx.state === "suspended") void ctx.resume().catch(() => {});
    } catch {
      /* без звука */
    }
  }

  /** Удар номер k (1–4). pan от -0.2 до 0.2, по месту касания. */
  hit(k: number, pan: number) {
    if (k === 1) this.playGroup("tap", 1.15, 0.5, pan);
    else if (k === 2) this.playGroup("tap", 1.05, 0.6, pan);
    else if (k === 3) this.playGroup("crack", 0.92, 0.75, pan);
    else {
      this.play("ice-shatter", 1, 0.9, pan);
      this.playGroup("crack", 0.97, 0.5, pan);
      this.thump();
    }
  }

  freeze() {
    this.play("ice-freeze", 1, 0.5, 0);
  }

  close() {
    this.closed = true;
    const ctx = this.ctx;
    this.ctx = null;
    this.out = null;
    if (ctx) void ctx.close().catch(() => {});
  }

  /** Вариант из группы, но не тот же, что прозвучал в прошлый раз. */
  private playGroup(group: Group, rate: number, gain: number, pan: number) {
    const options = GROUPS[group].filter((n) => this.buffers.has(n));
    if (!options.length) return;
    const last = this.last.get(group);
    const pool = options.length > 1 ? options.filter((n) => n !== last) : options;
    const name = pool[Math.floor(Math.random() * pool.length)];
    this.last.set(group, name);
    this.play(name, rate, gain, pan);
  }

  private play(name: Name, rate: number, gain: number, pan: number, delay = 0) {
    const ctx = this.ctx, out = this.out, buffer = this.buffers.get(name);
    if (!this.enabled || !ctx || !out || !buffer) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      // Каждый раз чуть иначе: ±6% скорости, ±1,5 дБ громкости.
      src.playbackRate.value = rate * (1 + rand(0.06));
      const g = ctx.createGain();
      g.gain.value = gain * Math.pow(10, rand(1.5) / 20);
      src.connect(g);
      if (typeof ctx.createStereoPanner === "function") {
        const p = ctx.createStereoPanner();
        p.pan.value = clamp(pan + rand(0.03), -0.2, 0.2);
        g.connect(p);
        p.connect(out);
      } else {
        g.connect(out);
      }
      src.start(ctx.currentTime + delay);
    } catch {
      /* без звука */
    }
  }

  /** Короткий низкий удар под раскол: синус 60–80 Гц, около 120 мс, тихо. */
  private thump() {
    const ctx = this.ctx, out = this.out;
    if (!this.enabled || !ctx || !out) return;
    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(80, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.12);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.15);
    } catch {
      /* без звука */
    }
  }
}
