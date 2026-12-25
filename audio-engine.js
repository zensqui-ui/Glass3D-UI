// Unwritten Itinerary — audio-engine.js (v3 — Default ON, Calm 50% Quieter Volume)
// Realistic multi-layered acoustic 5-biome soundscape with stereo panning & procedural reverb.
// Sound defaults to ON for everyone (respects explicit user mute in localStorage).
// Plug real field recordings into CUSTOM_MEDIA_CONFIG.audioUrls to override any biome.

export const CUSTOM_MEDIA_CONFIG = {
  audioUrls: {
    neithal: "",  // e.g. "assets/ocean-waves.mp3"
    marutham: "", // e.g. "assets/river-stream.mp3"
    paalai: "",   // e.g. "assets/desert-wind.mp3"
    mullai: "",   // e.g. "assets/forest-waterfall.mp3"
    kurinji: ""   // e.g. "assets/everest-bells.mp3"
  }
};

const MUTE_KEY = "uw_sound_muted";

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.dryBus = null;
    this.reverbBus = null;
    this.analyser = null;
    // DEFAULT ON unless the user explicitly turned sound OFF earlier
    this.enabled = localStorage.getItem(MUTE_KEY) !== "1";
    this.pageSilent = false;
    this.unlocked = false;
    this.volume = 0.20;
    this.biomeGains = [];
    this.customAudioEls = {};
    this.timers = [];
    this.progress = 0;
    this.freqData = new Uint8Array(64);
    this.bands = new Float32Array(6);
    this.onStateChange = () => {};
    this.pinkBuf = null;
    this.brownBuf = null;
    this.whiteBuf = null;
  }

  // Attempt immediate start; if browser blocks autoplay before gesture, unlock silently on first input
  initAutoPlay(onStateChange) {
    if (onStateChange) this.onStateChange = onStateChange;
    if (!this.enabled) {
      this.onStateChange({ enabled: false, unlocked: false });
      return;
    }
    this.tryUnlock();
    const unlockEvents = ["pointerdown", "pointermove", "touchstart", "keydown", "wheel", "scroll"];
    const handler = () => {
      if (this.enabled && !this.unlocked) {
        this.tryUnlock();
      }
      if (this.unlocked || !this.enabled) {
        unlockEvents.forEach((ev) => window.removeEventListener(ev, handler, true));
      }
    };
    unlockEvents.forEach((ev) => window.addEventListener(ev, handler, { capture: true, passive: true }));
  }

  tryUnlock() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const finish = () => {
      if (ctx.state === "running") {
        this.unlocked = true;
        const now = ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(this.pageSilent ? 0 : this.volume, now, 0.45);
        this.setProgress(this.progress);
        Object.values(this.customAudioEls).forEach((el) => el.play().catch(() => {}));
        this.startEventSchedulers();
      }
      this.onStateChange({ enabled: this.enabled, unlocked: this.unlocked });
    };
    if (ctx.state === "suspended") {
      ctx.resume().then(finish).catch(() => this.onStateChange({ enabled: this.enabled, unlocked: false }));
    } else {
      finish();
    }
  }

  ensureCtx() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;

    // Gentle soft compressor keeps layered waves/waterfall/bowls smooth and natural
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 24;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.04;
    comp.release.value = 0.35;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 128;

    this.dryBus = ctx.createGain();
    this.dryBus.gain.value = 0.9;

    // Spacious procedural valley/coastal impulse reverb for organic depth
    const convolver = ctx.createConvolver();
    convolver.buffer = this.createImpulseResponse(3.4, 2.6);
    this.reverbBus = ctx.createGain();
    this.reverbBus.gain.value = 0.42;

    this.dryBus.connect(comp);
    this.reverbBus.connect(convolver);
    convolver.connect(comp);
    comp.connect(this.master);
    this.master.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    this.pinkBuf = this.createNoiseBuffer(7, "pink");
    this.brownBuf = this.createNoiseBuffer(7, "brown");
    this.whiteBuf = this.createNoiseBuffer(5, "white");

    this.buildContinuousBiomes();
    return ctx;
  }

  createImpulseResponse(duration = 3.2, decay = 2.4) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * duration);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        // Subtle early reflection smoothing
        data[i] = (Math.random() * 2 - 1) * env * (i < 400 ? i / 400 : 1);
      }
    }
    return ir;
  }

  createNoiseBuffer(seconds = 6, type = "pink") {
    const ctx = this.ctx;
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, lastOut = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (type === "white") {
          data[i] = w * 0.65;
        } else if (type === "brown") {
          lastOut = (lastOut + 0.02 * w) / 1.02;
          data[i] = lastOut * 3.4;
        } else {
          // True Paul Kellet pink noise filter for natural acoustic warmth
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.12;
          b6 = w * 0.115926;
        }
      }
      // Crossfade loop ends smoothly to avoid any audible seam
      const fade = Math.min(8000, Math.floor(len * 0.08));
      for (let i = 0; i < fade; i++) {
        const a = i / fade;
        data[i] = data[i] * a + data[len - fade + i] * (1 - a);
      }
    }
    return buf;
  }

  addNoiseLayer(targetGain, buf, filterType, freq, q, gainAmt, pan = 0, lfoFreq = 0, lfoDepth = 0, wetSend = 0.12) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;

    const g = ctx.createGain();
    g.gain.value = gainAmt;

    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panner) panner.pan.value = pan;

    if (lfoFreq > 0) {
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = lfoFreq;
      const lg = ctx.createGain();
      lg.gain.value = lfoDepth;
      lfo.connect(lg);
      lg.connect(filter.frequency);
      lfo.start();
    }

    src.connect(filter);
    filter.connect(g);
    if (panner) {
      g.connect(panner);
      panner.connect(targetGain);
    } else {
      g.connect(targetGain);
    }

    if (wetSend > 0) {
      const send = ctx.createGain();
      send.gain.value = wetSend;
      g.connect(send);
      send.connect(this.reverbBus);
    }
    src.start(Math.random() * 2.5);
    return { src, filter, g };
  }

  buildContinuousBiomes() {
    const ctx = this.ctx;
    const makeBiomeBus = () => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(this.dryBus);
      return g;
    };

    // 0: NEITHAL (Ocean — deep ocean tide bed; individual curling wave crashes fire via scheduler!)
    const b0 = makeBiomeBus();
    this.addNoiseLayer(b0, this.brownBuf, "lowpass", 150, 0.7, 0.42, -0.15, 0.08, 45, 0.14);
    this.addNoiseLayer(b0, this.pinkBuf, "bandpass", 440, 0.65, 0.24, 0.2, 0.11, 140, 0.18);
    this.addNoiseLayer(b0, this.pinkBuf, "highpass", 1800, 0.5, 0.055, 0.0, 0.14, 480, 0.22);

    // 1: MARUTHAM (River & Paddy — stereo rushing water bed + warm breeze; bubbles & koel fire via scheduler!)
    const b1 = makeBiomeBus();
    this.addNoiseLayer(b1, this.pinkBuf, "bandpass", 360, 0.7, 0.26, -0.35, 0.19, 95, 0.16);
    this.addNoiseLayer(b1, this.pinkBuf, "bandpass", 1250, 0.85, 0.22, 0.35, 0.41, 310, 0.20);
    this.addNoiseLayer(b1, this.whiteBuf, "highpass", 3200, 0.6, 0.035, 0.0, 0.23, 620, 0.24);

    // 2: PAALAI (Desert & Dryland — wide howling stereo dunes + dry sand whisper!)
    const b2 = makeBiomeBus();
    this.addNoiseLayer(b2, this.pinkBuf, "bandpass", 290, 4.4, 0.34, -0.45, 0.09, 135, 0.28);
    this.addNoiseLayer(b2, this.pinkBuf, "bandpass", 460, 5.2, 0.24, 0.45, 0.13, 185, 0.32);
    this.addNoiseLayer(b2, this.whiteBuf, "bandpass", 3900, 1.4, 0.04, 0.1, 0.21, 950, 0.18);

    // 3: MULLAI (Authentic Multi-Band Waterfall — deep plunge rumble + rushing curtain + mist spray + stereo shimmer!)
    const b3 = makeBiomeBus();
    this.addNoiseLayer(b3, this.brownBuf, "lowpass", 140, 0.65, 0.58, 0.0, 0.14, 28, 0.34);
    this.addNoiseLayer(b3, this.pinkBuf, "bandpass", 520, 0.45, 0.42, -0.28, 0.22, 95, 0.38);
    this.addNoiseLayer(b3, this.pinkBuf, "bandpass", 1450, 0.50, 0.32, 0.28, 0.31, 180, 0.40);
    this.addNoiseLayer(b3, this.whiteBuf, "bandpass", 3400, 0.65, 0.14, 0.0, 0.26, 520, 0.34);
    this.addNoiseLayer(b3, this.whiteBuf, "highpass", 5400, 0.55, 0.055, 0.15, 0.19, 600, 0.26);

    // 4: KURINJI (Everest 8,849m — thin ridge whistling wind + snow drift; singing bowls echo into reverb!)
    const b4 = makeBiomeBus();
    this.addNoiseLayer(b4, this.brownBuf, "lowpass", 180, 0.8, 0.28, -0.2, 0.09, 60, 0.35);
    this.addNoiseLayer(b4, this.pinkBuf, "bandpass", 620, 4.8, 0.22, 0.4, 0.14, 290, 0.48);
    this.addNoiseLayer(b4, this.pinkBuf, "bandpass", 980, 6.2, 0.12, -0.45, 0.11, 320, 0.52);
    this.addNoiseLayer(b4, this.whiteBuf, "highpass", 4400, 0.8, 0.025, 0.0, 0.3, 600, 0.25);

    this.biomeGains = [b0, b1, b2, b3, b4];

    // Optional field recordings override
    Object.entries(CUSTOM_MEDIA_CONFIG.audioUrls).forEach(([key, url]) => {
      if (!url) return;
      const el = new Audio(url);
      el.loop = true;
      el.volume = 0;
      el.crossOrigin = "anonymous";
      this.customAudioEls[key] = el;
    });
  }

  startEventSchedulers() {
    if (this.timers.length) return;
    // Ocean wave crash cycle (asymmetric surge + nora foam recede!)
    const scheduleWave = () => {
      if (this.enabled && this.unlocked && this.progress < 0.35) {
        this.triggerOceanWaveCrash();
      }
      const nextMs = 5600 + Math.random() * 3400;
      this.timers.push(setTimeout(scheduleWave, nextMs));
    };
    this.timers.push(setTimeout(scheduleWave, 800));

    // Marutham water-droplet / pebble bloop bubbles
    this.timers.push(setInterval(() => {
      if (this.enabled && this.unlocked && this.progress > 0.08 && this.progress < 0.48) {
        this.triggerWaterBubble();
      }
    }, 340));

    // Sparse natural wildlife (gull near ocean, koel near river, thrush in forest)
    this.timers.push(setInterval(() => {
      if (!this.enabled || !this.unlocked) return;
      if (this.progress < 0.22 && Math.random() < 0.35) this.triggerDistantGull();
      else if (this.progress > 0.14 && this.progress < 0.42 && Math.random() < 0.45) this.triggerDistantKoel();
      else if (this.progress > 0.60 && this.progress < 0.88 && Math.random() < 0.42) this.triggerForestBird();
    }, 5200));

    // Kurinji Everest Tibetan singing bowls & ting-sha chimes
    this.timers.push(setInterval(() => {
      if (this.enabled && this.unlocked && this.progress >= 0.72) {
        this.triggerTibetanBowl();
      }
    }, 5400));
  }

  biomeWeight(idx) {
    const centers = [0, 0.25, 0.5, 0.75, 1.0];
    const d = Math.abs(this.progress - centers[idx]) / 0.30;
    return d >= 1 ? 0 : Math.pow(Math.cos(d * Math.PI * 0.5), 1.45);
  }

  // Realistic rolling wave crest + shoreline foam fizz tail
  triggerOceanWaveCrash() {
    const ctx = this.ctx;
    if (!ctx || !this.pinkBuf) return;
    const w = this.biomeWeight(0);
    if (w < 0.05) return;
    const now = ctx.currentTime;
    const dur = 5.4 + Math.random() * 2.2;
    const peak = 1.6 + Math.random() * 0.7;

    const src = ctx.createBufferSource();
    src.buffer = this.pinkBuf;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = "lowpass";
    bp.frequency.setValueAtTime(160, now);
    bp.frequency.exponentialRampToValueAtTime(1250, now + peak);
    bp.frequency.exponentialRampToValueAtTime(320, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.38 * w, now + peak);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      pan.pan.setValueAtTime(dir * 0.45, now);
      pan.pan.linearRampToValueAtTime(-dir * 0.4, now + dur);
    }

    src.connect(bp); bp.connect(g);
    if (pan) { g.connect(pan); pan.connect(this.dryBus); } else { g.connect(this.dryBus); }
    g.connect(this.reverbBus);
    src.start(now, Math.random() * 4);
    src.stop(now + dur + 0.2);

    // Shoreline white foam (nora) sizzling retreat
    const foam = ctx.createBufferSource();
    foam.buffer = this.whiteBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(3100, now + peak * 0.75);
    const fg = ctx.createGain();
    fg.gain.setValueAtTime(0.0001, now + peak * 0.7);
    fg.gain.linearRampToValueAtTime(0.045 * w, now + peak * 1.15);
    fg.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.95);
    foam.connect(hp); hp.connect(fg); fg.connect(this.dryBus);
    foam.start(now + peak * 0.7, Math.random() * 2);
    foam.stop(now + dur + 0.1);
  }

  // Organic river pebble bubble bloop
  triggerWaterBubble() {
    const ctx = this.ctx;
    const w = this.biomeWeight(1);
    if (w < 0.08 || Math.random() > 0.65) return;
    const now = ctx.currentTime;
    const f0 = 380 + Math.random() * 720;
    const dur = 0.065 + Math.random() * 0.06;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f0 * (1.45 + Math.random() * 0.45), now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.022 * w, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) pan.pan.value = Math.random() * 1.4 - 0.7;
    osc.connect(g);
    if (pan) { g.connect(pan); pan.connect(this.dryBus); } else { g.connect(this.dryBus); }
    g.connect(this.reverbBus);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  // Soft distant seagull glide (very quiet & natural)
  triggerDistantGull() {
    const ctx = this.ctx;
    const w = this.biomeWeight(0);
    if (w < 0.2) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const startF = 1650 + Math.random() * 350;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.linearRampToValueAtTime(startF * 1.18, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(startF * 0.72, now + 0.62);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.014 * w, now + 0.10);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.66);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) pan.pan.value = Math.random() * 1.6 - 0.8;
    osc.connect(g);
    if (pan) { g.connect(pan); pan.connect(this.reverbBus); } else { g.connect(this.reverbBus); }
    osc.start(now); osc.stop(now + 0.7);
  }

  // Distant soft Koel / flute two-note call along Marutham river
  triggerDistantKoel() {
    const ctx = this.ctx;
    const w = this.biomeWeight(1);
    if (w < 0.2) return;
    const now = ctx.currentTime;
    [0, 0.42].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      const base = i === 0 ? 790 : 940;
      osc.frequency.setValueAtTime(base * 0.92, now + offset);
      osc.frequency.exponentialRampToValueAtTime(base, now + offset + 0.08);
      osc.frequency.exponentialRampToValueAtTime(base * 0.96, now + offset + 0.30);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(0.018 * w, now + offset + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.33);
      osc.connect(g); g.connect(this.reverbBus);
      osc.start(now + offset); osc.stop(now + offset + 0.35);
    });
  }

  // Soft forest bird chirp echoing above waterfall mist
  triggerForestBird() {
    const ctx = this.ctx;
    const w = this.biomeWeight(3);
    if (w < 0.2) return;
    const now = ctx.currentTime;
    const notes = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < notes; i++) {
      const t0 = now + i * 0.14;
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      const f = 2200 + Math.random() * 1100;
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 1.32, t0 + 0.06);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88, t0 + 0.11);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.012 * w, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      osc.connect(g); g.connect(this.reverbBus);
      osc.start(t0); osc.stop(t0 + 0.14);
    }
  }

  // Authentic Tibetan Singing Bowl with beating harmonic pairs + valley reverb
  triggerTibetanBowl() {
    const ctx = this.ctx;
    const w = this.biomeWeight(4);
    if (w < 0.12) return;
    const now = ctx.currentTime;
    const roots = [196, 216, 256, 288, 324];
    const f = roots[Math.floor(Math.random() * roots.length)];
    // Paired slightly detuned partials give genuine bronze bowl beating shimmer!
    const partials = [
      { mult: 1.0, detune: 1.1, amp: 0.11, decay: 6.4 },
      { mult: 2.71, detune: 1.9, amp: 0.048, decay: 4.5 },
      { mult: 5.04, detune: 2.8, amp: 0.020, decay: 2.6 },
      { mult: 8.15, detune: 0.0, amp: 0.009, decay: 1.5 }
    ];
    partials.forEach((pt) => {
      [0, pt.detune].forEach((dtHz, idx) => {
        if (idx === 1 && dtHz === 0) return;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f * pt.mult + dtHz, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(pt.amp * (idx === 0 ? 1 : 0.7) * w, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + pt.decay);
        osc.connect(g);
        g.connect(this.dryBus);
        g.connect(this.reverbBus);
        osc.start(now);
        osc.stop(now + pt.decay + 0.2);
      });
    });

    // Subtle high ting-sha prayer chime shimmer occasionally
    if (Math.random() < 0.45) {
      const ch = ctx.createOscillator();
      ch.type = "sine";
      ch.frequency.value = 1728;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.0001, now + 0.4);
      cg.gain.linearRampToValueAtTime(0.012 * w, now + 0.415);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
      ch.connect(cg); cg.connect(this.reverbBus);
      ch.start(now + 0.4); ch.stop(now + 3.6);
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem(MUTE_KEY, this.enabled ? "0" : "1");
    if (this.enabled) {
      this.tryUnlock();
      if (this.ctx && this.unlocked) this.playChime("tap");
    } else {
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0, now, 0.16);
      }
      Object.values(this.customAudioEls).forEach((el) => el.pause());
    }
    this.onStateChange({ enabled: this.enabled, unlocked: this.unlocked });
    return this.enabled;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.enabled && this.unlocked) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
    }
  }

  setProgress(p) {
    this.progress = Math.max(0, Math.min(1, p));
    if (!this.ctx || !this.biomeGains.length) return;
    const keys = ["neithal", "marutham", "paalai", "mullai", "kurinji"];
    const now = this.ctx.currentTime;
    const weights = [0, 1, 2, 3, 4].map((i) => this.biomeWeight(i));
    const sum = weights.reduce((a, b) => a + b, 0) || 1;
    weights.forEach((rawW, i) => {
      const w = rawW / sum;
      if (this.customAudioEls[keys[i]]) {
        this.customAudioEls[keys[i]].volume = this.enabled && this.unlocked ? Math.min(1, w * this.volume) : 0;
        this.biomeGains[i].gain.setTargetAtTime(0, now, 0.35);
      } else {
        this.biomeGains[i].gain.setTargetAtTime(w * 0.92, now, 0.35);
      }
    });
  }

  playChime(kind = "tap") {
    if (!this.enabled || !this.unlocked) return;
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (kind === "tap") {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.055);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.05, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      osc.connect(g); g.connect(this.dryBus);
      osc.start(now); osc.stop(now + 0.08);
    } else if (kind === "spinTick") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(480 + Math.random() * 110, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.04, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(g); g.connect(this.dryBus);
      osc.start(now); osc.stop(now + 0.06);
    } else if (kind === "lockIn") {
      [216, 324, 432].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + idx * 0.06);
        g.gain.linearRampToValueAtTime(0.07, now + idx * 0.06 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 2.2);
        osc.connect(g); g.connect(this.reverbBus);
        osc.start(now + idx * 0.06); osc.stop(now + idx * 0.06 + 2.3);
      });
    } else if (kind === "verified") {
      [392, 493.88, 587.33, 783.99].forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + i * 0.085);
        g.gain.linearRampToValueAtTime(0.06, now + i * 0.085 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 0.9);
        osc.connect(g); g.connect(this.reverbBus);
        osc.start(now + i * 0.085); osc.stop(now + i * 0.085 + 1.0);
      });
    }
  }

  sampleAudioForGlass() {
    if (!this.enabled || !this.unlocked || !this.analyser) return null;
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    for (let b = 0; b < 6; b++) {
      let acc = 0;
      const start = b * 8;
      for (let i = start; i < start + 8; i++) acc += (this.freqData[i] || 0) / 255;
      const v = Math.min(1, (acc / 8) * 1.45);
      this.bands[b] = v;
      sum += v;
    }
    return { bands: this.bands, level: Math.min(1, (sum / 6) * 1.15) };
  }

  setPageSilent(flag) {
    this.pageSilent = Boolean(flag);
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    if (this.pageSilent || !this.enabled || !this.unlocked) {
      this.master.gain.setTargetAtTime(0, now, 0.14);
      Object.values(this.customAudioEls).forEach((el) => el.pause());
    } else {
      this.master.gain.setTargetAtTime(this.volume, now, 0.28);
      Object.values(this.customAudioEls).forEach((el) => el.play().catch(() => {}));
    }
  }
}
