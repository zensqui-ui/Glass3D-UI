// Unwritten Itinerary — biomes-engine.js (v2)
// 60fps Intricate Multi-Layer 2-Stage Hybrid Animated Biome Engine (Discover ONLY)
// Stage 1: Detailed atmospheric artwork with clouds, birds, koi, camel caravan, vines, rainbow & Everest plume
// Stage 2: Contextual micro-lettering strictly supporting each biome's natural features

export class BiomesEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.width = 1;
    this.height = 1;
    this.dpr = 1;
    this.active = true;
    this.progress = 0;       // 0 = Neithal (bottom) -> 1 = Kurinji 8,849m (top)
    this.targetProgress = 0;
    this.time = 0;
    this.rafId = 0;
    this.lastNow = 0;
    this.pointer = { x: -999, y: -999 };
    this.hotspots = [];
    this.dark = false;
    this.reducedMotion = false;

    // Drifting horizon clouds (Neithal)
    this.clouds = Array.from({ length: 6 }, (_, i) => ({
      x: i * 0.21,
      y: 0.08 + (i % 3) * 0.055,
      scale: 0.7 + (i % 3) * 0.35,
      speed: 0.004 + (i % 4) * 0.0018
    }));

    // Soaring seabirds (Neithal)
    this.birds = [
      { x: 0.25, y: 0.16, speed: 0.022, phase: 0.4, scale: 1.0 },
      { x: 0.31, y: 0.14, speed: 0.019, phase: 1.9, scale: 0.78 },
      { x: 0.68, y: 0.19, speed: 0.025, phase: 3.1, scale: 0.9 }
    ];

    // 10 articulated swimming Koi fish (Marutham river)
    this.koi = [
      { lane: 0.40, y: 0.88, speed: 0.040, size: 1.18, phase: 0.2, kind: "kohaku" },
      { lane: 0.56, y: 0.66, speed: 0.035, size: 1.32, phase: 1.4, kind: "gold" },
      { lane: 0.46, y: 0.42, speed: 0.046, size: 0.95, phase: 2.8, kind: "sanke" },
      { lane: 0.62, y: 0.16, speed: 0.038, size: 1.05, phase: 4.1, kind: "platinum" },
      { lane: 0.36, y: 0.52, speed: 0.032, size: 0.88, phase: 5.0, kind: "gold" },
      { lane: 0.51, y: 0.96, speed: 0.044, size: 1.02, phase: 0.9, kind: "sanke" },
      { lane: 0.65, y: 0.79, speed: 0.031, size: 0.80, phase: 3.3, kind: "kohaku" },
      { lane: 0.44, y: 0.24, speed: 0.041, size: 1.08, phase: 2.1, kind: "platinum" },
      { lane: 0.58, y: 0.36, speed: 0.037, size: 0.92, phase: 0.6, kind: "kohaku" },
      { lane: 0.39, y: 0.06, speed: 0.042, size: 0.86, phase: 3.9, kind: "gold" }
    ];

    // Shimmering dragonflies (Marutham)
    this.dragonflies = [
      { x: 0.45, y: 0.35, vx: 0.09, vy: 0.03, phase: 0.5 },
      { x: 0.58, y: 0.65, vx: -0.07, vy: -0.04, phase: 2.2 }
    ];

    // Desert sand streaks + ridge saltation wisps (Paalai)
    this.sand = Array.from({ length: 240 }, (_, i) => ({
      x: (i * 0.073) % 1,
      y: (i * 0.137) % 1,
      speed: 0.048 + (i % 8) * 0.014,
      ch: [".", ":", "·", "—", "»", "'", "˙"][i % 7]
    }));

    // Full-height waterfall curtain particles (Mullai, y=0 -> y=1)
    this.fallParticles = Array.from({ length: 320 }, (_, i) => ({
      xOff: ((i * 37) % 100) / 100 - 0.5,
      y: (i * 0.047) % 1,
      speed: 0.26 + (i % 9) * 0.045,
      len: 10 + (i % 6) * 8,
      ch: ["|", "║", "¦", "·", "°", ":"][i % 6]
    }));

    // Forest fireflies / sunlit motes (Mullai)
    this.fireflies = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 0.193) % 1,
      y: 0.22 + ((i * 0.119) % 0.72),
      phase: i * 1.37,
      speed: 0.008 + (i % 4) * 0.003
    }));

    // High-altitude stars (Kurinji 8,849m)
    this.stars = Array.from({ length: 90 }, (_, i) => ({
      x: (i * 0.171 + 0.03) % 1,
      y: (i * 0.097) % 0.48,
      r: 0.7 + (i % 3) * 0.55,
      phase: i * 0.9
    }));

    // Alpine snow crystals (Kurinji)
    this.snow = Array.from({ length: 260 }, (_, i) => ({
      x: (i * 0.131) % 1,
      y: (i * 0.089) % 1,
      speedY: 0.032 + (i % 6) * 0.011,
      driftX: 0.028 + (i % 4) * 0.012,
      size: 1.0 + (i % 4) * 0.65,
      ch: ["*", "·", "°", "✦", "+"][i % 5]
    }));

    this.resize();
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("pointermove", (e) => {
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
    }, { passive: true });
    this.start();
  }

  resize() {
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setProgress(p) { this.targetProgress = Math.max(0, Math.min(1, p)); }
  setTheme(dark) { this.dark = Boolean(dark); }
  setReducedMotion(flag) { this.reducedMotion = Boolean(flag); }

  setActive(flag) {
    this.active = Boolean(flag);
    if (this.active) this.start();
    else this.stop();
  }

  start() {
    if (this.rafId || !this.active) return;
    this.lastNow = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  stop() {
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
  }

  loop(now) {
    this.rafId = requestAnimationFrame((t) => this.loop(t));
    if (!this.active || document.hidden) return;
    const dt = Math.min(0.05, Math.max(0, (now - this.lastNow) / 1000));
    this.lastNow = now;
    if (!this.reducedMotion) this.time += dt;
    this.progress += (this.targetProgress - this.progress) * Math.min(1, dt * 6.5);
    this.render(dt);
  }

  weights(p) {
    const centers = [0, 0.25, 0.5, 0.75, 1.0];
    const raw = centers.map((c) => {
      const d = Math.abs(p - c) / 0.23; // Crisp clear peaks inside each blank transition zone!
      return d >= 1 ? 0 : Math.pow(Math.cos(d * Math.PI * 0.5), 1.55);
    });
    const sum = raw.reduce((a, b) => a + b, 0) || 1;
    return raw.map((v) => v / sum);
  }

  render(dt) {
    const ctx = this.ctx;
    const W = this.width, H = this.height;
    const ws = this.weights(this.progress);
    ctx.fillStyle = this.dark ? "#07111e" : "#cfe6fb";
    ctx.fillRect(0, 0, W, H);
    this.hotspots = [];

    if (ws[0] > 0.01) { ctx.save(); ctx.globalAlpha = ws[0]; this.drawNeithal(ctx, W, H, dt); ctx.restore(); }
    if (ws[1] > 0.01) { ctx.save(); ctx.globalAlpha = ws[1]; this.drawMarutham(ctx, W, H, dt); ctx.restore(); }
    if (ws[2] > 0.01) { ctx.save(); ctx.globalAlpha = ws[2]; this.drawPaalai(ctx, W, H, dt); ctx.restore(); }
    if (ws[3] > 0.01) { ctx.save(); ctx.globalAlpha = ws[3]; this.drawMullai(ctx, W, H, dt); ctx.restore(); }
        if (ws[4] > 0.01) { ctx.save(); ctx.globalAlpha = ws[4]; this.drawKurinji(ctx, W, H, dt); ctx.restore(); }

    // Cinematic 4K-Video Atmospheric Post-Grade (Lens Flare + Soft Vignette + Film Sheen)
    ctx.save();
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.28, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, this.dark ? "rgba(3,6,14,0.46)" : "rgba(10,20,36,0.22)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // Subtle anamorphic sunlit lens streak for live-camera feel
    if (!this.dark) {
      const fx = W * (0.52 + Math.sin(this.time * 0.18) * 0.05);
      const fy = H * 0.22;
      const fl = ctx.createRadialGradient(fx, fy, 4, fx, fy, Math.min(W, H) * 0.36);
      fl.addColorStop(0, "rgba(255,250,235,0.22)");
      fl.addColorStop(0.35, "rgba(186,230,253,0.08)");
      fl.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = fl;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    // Update interactive Adventure Hover Tooltip on About Us
    const tipEl = document.getElementById("biome-hover-tip");
    if (tipEl) {
      let hit = null;
      for (let i = this.hotspots.length - 1; i >= 0; i--) {
        const h = this.hotspots[i];
        if (Math.hypot(this.pointer.x - h.x, this.pointer.y - h.y) <= h.r) { hit = h; break; }
      }
      if (hit && this.active) {
        tipEl.innerHTML = `<strong>${hit.title}</strong><span>${hit.desc}</span>`;
        tipEl.style.left = `${Math.min(W - 250, Math.max(14, this.pointer.x + 16))}px`;
        tipEl.style.top  = `${Math.min(H - 80, Math.max(14, this.pointer.y - 16))}px`;
        tipEl.classList.remove("hidden");
      } else {
        tipEl.classList.add("hidden");
      }
    }
  }

  // ==================== 1. NEITHAL (Ocean — 0m) ====================
  drawNeithal(ctx, W, H, dt) {
    const t = this.time;
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.46);
    if (this.dark) {
      sky.addColorStop(0, "#040d1d"); sky.addColorStop(0.55, "#0b2847"); sky.addColorStop(1, "#18557c");
    } else {
      sky.addColorStop(0, "#5cb4f2"); sky.addColorStop(0.55, "#a6dafc"); sky.addColorStop(1, "#ffeecd");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H * 0.48);

    // Subtle sunlit shafts fanning down from sun/moon
    const sunX = W * 0.52, sunY = H * 0.21;
    ctx.save();
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.16 + Math.sin(t * 0.25 + i) * 0.02;
      ctx.fillStyle = this.dark ? "rgba(155,210,255,0.035)" : "rgba(255,248,220,0.11)";
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.sin(ang - 0.05) * H * 0.7, sunY + Math.cos(ang - 0.05) * H * 0.7);
      ctx.lineTo(sunX + Math.sin(ang + 0.05) * H * 0.7, sunY + Math.cos(ang + 0.05) * H * 0.7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const sunG = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.min(W, H) * 0.28);
    sunG.addColorStop(0, this.dark ? "rgba(218,238,255,0.95)" : "rgba(255,252,235,0.98)");
    sunG.addColorStop(0.24, this.dark ? "rgba(110,175,235,0.42)" : "rgba(255,214,148,0.55)");
    sunG.addColorStop(1, "rgba(255,212,145,0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, W, H * 0.48);

    // Drifting soft layered clouds
    this.clouds.forEach((c) => {
      if (!this.reducedMotion) c.x += c.speed * dt;
      if (c.x > 1.18) c.x = -0.18;
      const cx = c.x * W, cy = c.y * H, s = c.scale;
      ctx.fillStyle = this.dark ? "rgba(120,165,210,0.14)" : "rgba(255,255,255,0.58)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 48 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 26 * s, cy + 5 * s, 30 * s, 11 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 28 * s, cy + 4 * s, 34 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant soaring seabirds
    this.birds.forEach((b) => {
      if (!this.reducedMotion) b.x += b.speed * dt;
      if (b.x > 1.08) b.x = -0.08;
      const bx = b.x * W, by = b.y * H + Math.sin(t * 1.4 + b.phase) * 8;
      const flap = Math.sin(t * 5.2 + b.phase) * 5 * b.scale;
      ctx.strokeStyle = this.dark ? "rgba(200,225,255,0.55)" : "rgba(20,45,70,0.55)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx - 10 * b.scale, by - flap);
      ctx.quadraticCurveTo(bx - 4 * b.scale, by - 5 * b.scale, bx, by);
      ctx.quadraticCurveTo(bx + 4 * b.scale, by - 5 * b.scale, bx + 10 * b.scale, by - flap);
      ctx.stroke();
    });

    // Horizon sea base
    const sea = ctx.createLinearGradient(0, H * 0.28, 0, H);
    sea.addColorStop(0, this.dark ? "#0b4670" : "#188cb8");
    sea.addColorStop(0.5, this.dark ? "#062c4e" : "#0a5a8c");
    sea.addColorStop(1, this.dark ? "#021121" : "#042c4f");
    ctx.fillStyle = sea;
    ctx.fillRect(0, H * 0.29, W, H * 0.71);

    // Sun shimmer column across horizon water
    for (let y = H * 0.30; y < H * 0.85; y += 8) {
      const spread = (y - H * 0.28) * 0.30 + 16;
      const w = spread * (0.42 + 0.58 * Math.sin(t * 2.4 + y * 0.14));
      ctx.fillStyle = this.dark
        ? `rgba(180,225,255,${0.14 * (1 - y / H)})`
        : `rgba(255,248,218,${0.36 * (1 - y / H)})`;
      ctx.fillRect(sunX - w / 2 + Math.sin(t * 1.3 + y * 0.08) * 14, y, w, 2.6);
    }

    // Distant fishing boat silhouette bobbing on horizon
    const boatX = W * 0.26 + Math.sin(t * 0.12) * 18;
    const boatY = H * 0.295 + Math.sin(t * 1.6) * 1.8;
    ctx.save();
    ctx.translate(boatX, boatY);
    ctx.rotate(Math.sin(t * 1.4) * 0.04);
    ctx.fillStyle = this.dark ? "#0d1b2d" : "#183854";
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(18, 0); ctx.lineTo(12, 5); ctx.lineTo(-12, 5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -17); ctx.lineTo(10, -3); ctx.closePath(); ctx.fill();
    ctx.restore();

    // 5 rolling wave bands + translucent underwater caustics + rich lacy nora foam webs + supporting glyphs
    const layers = [
      { y: 0.35, amp: 13, freq: 0.0082, spd: 0.55, col: this.dark ? "#0f4f79" : "#1f99c4", foam: 0.35 },
      { y: 0.47, amp: 20, freq: 0.0072, spd: -0.76, col: this.dark ? "#0b3d63" : "#127aa8", foam: 0.56 },
      { y: 0.60, amp: 28, freq: 0.0060, spd: 0.94, col: this.dark ? "#082e52" : "#0b5c8c", foam: 0.74 },
      { y: 0.74, amp: 35, freq: 0.0052, spd: -1.14, col: this.dark ? "#05203b" : "#06406b", foam: 0.90 },
      { y: 0.88, amp: 27, freq: 0.0065, spd: 1.32, col: this.dark ? "#021121" : "#042542", foam: 0.98 }
    ];
    const foamGlyphs = ["~", "≈", "≋", "·", "°", "◌", "N", "E", "I", "T", "H", "A", "L", "≈", "∼", "◦"];
    ctx.textBaseline = "middle";

    layers.forEach((L, li) => {
      const baseY = H * L.y;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + 16; x += 12) {
        const ptrDist = Math.abs(x - this.pointer.x);
        const ripple = ptrDist < 200 ? Math.sin(ptrDist * 0.08 - t * 5.2) * (1 - ptrDist / 200) * 16 : 0;
        const wy = baseY + Math.sin(x * L.freq + t * L.spd + li * 1.4) * L.amp + Math.cos(x * L.freq * 1.85 - t * L.spd * 0.7) * (L.amp * 0.36) + ripple;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = L.col;
      ctx.fill();

      // Luminous rim caustic & multi-layer nora foam web
      for (let x = 0; x <= W; x += 10) {
        const wy = baseY + Math.sin(x * L.freq + t * L.spd + li * 1.4) * L.amp + Math.cos(x * L.freq * 1.85 - t * L.spd * 0.7) * (L.amp * 0.36);
        const crestSlope = Math.sin(x * L.freq + t * L.spd + li * 1.4);
        const fs = Math.max(0, (crestSlope + 0.38) * L.foam);
        if (fs > 0.22) {
          ctx.fillStyle = `rgba(242,251,255,${Math.min(0.95, fs * 0.78)})`;
          ctx.beginPath(); ctx.arc(x, wy + 1, 2.2 + fs * 5.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(215,245,255,${Math.min(0.6, fs * 0.42)})`;
          ctx.beginPath(); ctx.arc(x + 4, wy + 9 + (x % 9), 1.4 + fs * 3.0, 0, Math.PI * 2); ctx.fill();
          if (li >= 2 && x % 30 === 0) {
            ctx.strokeStyle = `rgba(220,248,255,${0.22 * fs})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(x - 10, wy + 18); ctx.quadraticCurveTo(x, wy + 12, x + 12, wy + 22); ctx.stroke();
          }
        }
        // Subtle supporting ocean crest glyphs
        if (x % 12 === 0 && fs > 0.10) {
          const ch = foamGlyphs[(Math.floor(x / 20) + li * 3) % foamGlyphs.length];
          ctx.font = `700 ${9 + li}px "JetBrains Mono", monospace`;
          ctx.fillStyle = `rgba(255,255,255,${Math.min(0.96, 0.38 + fs * 0.56)})`;
          ctx.fillText(ch, x - 3, wy - 4);
        }
      }
      // Subtle underwater caustic glints + fine pixel-perfect wave lettering lattice
      if (li >= 1) {
        ctx.fillStyle = this.dark ? "rgba(110,218,255,0.11)" : "rgba(180,245,255,0.20)";
        for (let cx = 16; cx < W; cx += 48) {
          const cy = baseY + 32 + Math.sin(cx * 0.03 + t * 1.4 + li) * 12;
          ctx.beginPath(); ctx.ellipse(cx + Math.sin(t + cx) * 7, cy, 16, 2.2, -0.1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.font = `600 9px "JetBrains Mono", monospace`;
        ctx.fillStyle = this.dark ? "rgba(180,235,255,0.22)" : "rgba(255,255,255,0.34)";
        const subWave = ["~", "·", "≈", "◦", "∼"];
        for (let cx = 10; cx < W; cx += 26) {
          const cy = baseY + 18 + Math.sin(cx * 0.02 + t * 1.8 + li) * 8;
          ctx.fillText(subWave[(cx + li) % subWave.length], cx, cy);
        }
      }
    });

    // Adventure Sport — 3 Scuba Divers gliding beneath the ocean waves with tanks, fins & rising bubbles!
    const divers = [
      { bx: 0.24, by: 0.66, dir: 1, spd: 0.016, sc: 1.05, col: "#14b8a6", phase: 0.4 },
      { bx: 0.66, by: 0.78, dir: -1, spd: 0.014, sc: 0.92, col: "#ec4899", phase: 2.1 },
      { bx: 0.46, by: 0.86, dir: 1, spd: 0.012, sc: 0.78, col: "#38bdf8", phase: 4.0 }
    ];
    divers.forEach((d, idx) => {
      const dx = (((d.bx + d.dir * t * d.spd) % 1.16) + 1.16) % 1.16 - 0.08;
      const x = dx * W;
      const y = d.by * H + Math.sin(t * 1.4 + d.phase) * 10;
      const kick = Math.sin(t * 5.5 + d.phase) * 5;

      // Rising scuba air bubbles drifting up toward the surface
      for (let b = 0; b < 5; b++) {
        const bp = ((t * 0.55 + b * 0.20 + idx * 0.3) % 1);
        const bx = x + d.dir * 12 + Math.sin(bp * 8 + b) * 6;
        const by = y - 6 - bp * 75;
        ctx.strokeStyle = `rgba(220,250,255,${(1 - bp) * 0.65})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx, by, 1.8 + bp * 3.2, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(d.dir * d.sc, d.sc);
      ctx.rotate(Math.sin(t * 1.4 + d.phase) * 0.06);

      // Scuba oxygen tank on back
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.roundRect(-8, -9, 14, 5, 2.5); ctx.fill();
      // Wetsuit body
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.roundRect(-12, -4, 22, 7.5, 4); ctx.fill();
      // Accent wetsuit stripe
      ctx.fillStyle = d.col;
      ctx.fillRect(-6, -2.5, 11, 2.5);
      // Diver head + diving mask (+ underwater dive-torch beam in Dark Mode!)
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(13, -1, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#7dd3fc";
      ctx.fillRect(14.5, -3, 3.5, 3.5);
      if (this.dark) {
        const tg = ctx.createLinearGradient(17, 0, 74, 0);
        tg.addColorStop(0, "rgba(186, 248, 255, 0.52)");
        tg.addColorStop(1, "rgba(186, 248, 255, 0)");
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(17, -2); ctx.lineTo(74, -18); ctx.lineTo(74, 16); ctx.lineTo(17, 2);
        ctx.closePath(); ctx.fill();
      }
      // Kicking legs & swim fins
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-11, -1); ctx.lineTo(-22, -3 + kick);
      ctx.moveTo(-11, 2);  ctx.lineTo(-22, 4 - kick);
      ctx.stroke();
      ctx.fillStyle = d.col;
      ctx.beginPath(); ctx.ellipse(-25, -3 + kick, 6, 2.2, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-25, 4 - kick, 6, 2.2, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      this.hotspots.push({ x, y, r: 34, title: "Scuba Diving", desc: "Explore coral reefs & underwater trails in Andaman & Lakshadweep." });

      // Speech-bubble popup rising from the lead scuba diver!
      if (idx === 0 && this.progress < 0.08) {
        ctx.save();
        const bubAlpha = Math.max(0, 1 - this.progress / 0.08);
        ctx.globalAlpha *= bubAlpha;
        const msg = "Swipe up for more adventures ↑";
        ctx.font = `700 12.5px "Inter", system-ui, sans-serif`;
        const tw = ctx.measureText(msg).width;
        const bw = tw + 26, bh = 32;
        const bx = Math.max(16, Math.min(W - bw - 16, x - bw * 0.35));
        const by = y - 62 + Math.sin(t * 2.4) * 3;
        ctx.fillStyle = this.dark ? "rgba(18, 28, 42, 0.86)" : "rgba(255, 255, 255, 0.92)";
        ctx.strokeStyle = this.dark ? "rgba(94, 234, 212, 0.55)" : "rgba(20, 184, 166, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 16);
        ctx.fill();
        ctx.stroke();
        // Bubble tail pointing to diver
        const tx = Math.max(bx + 18, Math.min(bx + bw - 18, x + 8));
        ctx.beginPath();
        ctx.moveTo(tx - 6, by + bh - 1);
        ctx.lineTo(tx, by + bh + 9);
        ctx.lineTo(tx + 7, by + bh - 1);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = this.dark ? "#f1f5f9" : "#0f172a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(msg, bx + bw / 2, by + bh / 2 + 0.5);
        ctx.restore();
      }
    });

    // Adventure Sport — 1 Wave Surfer on Deep Foreground Wave (yFrac 0.74, far away from Speech Bubble!) + 2 Kitesurfers (0.35 & 0.47)
    {
      const sx = (((0.76 - t * 0.015) % 1.14) + 1.14) % 1.14 - 0.07;
      const x = sx * W;
      const y = H * 0.74 + Math.sin(x * 0.0052 - t * 1.14 + 4.2) * 35 - 6;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.16 + Math.sin(t * 2.4) * 0.07);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(0, 6, 19, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#14b8a6"; ctx.fillRect(-10, 4.5, 14, 2.5);
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2.8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(-1, -4); ctx.moveTo(5, 4); ctx.lineTo(1, -4); ctx.stroke();
      ctx.fillStyle = "#14b8a6"; ctx.beginPath(); ctx.roundRect(-4, -14, 8, 11, 3); ctx.fill();
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-3, -11); ctx.lineTo(-12, -14); ctx.moveTo(3, -11); ctx.lineTo(12, -13); ctx.stroke();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(0, -18, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      this.hotspots.push({ x, y, r: 34, title: "Wave Surfing", desc: "Catch clean coastal swells at Gokarna, Mulki, Varkala & Kovalam." });
    }

    // 2 Kitesurfers on distinct wave bands (Upper 0.35 & Mid 0.47) gliding cleanly without colliding!
    [
      { bx: 0.22, yFrac: 0.35, amp: 13, freq: 0.0082, wSpd: 0.55,  li: 0, dir: 1,  spd: 0.020, sc: 0.84, wing: "#38bdf8", trim: "#ec4899", suit: "#ec4899" },
      { bx: 0.72, yFrac: 0.47, amp: 20, freq: 0.0072, wSpd: -0.76, li: 1, dir: -1, spd: 0.018, sc: 1.04, wing: "#ec4899", trim: "#fde047", suit: "#14b8a6" }
    ].forEach((ks, ki) => {
      const kxNorm = (((ks.bx + ks.dir * t * ks.spd) % 1.18) + 1.18) % 1.18 - 0.09;
      const ksX = kxNorm * W;
      const ksY = H * ks.yFrac + Math.sin(ksX * ks.freq + t * ks.wSpd + ks.li * 1.4) * ks.amp - 4;
      const kiteX = ksX + ks.dir * (56 * ks.sc) + Math.sin(t * 1.6 + ki) * 9;
      const kiteY = ksY - (92 * ks.sc) + Math.cos(t * 1.8 + ki) * 7;
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.68)"; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ksX + ks.dir * 3, ksY - 11 * ks.sc); ctx.lineTo(kiteX - 14 * ks.sc, kiteY + 4);
      ctx.moveTo(ksX + ks.dir * 3, ksY - 11 * ks.sc); ctx.lineTo(kiteX + 14 * ks.sc, kiteY + 4);
      ctx.stroke();
      ctx.fillStyle = ks.wing;
      ctx.beginPath();
      ctx.moveTo(kiteX - 24 * ks.sc, kiteY + 4);
      ctx.quadraticCurveTo(kiteX, kiteY - 16 * ks.sc, kiteX + 24 * ks.sc, kiteY + 4);
      ctx.quadraticCurveTo(kiteX, kiteY - 4 * ks.sc, kiteX - 24 * ks.sc, kiteY + 4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ks.trim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(kiteX - 20 * ks.sc, kiteY + 1); ctx.quadraticCurveTo(kiteX, kiteY - 11 * ks.sc, kiteX + 20 * ks.sc, kiteY + 1); ctx.stroke();
      ctx.translate(ksX, ksY);
      ctx.scale(ks.dir * ks.sc, ks.sc);
      ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.ellipse(0, 5, 13, 3, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ks.suit; ctx.beginPath(); ctx.roundRect(-3.5, -12, 7, 12, 3); ctx.fill();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(0, -16, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      this.hotspots.push({ x: ksX, y: ksY - 24, r: 44, title: "Kitesurfing", desc: "Ride ocean trade winds along Rameswaram & Goa lagoons." });
    });
  }

  // ==================== 2. MARUTHAM (Farmland & River — 300m) ====================
  drawMarutham(ctx, W, H, dt) {
    const t = this.time;
    const field = ctx.createLinearGradient(0, 0, W, H);
    if (this.dark) {
      field.addColorStop(0, "#0f2718"); field.addColorStop(0.5, "#194027"); field.addColorStop(1, "#0b1e13");
    } else {
      field.addColorStop(0, "#55a349"); field.addColorStop(0.5, "#7ac25d"); field.addColorStop(1, "#377d36");
    }
    ctx.fillStyle = field;
    ctx.fillRect(0, 0, W, H);

    // Layered paddy terrace bunds with wet sky reflections
    for (let i = 0; i < 18; i++) {
      const y = (i / 17) * H;
      ctx.strokeStyle = this.dark ? "rgba(120,205,130,0.16)" : "rgba(255,250,198,0.34)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const wave = Math.sin(x * 0.0085 + i * 0.85) * 20;
        if (x === 0) ctx.moveTo(x, y + wave); else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
      ctx.strokeStyle = this.dark ? "rgba(65,155,155,0.12)" : "rgba(170,235,245,0.22)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    const riverCenter = (yn) => W * 0.5 + Math.sin(yn * 4.2 + 0.5) * (W * 0.09);
    const riverHalfW = (yn) => W * (0.18 + Math.sin(yn * 2.8) * 0.04 + yn * 0.09);

    // Earth/pebble outer bank
    ctx.beginPath();
    for (let i = 0; i <= 42; i++) {
      const yn = i / 42;
      const x = riverCenter(yn) - riverHalfW(yn) - 24;
      if (i === 0) ctx.moveTo(x, yn * H); else ctx.lineTo(x, yn * H);
    }
    for (let i = 42; i >= 0; i--) {
      const yn = i / 42;
      ctx.lineTo(riverCenter(yn) + riverHalfW(yn) + 24, yn * H);
    }
    ctx.closePath();
    ctx.fillStyle = this.dark ? "#2a3023" : "#b8a172";
    ctx.fill();

    // Smooth wet river pebbles along both shorelines
    for (let i = 0; i < 36; i++) {
      const yn = i / 35;
      const side = i % 2 === 0 ? -1 : 1;
      const px = riverCenter(yn) + side * (riverHalfW(yn) + 8 + (i % 5) * 3);
      const py = yn * H;
      ctx.fillStyle = this.dark ? "rgba(95,105,92,0.7)" : "rgba(145,130,104,0.68)";
      ctx.beginPath(); ctx.ellipse(px, py, 5 + (i % 4) * 2, 3.5 + (i % 3), (i % 3) * 0.5, 0, Math.PI * 2); ctx.fill();
    }

    // Winding turquoise river
    ctx.beginPath();
    for (let i = 0; i <= 42; i++) {
      const yn = i / 42;
      const x = riverCenter(yn) - riverHalfW(yn);
      if (i === 0) ctx.moveTo(x, yn * H); else ctx.lineTo(x, yn * H);
    }
    for (let i = 42; i >= 0; i--) {
      const yn = i / 42;
      ctx.lineTo(riverCenter(yn) + riverHalfW(yn), yn * H);
    }
    ctx.closePath();
    const rGrad = ctx.createLinearGradient(W * 0.3, 0, W * 0.7, H);
    if (this.dark) {
      rGrad.addColorStop(0, "#094b54"); rGrad.addColorStop(0.5, "#0d747e"); rGrad.addColorStop(1, "#07343e");
    } else {
      rGrad.addColorStop(0, "#1aa2ad"); rGrad.addColorStop(0.5, "#2bc7c4"); rGrad.addColorStop(1, "#128091");
    }
    ctx.fillStyle = rGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    const streamGlyphs = ["|", "¦", "·", "~", "›", ","];
    for (let s = -6; s <= 6; s++) {
      ctx.strokeStyle = `rgba(225,255,255,${this.dark ? 0.13 : 0.24})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const yn = i / 36;
        const x = riverCenter(yn) + s * (riverHalfW(yn) / 6.2) + Math.sin(yn * 10 - t * 2.4 + s) * 8;
        if (i === 0) ctx.moveTo(x, yn * H); else ctx.lineTo(x, yn * H);
      }
      ctx.stroke();

      ctx.font = `600 10px "JetBrains Mono", monospace`;
      ctx.fillStyle = `rgba(255,255,255,${this.dark ? 0.28 : 0.50})`;
      for (let k = 0; k < 14; k++) {
        const yn = ((k / 7) + t * 0.08 + Math.abs(s) * 0.07) % 1;
        const x = riverCenter(yn) + s * (riverHalfW(yn) / 6.2) + Math.sin(yn * 10 - t * 2.4 + s) * 8;
        ctx.fillText(streamGlyphs[(k + Math.abs(s)) % streamGlyphs.length], x - 3, yn * H);
      }
    }

    // 10 Swimming Koi Fish
    this.koi.forEach((f, idx) => {
      if (!this.reducedMotion) f.y -= f.speed * dt;
      if (f.y < -0.14) f.y = 1.14;
      const yn = f.y;
      const sway = Math.sin(t * 1.1 + f.phase) * 0.055;
      const fx = riverCenter(yn) + ((f.lane - 0.5) * 1.45 + sway) * riverHalfW(yn);
      const fy = yn * H;
      const nextYn = yn - 0.02;
      const nextFx = riverCenter(nextYn) + ((f.lane - 0.5) * 1.45 + Math.sin(t * 1.1 + f.phase - 0.05) * 0.055) * riverHalfW(nextYn);
      const angle = Math.atan2(nextYn * H - fy, nextFx - fx) + Math.PI / 2;
      this.drawKoiFish(ctx, fx, fy, angle, f.size, t * 5.2 + f.phase, f.kind, idx);
    });
    ctx.restore();

    // Swaying rice-stalk micro-glyphs across paddy banks
    ctx.font = `700 10px "JetBrains Mono", monospace`;
    ctx.fillStyle = this.dark ? "rgba(155,225,140,0.34)" : "rgba(22,88,26,0.34)";
    for (let y = 18; y < H; y += 20) {
      const yn = y / H;
      const lxEnd = riverCenter(yn) - riverHalfW(yn) - 34;
      const rxStart = riverCenter(yn) + riverHalfW(yn) + 34;
      const sway = Math.sin(t * 2.1 + y * 0.05) * 3.5;
      const stalks = [",", "'", "/", "|", "`"];
      for (let x = 12; x < lxEnd; x += 18) ctx.fillText(stalks[(x + y) % stalks.length], x + sway, y);
      for (let x = rxStart; x < W - 12; x += 18) ctx.fillText(stalks[(x + y) % stalks.length], x + sway, y);
    }

    // Floating veined lotus pads + pink & ivory blossoms
    for (let i = 0; i < 11; i++) {
      const yn = (i + 0.45) / 11;
      const side = i % 2 === 0 ? -1 : 1;
      const px = riverCenter(yn) + side * (riverHalfW(yn) - 24);
      const py = yn * H;
      const r = 14 + (i % 3) * 4;
      ctx.fillStyle = this.dark ? "#1b5835" : "#2c8c42";
      ctx.beginPath(); ctx.arc(px, py, r, 0.25, Math.PI * 2 - 0.25); ctx.lineTo(px, py); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = this.dark ? "rgba(110,200,130,0.28)" : "rgba(195,245,175,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - r * 0.7, py - r * 0.4); ctx.moveTo(px, py); ctx.lineTo(px, py - r * 0.8); ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = i % 6 === 0 ? "#ff8fb1" : "#fff7eb";
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2;
          ctx.beginPath(); ctx.ellipse(px + 2 + Math.cos(a) * 4.5, py - 2 + Math.sin(a) * 4.5, 4.2, 2.3, a, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#facc15";
        ctx.beginPath(); ctx.arc(px + 2, py - 2, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Darting iridescent dragonflies above the river
    this.dragonflies.forEach((d) => {
      if (!this.reducedMotion) {
        d.x += (d.vx + Math.sin(t * 2.2 + d.phase) * 0.04) * dt;
        d.y += (d.vy + Math.cos(t * 1.9 + d.phase) * 0.03) * dt;
        if (d.x < 0.28 || d.x > 0.72) d.vx *= -1;
        if (d.y < 0.12 || d.y > 0.88) d.vy *= -1;
      }
      const dx = d.x * W, dy = d.y * H;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(Math.atan2(d.vy, d.vx));
      ctx.strokeStyle = this.dark ? "#5eead4" : "#0e7490";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(6, 0); ctx.stroke();
      const wing = Math.sin(t * 36 + d.phase) * 0.35;
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath(); ctx.ellipse(1, -6, 3, 7, wing, 0, Math.PI * 2); ctx.ellipse(1, 6, 3, 7, -wing, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Adventure / Leisure — 2 Larger Proportionate Fishermen (Right & Left Banks) + Larger Kite Flyer
    const drawFisherman = (yn, side, shirtCol) => {
      const bankX = riverCenter(yn) + side * (riverHalfW(yn) + 34);
      const bankY = yn * H;
      const waterX = riverCenter(yn) + side * (riverHalfW(yn) * 0.42);
      const waterY = bankY + 26 + Math.sin(t * 2.4 + side) * 3.5;
      const rodTipX = bankX - side * 88;
      const rodTipY = bankY - 56 + Math.sin(t * 1.7 + side) * 3.5;

      ctx.save();
      ctx.translate(bankX, bankY);
      ctx.scale(1.28, 1.28);
      ctx.translate(-bankX, -bankY);
      // Boulder / wooden seat on riverbank
      ctx.fillStyle = this.dark ? "#2c241d" : "#785a3d";
      ctx.beginPath(); ctx.ellipse(bankX + side * 2, bankY + 18, 28, 11, 0, 0, Math.PI * 2); ctx.fill();
      // Seated legs hanging toward river
      ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bankX - side * 5, bankY + 8);  ctx.lineTo(bankX - side * 20, bankY + 16); ctx.lineTo(bankX - side * 22, bankY + 32);
      ctx.moveTo(bankX + side * 5, bankY + 8);  ctx.lineTo(bankX - side * 10, bankY + 18); ctx.lineTo(bankX - side * 12, bankY + 34);
      ctx.stroke();
      // Proportionate torso & arms holding rod
      ctx.fillStyle = shirtCol;
      ctx.beginPath(); ctx.roundRect(bankX - 13, bankY - 28, 26, 36, 8); ctx.fill();
      ctx.strokeStyle = shirtCol; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(bankX - side * 8, bankY - 15); ctx.lineTo(bankX - side * 26, bankY - 12); ctx.stroke();
      // Head + woven sunhat
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.arc(bankX - side * 1, bankY - 39, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = this.dark ? "#cbd5e1" : "#d97706";
      ctx.beginPath(); ctx.ellipse(bankX - side * 1, bankY - 45, 22, 6, -0.06 * side, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bankX - side * 1, bankY - 47, 9.5, Math.PI, 0); ctx.fill();
      // Long curved fishing rod + taut line + bobber + ripple
      ctx.strokeStyle = this.dark ? "#e2e8f0" : "#3f2e1f"; ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(bankX - side * 24, bankY - 12);
      ctx.quadraticCurveTo(bankX - side * 56, bankY - 48, rodTipX, rodTipY);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.72)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(rodTipX, rodTipY); ctx.lineTo(waterX, waterY); ctx.stroke();
      ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(waterX, waterY, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(waterX, waterY + 2, 3.2, 0, Math.PI); ctx.fill();
      const rp = (t * 0.55 + (side > 0 ? 0 : 0.45)) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${(1 - rp) * 0.58})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(waterX, waterY + 2, 7 + rp * 22, 3.5 + rp * 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    };
    drawFisherman(0.64, 1, "#14b8a6");   // Right bank fisherman
    drawFisherman(0.76, -1, "#ec4899");  // Left bank fisherman

    // Larger Kite Flyer on Left Paddy Meadow with Colorful Diamond Kite in the Breeze!
    const kfX = W * 0.14, kfY = H * 0.40;
    const kiteX = kfX + 82 + Math.sin(t * 1.4) * 20;
    const kiteY = kfY - 115 + Math.cos(t * 1.8) * 14;
    ctx.save();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.roundRect(kfX - 9, kfY - 24, 18, 26, 6); ctx.fill();
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(kfX + 6, kfY - 16); ctx.lineTo(kfX + 18, kfY - 26); ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(kfX - 7, kfY + 2, 5.5, 18); ctx.fillRect(kfX + 1.5, kfY + 2, 5.5, 18);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(kfX, kfY - 32, 7.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(kfX + 18, kfY - 26); ctx.quadraticCurveTo(kfX + 48, kfY - 56, kiteX, kiteY + 12); ctx.stroke();
    ctx.translate(kiteX, kiteY);
    ctx.rotate(0.22 + Math.sin(t * 2.2) * 0.12);
    ctx.fillStyle = "#ec4899";
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(14, 0); ctx.lineTo(0, 18); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(14, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(Math.sin(t * 5) * 9, 32, Math.cos(t * 4) * 12, 46); ctx.stroke();
    ctx.restore();

    // Adventure Sport — 2 River Kayaks paddling down the emerald river!
    [
      { ynOff: 0.28, lane: -0.18, col: "#ec4899", spd: 0.021 },
      { ynOff: 0.62, lane:  0.18, col: "#38bdf8", spd: 0.018 }
    ].forEach((ky, ki) => {
      const yn = (ky.ynOff + t * ky.spd) % 1;
      const kx = riverCenter(yn) + ky.lane * riverHalfW(yn);
      const kyPos = yn * H;
      const pad = Math.sin(t * 4.2) * 0.45;
      ctx.save();
      ctx.translate(kx, kyPos);
      ctx.scale(3.38, 3.38);
      // Wake V-ripple
      ctx.strokeStyle = "rgba(255,255,255,0.42)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-10, -22); ctx.lineTo(0, -14); ctx.lineTo(10, -22); ctx.stroke();
      // Sleek kayak hull
      ctx.fillStyle = ky.col;
      ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 22, 0, 0, Math.PI * 2); ctx.fill();
      // Paddler + double-bladed paddle
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(0, -1, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(pad);
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-19, 0); ctx.lineTo(19, 0); ctx.stroke();
      ctx.fillStyle = "#14b8a6";
      ctx.beginPath(); ctx.ellipse(-20, 0, 4, 2, 0, 0, Math.PI * 2); ctx.ellipse(20, 0, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      this.hotspots.push({ x: kx, y: kyPos, r: 44, title: "River Kayaking", desc: "Glide through calm backwaters, emerald rivers & mangrove channels." });
    });
  }

  drawKoiFish(ctx, x, y, angle, scale, wig, kind, idx) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    const rp = ((this.time * 0.65 + idx * 0.37) % 1);
    ctx.strokeStyle = `rgba(255,255,255,${(1 - rp) * 0.34})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 2, 12 + rp * 26, 20 + rp * 34, 0, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = "rgba(0,22,28,0.22)";
    ctx.beginPath(); ctx.ellipse(8, 12, 9, 28, 0, 0, Math.PI * 2); ctx.fill();

    // Barbels (delicate koi whiskers!)
    ctx.strokeStyle = "rgba(255,245,235,0.72)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-4, -25); ctx.quadraticCurveTo(-9, -29, -11, -24);
    ctx.moveTo(4, -25); ctx.quadraticCurveTo(9, -29, 11, -24);
    ctx.stroke();

    const fin = Math.sin(wig * 0.7) * 0.24;
    ctx.fillStyle = "rgba(255,250,242,0.84)";
    ctx.save(); ctx.translate(-9, -6); ctx.rotate(-0.6 + fin); ctx.beginPath(); ctx.ellipse(-6, 0, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(9, -6); ctx.rotate(0.6 - fin); ctx.beginPath(); ctx.ellipse(6, 0, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    const tailSwing = Math.sin(wig) * 9.5;
    ctx.fillStyle = kind === "gold" ? "#ffe375" : "#fff6ef";
    ctx.beginPath();
    ctx.moveTo(-3.5, 18); ctx.quadraticCurveTo(tailSwing * 0.6, 30, tailSwing - 9, 41);
    ctx.quadraticCurveTo(tailSwing, 34, tailSwing + 9, 41); ctx.quadraticCurveTo(tailSwing * 0.6, 30, 3.5, 18);
    ctx.closePath(); ctx.fill();

    const bodyCol = kind === "gold" ? "#f5b82e" : kind === "platinum" ? "#f1f5f9" : "#fff8f2";
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(0, -28); ctx.bezierCurveTo(13, -18, 12, 8, tailSwing * 0.35, 22);
    ctx.bezierCurveTo(-12, 8, -13, -18, 0, -28);
    ctx.closePath(); ctx.fill();

    if (kind === "kohaku" || kind === "sanke") {
      ctx.fillStyle = "#ff4e1c";
      ctx.beginPath(); ctx.ellipse(0, -14, 7.5, 8.5, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(1.5, 5, 6.2, 9.5, -0.25, 0, Math.PI * 2); ctx.fill();
    }
    if (kind === "sanke") {
      ctx.fillStyle = "#1b1d24";
      ctx.beginPath(); ctx.ellipse(-4, -3, 3.5, 4.5, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, 11, 2.8, 3.2, -0.2, 0, Math.PI * 2); ctx.fill();
    }
    if (kind === "gold") {
      ctx.fillStyle = "#ff8f1c";
      ctx.beginPath(); ctx.ellipse(0, -12, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (kind === "platinum") {
      ctx.fillStyle = "rgba(255,214,102,0.55)";
      ctx.beginPath(); ctx.ellipse(0, -12, 5.5, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = "#111";
    ctx.beginPath(); ctx.arc(-5.5, -18, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(5.5, -18, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ==================== 3. PAALAI (Desert & Dryland — 900m) ====================
  drawPaalai(ctx, W, H, dt) {
    const t = this.time;
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.56);
    if (this.dark) {
      sky.addColorStop(0, "#170b06"); sky.addColorStop(0.55, "#422010"); sky.addColorStop(1, "#824219");
    } else {
      sky.addColorStop(0, "#e38444"); sky.addColorStop(0.55, "#f7c27d"); sky.addColorStop(1, "#fff1cf");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    const sx = W * 0.68, sy = H * 0.24;
    const sg = ctx.createRadialGradient(sx, sy, 12, sx, sy, Math.min(W, H) * 0.25);
    sg.addColorStop(0, this.dark ? "rgba(255,190,115,0.9)" : "rgba(255,250,225,0.98)");
    sg.addColorStop(0.4, "rgba(255,165,80,0.42)");
    sg.addColorStop(1, "rgba(255,165,80,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, W, H * 0.62);

    // Distant sandstone mesas + natural carved desert arch silhouette
    ctx.fillStyle = this.dark ? "#30170b" : "#c46e42";
    ctx.beginPath();
    ctx.moveTo(0, H * 0.45);
    ctx.lineTo(W * 0.08, H * 0.45); ctx.lineTo(W * 0.13, H * 0.33); ctx.lineTo(W * 0.27, H * 0.33); ctx.lineTo(W * 0.32, H * 0.45);
    ctx.lineTo(W * 0.56, H * 0.45); ctx.lineTo(W * 0.60, H * 0.37); ctx.lineTo(W * 0.72, H * 0.37); ctx.lineTo(W * 0.77, H * 0.45);
    ctx.lineTo(W, H * 0.45); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fill();

    // Subtle heat shimmer bands near horizon
    for (let i = 0; i < 4; i++) {
      const hy = H * (0.40 + i * 0.015);
      ctx.fillStyle = this.dark ? "rgba(255,160,90,0.03)" : "rgba(255,248,220,0.12)";
      ctx.fillRect(0, hy + Math.sin(t * 3 + i) * 3, W, 3);
    }

    // Tiny distant camel caravan crossing along back dune crest!
    const carX = ((t * 0.008) % 1.25 - 0.12) * W;
    const carBaseY = H * 0.46 + Math.sin(carX * 0.0046 + 0.3) * 32 + Math.sin(carX * 0.0096 + 0.3) * 10;
    ctx.fillStyle = this.dark ? "#200f07" : "#6e3819";
    for (let c = 0; c < 4; c++) {
      const cx = carX - c * 22;
      const cy = H * 0.46 + Math.sin(cx * 0.0046 + 0.3) * 32 + Math.sin(cx * 0.0096 + 0.3) * 10 - 2;
      ctx.beginPath(); ctx.ellipse(cx, cy - 6, 6, 3.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 6, cy - 9, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 4, cy - 4, 1.5, 5); ctx.fillRect(cx + 2, cy - 4, 1.5, 5);
    }

    // 4 sculpted sinuous dune layers with parallel curved wind-ripple striations
    const dunes = [
      { y: 0.46, amp: 32, freq: 0.0046, off: 0.3, lit: this.dark ? "#693218" : "#e39f59", shd: this.dark ? "#3a1a0c" : "#b86d32" },
      { y: 0.59, amp: 44, freq: 0.0038, off: 1.7, lit: this.dark ? "#7d3d1c" : "#ebb16c", shd: this.dark ? "#47210d" : "#c27333" },
      { y: 0.73, amp: 48, freq: 0.0035, off: 3.1, lit: this.dark ? "#8c4820" : "#f4c37d", shd: this.dark ? "#54270e" : "#cc7d38" },
      { y: 0.87, amp: 38, freq: 0.0042, off: 4.9, lit: this.dark ? "#5c2b12" : "#d98f49", shd: this.dark ? "#2e1407" : "#a85d22" }
    ];

    dunes.forEach((d, di) => {
      const baseY = H * d.y;
      const duneY = (x) => baseY + Math.sin(x * d.freq + d.off) * d.amp + Math.sin(x * d.freq * 2.1 + d.off) * 10;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + 16; x += 14) ctx.lineTo(x, duneY(x));
      ctx.lineTo(W, H); ctx.closePath();
      const grad = ctx.createLinearGradient(0, baseY - d.amp, W, baseY + d.amp * 2);
      grad.addColorStop(0, d.lit); grad.addColorStop(0.55, d.shd); grad.addColorStop(1, d.lit);
      ctx.fillStyle = grad;
      ctx.fill();

      // Sunlit ridge edge
      ctx.strokeStyle = this.dark ? "rgba(255,195,120,0.32)" : "rgba(255,244,205,0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= W + 16; x += 14) { if (x === 0) ctx.moveTo(x, duneY(x)); else ctx.lineTo(x, duneY(x)); }
      ctx.stroke();

      // Parallel desert sand wind-ripple striations across each slope!
      for (let r = 1; r <= 3; r++) {
        ctx.strokeStyle = this.dark ? `rgba(255,180,110,${0.08 / r})` : `rgba(145,70,22,${0.12 / r})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 24) {
          const ry = duneY(x) + r * 22 + Math.sin(x * 0.015 + di) * 4;
          if (x === 0) ctx.moveTo(x, ry); else ctx.lineTo(x, ry);
        }
        ctx.stroke();
      }

      // Contour micro-dots supporting dune slope
      ctx.font = `600 10px "JetBrains Mono", monospace`;
      ctx.fillStyle = this.dark ? "rgba(255,185,115,0.24)" : "rgba(130,62,18,0.24)";
      for (let x = 8; x < W; x += 16) {
        ctx.fillText(di % 2 === 0 ? "—" : "·", x, duneY(x) + 18 + ((x + di * 19) % 28));
      }
    });

    // Hardy acacia desert tree silhouette on left foreground dune
    const ax = W * 0.14;
    const ay = H * 0.87 + Math.sin(ax * 0.0042 + 4.9) * 38 + 4;
    ctx.strokeStyle = this.dark ? "#200f07" : "#5e2c11";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(ax, ay + 6); ctx.quadraticCurveTo(ax + 4, ay - 26, ax + 14, ay - 46); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ax + 6, ay - 24); ctx.lineTo(ax - 18, ay - 40); ctx.moveTo(ax + 9, ay - 30); ctx.lineTo(ax + 34, ay - 44); ctx.stroke();
    ctx.fillStyle = this.dark ? "#1b0d06" : "#4d2b12";
    ctx.beginPath(); ctx.ellipse(ax + 8, ay - 48, 38, 9, -0.05, 0, Math.PI * 2); ctx.fill();

    // Sweeping wind-blown sand ribbons & glyphs
    ctx.font = `700 11px "JetBrains Mono", monospace`;
    this.sand.forEach((p, idx) => {
      if (!this.reducedMotion) p.x += p.speed * dt;
      if (p.x > 1.06) p.x = -0.06;
      const sxp = p.x * W;
      const syp = p.y * H + Math.sin(t * 2.4 + p.x * 8 + idx) * 9;
      ctx.fillStyle = this.dark ? "rgba(255,212,148,0.52)" : "rgba(255,248,220,0.78)";
      ctx.fillText(p.ch, sxp, syp);
      if (idx % 3 === 0) {
        ctx.strokeStyle = this.dark ? "rgba(255,198,125,0.14)" : "rgba(255,245,210,0.32)";
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(sxp - 46, syp + 2); ctx.lineTo(sxp + 2, syp); ctx.stroke();
      }
    });

    // Adventure Sport — 2 Paragliders soaring gracefully across the golden desert thermals!
    const gliders = [
      { bx: 0.18, by: 0.17, spd: 0.016, sc: 1.10, wing: "#ec4899", trim: "#fde047", phase: 0.3 },
      { bx: 0.34, by: 0.24, spd: 0.014, sc: 0.88, wing: "#14b8a6", trim: "#ffffff", phase: 1.6 },
      { bx: 0.56, by: 0.19, spd: 0.012, sc: 0.94, wing: "#38bdf8", trim: "#fde047", phase: 2.8 },
      { bx: 0.78, by: 0.28, spd: 0.013, sc: 0.76, wing: "#f59e0b", trim: "#ffffff", phase: 4.1 }
    ];
    gliders.forEach((g) => {
      const gx = (((g.bx + t * g.spd) % 1.18) - 0.09) * W;
      const gy = g.by * H + Math.sin(t * 0.9 + g.phase) * 12;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(g.sc, g.sc);
      ctx.rotate(Math.sin(t * 0.7 + g.phase) * 0.06);

      // Curved paraglider canopy wing
      ctx.fillStyle = g.wing;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.quadraticCurveTo(0, -18, 28, 0);
      ctx.quadraticCurveTo(0, -8, -28, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = g.trim;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-24, -2); ctx.quadraticCurveTo(0, -14, 24, -2); ctx.stroke();

      // Suspension lines down to pilot harness
      ctx.strokeStyle = this.dark ? "rgba(255,255,255,0.45)" : "rgba(60,30,10,0.45)";
      ctx.lineWidth = 0.9;
      [-20, -8, 8, 20].forEach((lx) => {
        ctx.beginPath(); ctx.moveTo(lx, -2); ctx.lineTo(0, 22); ctx.stroke();
      });

      // Suspended pilot silhouette
      ctx.fillStyle = "#1e293b";
      ctx.beginPath(); ctx.arc(0, 20, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-3.5, 23, 7, 8, 2.5); ctx.fill();
      ctx.restore();
    });

    // Adventure — Foreground Shadow-Grey Silhouette Camel Riders trekking across the front dune!
    const riders = [
      { base: 0.72, spd: 0.0065, sc: 1.15 },
      { base: 0.62, spd: 0.0065, sc: 1.00 }
    ];
    riders.forEach((rd, idx) => {
      const rx = ((((rd.base - t * rd.spd) % 1.24) + 1.24) % 1.24 - 0.12) * W;
      const ry = H * 0.87 + Math.sin(rx * 0.0042 + 4.9) * 38 + Math.sin(rx * 0.00882 + 4.9) * 10 - 2;
      const stride = Math.sin(t * 3.8 + idx * 1.4) * 5;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.scale(-rd.sc, rd.sc); // Facing left across the dune
      ctx.fillStyle = this.dark ? "rgba(38,40,46,0.92)" : "rgba(72,74,82,0.82)";
      ctx.strokeStyle = this.dark ? "rgba(38,40,46,0.92)" : "rgba(72,74,82,0.82)";
      // Camel body & hump
      ctx.beginPath(); ctx.ellipse(0, -22, 18, 9.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-2, -30, 8.5, Math.PI, 0); ctx.fill();
      // Curved camel neck & head
      ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(14, -22); ctx.quadraticCurveTo(24, -24, 27, -38); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(31, -39, 6.5, 3.8, 0.15, 0, Math.PI * 2); ctx.fill();
      // 4 animated walking legs
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-11, -16); ctx.lineTo(-13 + stride, 2);
      ctx.moveTo(-6, -16);  ctx.lineTo(-5 - stride, 2);
      ctx.moveTo(9, -16);   ctx.lineTo(10 - stride, 2);
      ctx.moveTo(14, -16);  ctx.lineTo(16 + stride, 2);
      ctx.stroke();
      // Saddle blanket & Rider highlighted in our vibrant adventure theme colors (Teal, Blue & Pink)!
      ctx.fillStyle = idx === 0 ? "#14b8a6" : "#38bdf8";
      ctx.beginPath(); ctx.roundRect(-10, -33, 16, 7, 2); ctx.fill();
      ctx.fillStyle = idx === 0 ? "#ec4899" : "#14b8a6";
      ctx.beginPath(); ctx.roundRect(-7, -45, 9, 13, 3); ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.arc(-2.5, -50, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = idx === 0 ? "#38bdf8" : "#ec4899"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-6, -44); ctx.quadraticCurveTo(-14, -46 + Math.sin(t * 5) * 2, -22, -41); ctx.stroke();
      ctx.restore();
    });


    // Adventure Sport — 2x 4x4 Desert Jeep Safaris + 2x Quad Bikes (ATVs) across the dunes!
    [
      { base: 0.14, yFrac: 0.73, amp: 48, freq: 0.0035, off: 3.1, spd: 0.018, col: "#14b8a6" },
      { base: 0.68, yFrac: 0.59, amp: 44, freq: 0.0038, off: 1.7, spd: 0.015, col: "#f59e0b" }
    ].forEach((jp, ji) => {
      const jNorm = (((jp.base + t * jp.spd) % 1.24) + 1.24) % 1.24 - 0.12;
      const jx = jNorm * W;
      const duneFn = (x) => H * jp.yFrac + Math.sin(x * jp.freq + jp.off) * jp.amp + Math.sin(x * jp.freq * 2.1 + jp.off) * 10;
      const jy = duneFn(jx) - 3;
      const slopeAng = Math.atan2(duneFn(jx + 16) - duneFn(jx - 16), 32);
      ctx.save(); ctx.translate(jx, jy); ctx.rotate(slopeAng);
      const jScale = Math.max(0.82, Math.min(1.16, W / 1180)) * (ji === 1 ? 0.84 : 1.0);
      ctx.scale(jScale, jScale);
      for (let d = 0; d < 5; d++) {
        ctx.fillStyle = this.dark ? `rgba(214,158,95,${0.22 - d * 0.036})` : `rgba(255,235,190,${0.44 - d * 0.068})`;
        ctx.beginPath(); ctx.arc(-32 - d * 9, -2 - d * 2, 5 + d * 3.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.roundRect(-34, -22, 6, 14, 2); ctx.fill();
      ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-24, -21); ctx.lineTo(-22, -35); ctx.lineTo(8, -35); ctx.lineTo(14, -21); ctx.stroke();
      ctx.fillStyle = "#ec4899"; ctx.beginPath(); ctx.roundRect(-17, -28, 8, 9, 2.5); ctx.fill();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(-13, -31.5, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.roundRect(-1, -28, 8, 9, 2.5); ctx.fill();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(3, -31.5, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = jp.col; ctx.beginPath(); ctx.roundRect(-28, -22, 58, 14, 4); ctx.fill();
      ctx.fillStyle = "#ec4899"; ctx.fillRect(-26, -15, 54, 3);
      [-17, 17].forEach((wx) => {
        ctx.save(); ctx.translate(wx, -6); ctx.rotate(t * 7.5);
        ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(0, 0, 8.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(0, 0, 4.0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      ctx.restore();
      this.hotspots.push({ x: jx, y: jy - 16, r: 42, title: "4x4 Desert Jeep Safari", desc: "Dune bashing & sunset desert trails across Jaisalmer & Thar." });
    });

    // 2 Quad Bikes (ATVs) tearing across the lower desert dune!
    [
      { base: 0.36, spd: 0.025, col: "#ec4899" },
      { base: 0.84, spd: 0.022, col: "#38bdf8" }
    ].forEach((qb) => {
      const qx = ((((qb.base + t * qb.spd) % 1.20) + 1.20) % 1.20 - 0.10) * W;
      const d87 = (x) => H * 0.87 + Math.sin(x * 0.0042 + 4.9) * 38 + Math.sin(x * 0.00882 + 4.9) * 10;
      const qy = d87(qx) - 2;
      const ang = Math.atan2(d87(qx + 12) - d87(qx - 12), 24);
      ctx.save(); ctx.translate(qx, qy); ctx.rotate(ang);
      ctx.fillStyle = this.dark ? "rgba(214,158,95,0.28)" : "rgba(255,235,190,0.52)";
      ctx.beginPath(); ctx.arc(-22, -4, 7, 0, Math.PI * 2); ctx.arc(-30, -8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = qb.col; ctx.beginPath(); ctx.roundRect(-14, -15, 28, 9, 3); ctx.fill();
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.roundRect(-4, -26, 9, 12, 3); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(2, -29, 4.2, 0, Math.PI * 2); ctx.fill();
      [-10, 10].forEach((wx) => {
        ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(wx, -5, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(wx, -5, 2.6, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
      this.hotspots.push({ x: qx, y: qy - 14, r: 34, title: "Desert Quad Biking (ATV)", desc: "High-adrenaline quad bike rides over open golden sand dunes." });
    });

    if (false) {
      const jNorm = (((0.16 + t * 0.018) % 1.24) + 1.24) % 1.24 - 0.12;
      const jx = jNorm * W;
      const dune73 = (x) => H * 0.73 + Math.sin(x * 0.0035 + 3.1) * 48 + Math.sin(x * 0.00735 + 3.1) * 10;
      const jy = dune73(jx) - 3;
      const slopeAng = Math.atan2(dune73(jx + 16) - dune73(jx - 16), 32);

      ctx.save();
      ctx.translate(jx, jy);
      ctx.rotate(slopeAng);
      const jScale = Math.max(0.95, Math.min(1.22, W / 1150));
      ctx.scale(jScale, jScale);

      // Trailing golden sand-dust plume kicked up behind rear tire
      for (let d = 0; d < 6; d++) {
        const dr = 5 + d * 3.8;
        const dxOff = -32 - d * 9 + Math.sin(t * 6 + d) * 2;
        const dyOff = -2 - d * 2.2;
        ctx.fillStyle = this.dark ? `rgba(214,158,95,${0.26 - d * 0.038})` : `rgba(255,235,190,${0.48 - d * 0.068})`;
        ctx.beginPath(); ctx.arc(dxOff, dyOff, dr, 0, Math.PI * 2); ctx.fill();
      }

      // Dark-Mode desert safari headlights cutting into the night dunes!
      if (this.dark) {
        const hl = ctx.createLinearGradient(30, -14, 118, -8);
        hl.addColorStop(0, "rgba(254, 249, 195, 0.56)");
        hl.addColorStop(1, "rgba(254, 249, 195, 0)");
        ctx.fillStyle = hl;
        ctx.beginPath(); ctx.moveTo(30, -16); ctx.lineTo(118, -32); ctx.lineTo(118, 8); ctx.lineTo(30, -10); ctx.closePath(); ctx.fill();
      }

      // Rear-mounted spare tire
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.roundRect(-34, -22, 6, 14, 2); ctx.fill();

      // Open-top 4x4 roll-cage & windshield frame
      ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-24, -21); ctx.lineTo(-22, -35); ctx.lineTo(8, -35); ctx.lineTo(14, -21);
      ctx.moveTo(-6, -21);  ctx.lineTo(-6, -35);
      ctx.stroke();

      // 2 Adventure Passengers inside the open-top Jeep (Pink & Blue theme gear!)
      ctx.fillStyle = "#ec4899"; ctx.beginPath(); ctx.roundRect(-17, -28, 8, 9, 2.5); ctx.fill();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(-13, -31.5, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38bdf8"; ctx.beginPath(); ctx.roundRect(-1, -28, 8, 9, 2.5); ctx.fill();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(3, -31.5, 3.6, 0, Math.PI * 2); ctx.fill();

      // Rugged 4x4 Jeep body (Teal with Pink adventure stripe & front grille)
      ctx.fillStyle = "#14b8a6";
      ctx.beginPath(); ctx.roundRect(-28, -22, 58, 14, 4); ctx.fill();
      ctx.fillStyle = "#ec4899";
      ctx.fillRect(-26, -15, 54, 3);
      // Front bumper & glowing headlight
      ctx.fillStyle = "#1e293b"; ctx.fillRect(28, -12, 5, 4);
      ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(29, -17, 2.6, 0, Math.PI * 2); ctx.fill();

      // Twin chunky off-road tires with spinning alloy spokes
      [-17, 17].forEach((wx) => {
        ctx.save();
        ctx.translate(wx, -6);
        ctx.rotate(t * 7.5);
        ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(0, 0, 8.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(0, 0, 4.0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ec4899"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-3.5, 0); ctx.lineTo(3.5, 0); ctx.moveTo(0, -3.5); ctx.lineTo(0, 3.5); ctx.stroke();
        ctx.restore();
      });

      ctx.restore();
    }
  }

  // ==================== 4. MULLAI (v24.12.29: Natural Right Waterfall + Extra Splash Mist + Pink Meditator + Grounded Trees + Forested Bg Mountains) ====================
  drawMullai(ctx, W, H, dt) {
    const t = this.time;

    // 1. Lush Misty Emerald Valley Sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (this.dark) {
      sky.addColorStop(0, "#040d12");
      sky.addColorStop(0.36, "#081f24");
      sky.addColorStop(0.74, "#06181a");
      sky.addColorStop(1, "#030d0e");
    } else {
      sky.addColorStop(0, "#bde5df");
      sky.addColorStop(0.34, "#7cc2b5");
      sky.addColorStop(0.70, "#246657");
      sky.addColorStop(1, "#092b27");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 2. Warm Diagonal Forest Sunbeams
    for (let i = 0; i < 3; i++) {
      const rx = W * (0.12 + i * 0.20) + Math.sin(t * 0.22 + i) * 14;
      const beam = ctx.createLinearGradient(rx, 0, rx + W * 0.18, H * 0.85);
      beam.addColorStop(0, this.dark ? "rgba(153,246,228,0.06)" : "rgba(255,253,228,0.22)");
      beam.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(rx - 28, 0); ctx.lineTo(rx + 52, 0);
      ctx.lineTo(rx + W * 0.26, H * 0.88); ctx.lineTo(rx + W * 0.08, H * 0.88);
      ctx.closePath(); ctx.fill();
    }

    // Helper: interpolate mountain ridge Y for placing distant forest trees accurately on background slopes
    const ridgeY = (pts, xf) => {
      for (let i = 0; i < pts.length - 1; i++) {
        if (xf >= pts[i][0] && xf <= pts[i + 1][0]) {
          const u = (xf - pts[i][0]) / Math.max(0.0001, pts[i + 1][0] - pts[i][0]);
          return (pts[i][1] + u * (pts[i + 1][1] - pts[i][1])) * H;
        }
      }
      return H * 0.35;
    };

    const drawMiniBgTree = (tx, ty, h, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(tx, ty - h);
      ctx.lineTo(tx - h * 0.34, ty);
      ctx.lineTo(tx + h * 0.34, ty);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx, ty - h * 0.72);
      ctx.lineTo(tx - h * 0.42, ty + h * 0.18);
      ctx.lineTo(tx + h * 0.42, ty + h * 0.18);
      ctx.closePath();
      ctx.fill();
    };

    // 3. Natural Multi-Layered Mountain Ridges WITH LUSH BACKGROUND FOREST TREES!
    const farPts = [[0, 0.36], [0.14, 0.24], [0.30, 0.31], [0.48, 0.19], [0.68, 0.26], [0.85, 0.14], [1.0, 0.18]];
    const midPts = [[0, 0.45], [0.18, 0.33], [0.38, 0.40], [0.58, 0.27], [0.78, 0.21], [0.94, 0.15], [1.0, 0.20]];

    const drawRange = (pts, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, H);
      pts.forEach(([xf, yf]) => ctx.lineTo(W * xf, H * yf));
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    };

    // Far light-green mountain + distant pine tree line along its slopes
    drawRange(farPts, this.dark ? "#091e1c" : "#569c8e");
    const farTreeCol = this.dark ? "#0d2925" : "#448779";
    for (let i = 0; i < 42; i++) {
      const xf = 0.015 + (i / 41) * 0.96;
      const ry = ridgeY(farPts, xf);
      const th = 10 + (i % 4) * 3.5;
      drawMiniBgTree(W * xf, ry + 3 + (i % 3) * 5, th, farTreeCol);
      if (i % 2 === 0) drawMiniBgTree(W * (xf + 0.008), ry + 18 + (i % 4) * 7, th * 1.1, farTreeCol);
    }

    // Mid semi-light-green mountain + denser conifer clusters across its slopes
    drawRange(midPts, this.dark ? "#071816" : "#347566");
    const midTreeCol = this.dark ? "#0a241f" : "#256153";
    for (let i = 0; i < 38; i++) {
      const xf = 0.01 + (i / 37) * 0.88;
      const ry = ridgeY(midPts, xf);
      const th = 14 + (i % 4) * 5;
      drawMiniBgTree(W * xf, ry + 4 + (i % 3) * 6, th, midTreeCol);
      drawMiniBgTree(W * (xf + 0.011), ry + 26 + (i % 5) * 9, th * 1.15, midTreeCol);
    }

    // 4. Natural Granite Cliff on the RIGHT — Short, Realistic Curve into the Right-Side Pool!
    const lagoonY = H * 0.74;
    const lipX = W + 16;       // Enters naturally from the right edge
    const lipY = H * 0.24;
    const splashX = W * 0.80;  // Curves gently left (NOT far into center!) and plunges down naturally!
    const fw = Math.max(54, Math.min(92, W * 0.072));

    const cliffGrad = ctx.createLinearGradient(W * 0.78, H * 0.14, W, lagoonY);
    cliffGrad.addColorStop(0, this.dark ? "#1b272a" : "#445754");
    cliffGrad.addColorStop(0.5, this.dark ? "#10191c" : "#2b3b3a");
    cliffGrad.addColorStop(1, this.dark ? "#070e10" : "#182424");
    ctx.fillStyle = cliffGrad;
    ctx.beginPath();
    ctx.moveTo(W, H * 0.11);
    ctx.lineTo(W * 0.93, H * 0.16);
    ctx.lineTo(W * 0.89, lipY + 6);
    ctx.bezierCurveTo(W * 0.88, H * 0.42, W * 0.86, H * 0.58, W * 0.84, lagoonY + 14);
    ctx.lineTo(W, lagoonY + 14);
    ctx.closePath();
    ctx.fill();

    // Mossy overhang crest above the right spout
    ctx.fillStyle = this.dark ? "#0b2a20" : "#1d5c45";
    ctx.beginPath();
    ctx.moveTo(W, H * 0.09);
    ctx.quadraticCurveTo(W * 0.93, H * 0.14, W * 0.88, lipY + 4);
    ctx.quadraticCurveTo(W * 0.94, lipY + 12, W, lipY + 4);
    ctx.closePath();
    ctx.fill();

    // 5. NATURAL SHORT-CURVE WATERFALL (Slightly Left, Then Straight Plunge!)
    const bez = (p, x0, y0, c1x, c1y, c2x, c2y, x3, y3) => {
      const m = 1 - p;
      return [
        m*m*m*x0 + 3*m*m*p*c1x + 3*m*p*p*c2x + p*p*p*x3,
        m*m*m*y0 + 3*m*m*p*c1y + 3*m*p*p*c2y + p*p*p*y3
      ];
    };

    const wfGrad = ctx.createLinearGradient(lipX, lipY, splashX, lagoonY);
    wfGrad.addColorStop(0, "rgba(255,255,255,0.0)");
    wfGrad.addColorStop(0.14, "rgba(255,255,255,0.92)");
    wfGrad.addColorStop(0.55, this.dark ? "rgba(153,246,228,0.84)" : "rgba(228,254,254,0.94)");
    wfGrad.addColorStop(0.90, "rgba(255,255,255,0.94)");
    wfGrad.addColorStop(1, "rgba(255,255,255,0.0)");
    ctx.fillStyle = wfGrad;
    ctx.beginPath();
    ctx.moveTo(lipX, lipY - 5);
    ctx.bezierCurveTo(W * 0.87, lipY - 2, W * 0.80, H * 0.42, splashX - fw * 0.50, lagoonY + 8);
    ctx.lineTo(splashX + fw * 0.54, lagoonY + 8);
    ctx.bezierCurveTo(W * 0.85, H * 0.44, W * 0.91, lipY + 16, lipX + 8, lipY + 14);
    ctx.closePath();
    ctx.fill();

    // Silky curved water streams
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.90)" : "rgba(175,248,244,0.60)";
      ctx.lineWidth = Math.max(1.8, (fw / 10) * 0.54);
      const sx = lipX + u * 8, sy = lipY - 3 + u * 15;
      const c1x = W * (0.87 + u * 0.04) + Math.sin(t * 2.4 + i) * 2.5;
      const c1y = lipY + u * 16;
      const c2x = W * (0.80 + u * 0.05);
      const c2y = H * (0.43 + u * 0.02);
      const ex = splashX - fw * 0.46 + u * fw * 0.96;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, ex, lagoonY + 6);
      ctx.stroke();
    }

    // Animated glistening droplets
    for (let k = 0; k < 36; k++) {
      const prog = ((t * (0.85 + (k % 5) * 0.12) + k * 0.11) % 1);
      const u = ((k * 31) % 100) / 100;
      const [px, py] = bez(
        prog,
        lipX + u * 8, lipY - 2 + u * 14,
        W * (0.87 + u * 0.04), lipY + u * 16,
        W * (0.80 + u * 0.05), H * (0.43 + u * 0.02),
        splashX - fw * 0.45 + u * fw * 0.94, lagoonY + 4
      );
      ctx.fillStyle = "rgba(255,255,255,0.90)";
      ctx.beginPath(); ctx.ellipse(px, py, 1.5, 6 + (k % 3) * 3, 0.16 * (1 - prog), 0, Math.PI * 2); ctx.fill();
    }

    // 6. Wide Calm Emerald Lagoon + Ripples + EXTRA BILLOWING SPLASH MIST / SMOKE!
    const lagoon = ctx.createLinearGradient(0, lagoonY, 0, H);
    if (this.dark) {
      lagoon.addColorStop(0, "#0f6b66"); lagoon.addColorStop(0.5, "#094240"); lagoon.addColorStop(1, "#042121");
    } else {
      lagoon.addColorStop(0, "#2dd4bf"); lagoon.addColorStop(0.45, "#14918d"); lagoon.addColorStop(1, "#0b5254");
    }
    ctx.fillStyle = lagoon;
    ctx.fillRect(0, lagoonY, W, H - lagoonY);

    for (let r = 0; r < 5; r++) {
      const rp = ((t * 0.34 + r * 0.20) % 1);
      ctx.strokeStyle = `rgba(235,255,255,${(1 - rp) * 0.50})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(splashX, lagoonY + 14 + rp * 18, 46 + rp * (fw * 2.5), 8 + rp * 19, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Extra billowing waterfall plunge mist / smoke clouds!
    for (let m = 0; m < 11; m++) {
      const mx = splashX + (m - 5) * (fw * 0.26) + Math.sin(t * 0.9 + m * 0.8) * 14;
      const my = lagoonY + 1 + Math.cos(t * 0.8 + m) * 7 - (m % 3) * 6;
      const rad = 46 + (m % 3) * 22;
      const mg = ctx.createRadialGradient(mx, my, 6, mx, my, rad);
      mg.addColorStop(0, this.dark ? "rgba(205,246,246,0.44)" : "rgba(250,255,255,0.72)");
      mg.addColorStop(0.55, this.dark ? "rgba(155,226,226,0.18)" : "rgba(232,254,254,0.32)");
      mg.addColorStop(1, "rgba(232,254,254,0)");
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(mx, my, rad, 0, Math.PI * 2); ctx.fill();
    }

    // 7. NATURAL HUMAN MEDITATING IN VIBRANT PINK SHIRT (Pops cleanly against teal water!)
    const medX = W * 0.54, medY = lagoonY + 28;
    ctx.save();
    ctx.translate(medX, medY);
    const medScale = Math.max(0.78, Math.min(0.94, W / 1360));
    ctx.scale(medScale, medScale);

    // Flat mossy boulder
    ctx.fillStyle = this.dark ? "#1b2628" : "#445452";
    ctx.beginPath(); ctx.ellipse(0, 14, 44, 15, -0.02, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = this.dark ? "#103a2c" : "#2c6b4e";
    ctx.beginPath(); ctx.ellipse(-6, 8, 28, 6, -0.02, 0, Math.PI * 2); ctx.fill();

    // Crossed legs in dark trek pants
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.ellipse(-15, -1, 16, 6, 0.16, 0, Math.PI * 2);
    ctx.ellipse(15, -1, 16, 6, -0.16, 0, Math.PI * 2);
    ctx.fill();

    // Vibrant Rose-Pink outdoor shirt/hoodie (stands out crisply against emerald/teal water!)
    ctx.fillStyle = "#ec4899";
    ctx.beginPath(); ctx.roundRect(-11, -30, 22, 27, 7); ctx.fill();

    // Arms resting calmly on knees with open palms
    ctx.strokeStyle = "#ec4899"; ctx.lineWidth = 4.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-10, -23); ctx.lineTo(-20, -12); ctx.lineTo(-17, -4);
    ctx.moveTo(10, -23);  ctx.lineTo(20, -12);  ctx.lineTo(17, -4);
    ctx.stroke();
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(-17, -4, 3.0, 0, Math.PI * 2); ctx.arc(17, -4, 3.0, 0, Math.PI * 2); ctx.fill();

    // Natural human head & hair
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(0, -39, 7.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath(); ctx.arc(0, -41.5, 7.8, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.restore();

    // 7B. 3-4 People Sitting in Prayer / Mindfulness directly opposite the Meditation Stone!
    [
      { ox: 72, oy: 12, col: "#38bdf8" },
      { ox: 102, oy: 18, col: "#14b8a6" },
      { ox: 132, oy: 10, col: "#f59e0b" }
    ].forEach((pr) => {
      const px = medX + pr.ox, py = medY + pr.oy;
      ctx.save(); ctx.translate(px, py); ctx.scale(0.84, 0.84);
      ctx.fillStyle = this.dark ? "#1b2628" : "#445452";
      ctx.beginPath(); ctx.ellipse(0, 10, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pr.col; ctx.beginPath(); ctx.roundRect(-7, -18, 14, 18, 5); ctx.fill();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(0, -24, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      this.hotspots.push({ x: px, y: py - 10, r: 28, title: "Mindfulness & Forest Retreat", desc: "Guided meditation & quiet spiritual retreats beside forest waterfalls." });
    });
    this.hotspots.push({ x: medX, y: medY - 14, r: 38, title: "Waterfall Meditation", desc: "Unwind on mossy riverside boulders in the mist of hidden waterfalls." });

    // 7C. 3 Swimmers enjoying the emerald waterfall lagoon!
    [
      { bx: 0.44, by: 0.87, spd: 0.010, col: "#ec4899", ph: 0.2 },
      { bx: 0.62, by: 0.91, spd: -0.009, col: "#38bdf8", ph: 2.1 },
      { bx: 0.72, by: 0.84, spd: 0.008, col: "#facc15", ph: 4.0 }
    ].forEach((sw) => {
      const sx = (((sw.bx + t * sw.spd) % 0.42) + 0.42) % 0.42 + 0.42;
      const x = sx * W, y = sw.by * H + Math.sin(t * 2.2 + sw.ph) * 3;
      const stroke = Math.sin(t * 4.5 + sw.ph) * 7;
      ctx.save(); ctx.translate(x, y);
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 2, 16 + Math.abs(stroke) * 0.5, 5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = sw.col; ctx.beginPath(); ctx.ellipse(-4, 0, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(7, -2, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(2, -1); ctx.lineTo(10, -5 + stroke * 0.4); ctx.stroke();
      ctx.restore();
      this.hotspots.push({ x, y, r: 30, title: "Natural Pool Swimming", desc: "Swim in crystal-clear natural waterfall lagoons & forest pools." });
    });

    // 7D. Balanced Stone-Stacking Cairns above the Trekkers' Trail!
    [
      { cx: W * 0.16, cy: H * 0.78 },
      { cx: W * 0.22, cy: H * 0.75 }
    ].forEach((st) => {
      [11, 8.5, 6.5, 4.5, 3].forEach((rad, i) => {
        ctx.fillStyle = i % 2 === 0 ? (this.dark ? "#64748b" : "#94a3b8") : (this.dark ? "#475569" : "#64748b");
        ctx.beginPath(); ctx.ellipse(st.cx + Math.sin(i) * 1.2, st.cy - i * 6.5, rad, rad * 0.48, 0, 0, Math.PI * 2); ctx.fill();
      });
      this.hotspots.push({ x: st.cx, y: st.cy - 14, r: 28, title: "Trail Cairns & Stone Balancing", desc: "Classic Himalayan & Western Ghats trail markers stacked by travelers." });
    });

    // 8. SOLID GREEN LEFT BANK + STRICTLY GROUNDED PINE TREES + FULL TREKKING TRAIL TO GREEN EDGE!
    const drawDetailedPine = (tx, baseY, treeH, trunkCol, foliageCol, hiCol, idx) => {
      const sway = Math.sin(t * 0.95 + idx * 0.8) * 2.5;
      ctx.fillStyle = trunkCol;
      ctx.fillRect(tx - treeH * 0.032, baseY - treeH * 0.34, treeH * 0.064, treeH * 0.36);
      for (let tier = 0; tier < 6; tier++) {
        const frac = tier / 6;
        const yTop = baseY - treeH + frac * (treeH * 0.68);
        const yBot = yTop + treeH * 0.24;
        const hw = treeH * (0.08 + frac * 0.22);
        const s = sway * (1 - frac * 0.8);
        ctx.fillStyle = foliageCol;
        ctx.beginPath(); ctx.moveTo(tx + s, yTop); ctx.lineTo(tx - hw + s * 0.3, yBot); ctx.lineTo(tx + hw + s * 0.3, yBot); ctx.closePath(); ctx.fill();
        ctx.fillStyle = hiCol;
        ctx.beginPath(); ctx.moveTo(tx + s, yTop); ctx.lineTo(tx + s * 0.4, yBot); ctx.lineTo(tx + hw + s * 0.3, yBot); ctx.closePath(); ctx.fill();
      }
    };

    // Left green forest bank (ends cleanly at x = 0.38*W -> 0.42*W)
    ctx.fillStyle = this.dark ? "#061813" : "#18523e";
    ctx.beginPath();
    ctx.moveTo(0, H); ctx.lineTo(0, H * 0.56);
    ctx.bezierCurveTo(W * 0.16, H * 0.54, W * 0.30, H * 0.68, W * 0.39, H * 0.86);
    ctx.lineTo(W * 0.42, H); ctx.closePath(); ctx.fill();

    // Strictly grounded pine trees — EVERY trunk sits squarely ON solid green earth, ZERO in water!
    const groundedPines = [
      { xf: 0.03, yf: 0.72, hf: 0.25 },
      { xf: 0.07, yf: 0.68, hf: 0.27 },
      { xf: 0.11, yf: 0.73, hf: 0.24 },
      { xf: 0.15, yf: 0.70, hf: 0.26 },
      { xf: 0.19, yf: 0.74, hf: 0.23 },
      { xf: 0.23, yf: 0.76, hf: 0.22 }
    ];
    groundedPines.forEach((p, i) => {
      drawDetailedPine(W * p.xf, H * p.yf, H * p.hf,
        this.dark ? "#1a130f" : "#3a271b", this.dark ? "#0a2a20" : "#1c6348", this.dark ? "#103d2f" : "#288260", i + 30);
    });

    // Open winding trekking trail extending COMPLETELY to the green bank edge!
    ctx.fillStyle = this.dark ? "#3b3026" : "#b89b72";
    ctx.beginPath();
    ctx.moveTo(W * 0.04, H);
    ctx.quadraticCurveTo(W * 0.16, H * 0.84, W * 0.372, H * 0.825);
    ctx.lineTo(W * 0.390, H * 0.862);
    ctx.quadraticCurveTo(W * 0.21, H * 0.90, W * 0.16, H);
    ctx.closePath();
    ctx.fill();

    // Wooden Direction Signboard ("WATERFALL TRAIL →") planted cleanly on solid green earth
    const signX = W * 0.28, signY = H * 0.815;
    ctx.save();
    ctx.fillStyle = this.dark ? "#3b2718" : "#6b4423";
    ctx.fillRect(signX - 3, signY - 46, 6, 48);
    ctx.fillStyle = this.dark ? "#543822" : "#8c5a30";
    ctx.beginPath();
    ctx.moveTo(signX - 42, signY - 42); ctx.lineTo(signX + 46, signY - 42);
    ctx.lineTo(signX + 56, signY - 33); ctx.lineTo(signX + 46, signY - 24); ctx.lineTo(signX - 42, signY - 24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fef3c7";
    ctx.font = `700 8.5px "JetBrains Mono", monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("WATERFALL TRAIL →", signX + 4, signY - 33);
    ctx.restore();

    // Visible hiking couple walking along the full trail (+ night headlamps in Dark Mode!)
    const tp = (t * 0.055) % 1;
    const baseHX = W * (0.10 + tp * 0.18);
    const baseHY = H * (0.94 - tp * 0.09);
    [
      { offX: 0,  offY: 0,  coat: "#ec4899", pack: "#1e293b", ph: 0,   sc: 1.26 },
      { offX: 28, offY: -5, coat: "#14b8a6", pack: "#334155", ph: 1.6, sc: 1.16 }
    ].forEach((hk) => {
      const hx = baseHX + hk.offX, hy = baseHY + hk.offY;
      const step = Math.sin(t * 4.2 + hk.ph) * 5;
      ctx.save();
      ctx.translate(hx, hy); ctx.scale(hk.sc, hk.sc);
      if (this.dark) {
        const lg = ctx.createLinearGradient(4, -24, 62, -8);
        lg.addColorStop(0, "rgba(254, 249, 195, 0.52)");
        lg.addColorStop(1, "rgba(254, 249, 195, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(4, -25); ctx.lineTo(62, -32); ctx.lineTo(62, -2); ctx.lineTo(4, -22); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 3.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(step, 16); ctx.moveTo(0, 0); ctx.lineTo(-step, 16); ctx.stroke();
      ctx.fillStyle = hk.pack; ctx.beginPath(); ctx.roundRect(-10, -17, 7, 14, 2.5); ctx.fill();
      ctx.fillStyle = hk.coat; ctx.beginPath(); ctx.roundRect(-5, -18, 11, 18, 4); ctx.fill();
      ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(1, -24, 5.0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(6, -10); ctx.lineTo(13 + step * 0.4, 16); ctx.stroke();
      ctx.restore();
    });

    // Far-left & upper-right framing pines
    [0.01, 0.045].forEach((xf, i) => {
      drawDetailedPine(W * xf, H + 16, H * (0.36 + i * 0.07),
        this.dark ? "#120d0a" : "#2a1b12", this.dark ? "#051b15" : "#0f3f2f", this.dark ? "#0b2e24" : "#185943", i);
    });
    [
      { xf: 0.955, yf: 0.145, hf: 0.135 },
      { xf: 0.985, yf: 0.132, hf: 0.155 }
    ].forEach((p, i) => {
      drawDetailedPine(W * p.xf, H * p.yf, H * p.hf,
        this.dark ? "#120d0a" : "#2a1b12", this.dark ? "#072019" : "#144d39", this.dark ? "#0e3328" : "#1f6b50", i + 40);
    });

    // 9. Drifting Forest Fireflies
    this.fireflies.forEach((f) => {
      if (!this.reducedMotion) f.x += Math.sin(t * 0.65 + f.phase) * f.speed * dt;
      const fx = f.x * W;
      const fy = f.y * H + Math.cos(t * 1.05 + f.phase) * 12;
      const glow = 0.25 + 0.75 * Math.pow(Math.sin(t * 2.0 + f.phase) * 0.5 + 0.5, 2);
      ctx.fillStyle = this.dark ? `rgba(153,246,228,${glow * 0.82})` : `rgba(255,250,200,${glow * 0.62})`;
      ctx.beginPath(); ctx.arc(fx, fy, 1.5 + glow * 1.8, 0, Math.PI * 2); ctx.fill();
    });
  }

  // ==================== 5. KURINJI (Everest Summit — 8,849m) ====================
  drawKurinji(ctx, W, H, dt) {
    const t = this.time;
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.74);
    if (this.dark) {
      sky.addColorStop(0, "#040812"); sky.addColorStop(0.55, "#121f3b"); sky.addColorStop(1, "#3d2c4d");
    } else {
      sky.addColorStop(0, "#1f4e8c"); sky.addColorStop(0.48, "#6a9ed6"); sky.addColorStop(0.82, "#d8e6f7"); sky.addColorStop(1, "#ffd8c7");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Crisp twinkling high-altitude stars + subtle futuristic constellation filaments
    ctx.save();
    ctx.strokeStyle = this.dark ? "rgba(180,215,255,0.09)" : "rgba(255,255,255,0.12)";
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 18; i++) {
      const s1 = this.stars[i], s2 = this.stars[(i + 5) % this.stars.length];
      const dx = (s1.x - s2.x) * W, dy = (s1.y - s2.y) * H;
      if (dx * dx + dy * dy < 32000) {
        ctx.beginPath();
        ctx.moveTo(s1.x * W, s1.y * H);
        ctx.lineTo(s2.x * W, s2.y * H);
        ctx.stroke();
      }
    }
    ctx.restore();
    this.stars.forEach((s) => {
      const tw = 0.35 + 0.65 * (Math.sin(t * 2.0 + s.phase) * 0.5 + 0.5);
      ctx.fillStyle = `rgba(255,255,255,${this.dark ? tw * 0.85 : tw * 0.32})`;
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill();
    });

    const px = W * 0.50, py = H * 0.22;
    const halo = ctx.createRadialGradient(px, py, 20, px, py, Math.min(W, H) * 0.44);
    halo.addColorStop(0, this.dark ? "rgba(255,190,145,0.28)" : "rgba(255,250,242,0.78)");
    halo.addColorStop(1, "rgba(255,250,242,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // Iconic Everest jet-stream snow banner plume whipping off the apex!
    for (let i = 0; i < 6; i++) {
      const pLen = W * (0.14 + i * 0.045);
      const pWave = Math.sin(t * 2.1 + i * 0.8) * (7 + i * 3);
      ctx.fillStyle = this.dark ? `rgba(220,235,255,${0.08 - i * 0.01})` : `rgba(255,255,255,${0.26 - i * 0.032})`;
      ctx.beginPath();
      ctx.moveTo(px, py + 2);
      ctx.quadraticCurveTo(px + pLen * 0.5, py - 12 + pWave, px + pLen, py + 8 + pWave * 1.4);
      ctx.quadraticCurveTo(px + pLen * 0.5, py + 18 + pWave, px, py + 10);
      ctx.closePath(); ctx.fill();
    }

    // Far Himalayan range
    ctx.fillStyle = this.dark ? "#19233b" : "#88a3c7";
    ctx.beginPath();
    ctx.moveTo(0, H);
    const farPts = [0, 0.14, 0.28, 0.42, 0.56, 0.70, 0.86, 1.0];
    const farYs  = [0.68, 0.52, 0.60, 0.44, 0.50, 0.42, 0.57, 0.65];
    farPts.forEach((xf, i) => ctx.lineTo(W * xf, H * farYs[i]));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

    // Detailed glacier peak renderer with blue-ice crevasse facets & contour glyphs
    const drawPeak = (cx, topY, baseL, baseR, litCol, shdCol, iceCol) => {
      ctx.fillStyle = litCol;
      ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(baseL, H); ctx.lineTo(cx + (baseR - baseL) * 0.05, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shdCol;
      ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx + (baseR - baseL) * 0.05, H); ctx.lineTo(baseR, H); ctx.closePath(); ctx.fill();
      // Wind-scoured blue-ice sub-ridge facet
      ctx.fillStyle = iceCol;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx - (cx - baseL) * 0.26, topY + (H - topY) * 0.38);
      ctx.lineTo(cx + (baseR - cx) * 0.04, topY + (H - topY) * 0.28);
      ctx.closePath(); ctx.fill();

      ctx.font = `700 10px "JetBrains Mono", monospace`;
      ctx.fillStyle = this.dark ? "rgba(255,235,215,0.48)" : "rgba(255,255,255,0.82)";
      for (let s = 1; s < 22; s++) {
        const f = s / 22;
        ctx.fillText(s === 1 ? "▲" : "╱", cx + (baseL - cx) * f - 4, topY + (H - topY) * f);
        ctx.fillText(s % 3 === 0 ? "8" : "╲", cx + (baseR - cx) * f - 4, topY + (H - topY) * f);
      }
    };

    drawPeak(W * 0.16, H * 0.42, -W * 0.12, W * 0.44, this.dark ? "#8da3c4" : "#f0f5fc", this.dark ? "#1e2a45" : "#617ea8", this.dark ? "#46608a" : "#bfd5ef");
    drawPeak(W * 0.84, H * 0.39, W * 0.56, W * 1.12, this.dark ? "#95aacb" : "#f2f6fd", this.dark ? "#18233c" : "#55719c", this.dark ? "#3e5880" : "#bad0eb");
    drawPeak(px, py, W * 0.13, W * 0.87, this.dark ? "#d8e4f7" : "#ffffff", this.dark ? "#203052" : "#5675a3", this.dark ? "#54739e" : "#c6dbf5");

        // Subtle background summit plaque anchored at the top of Mount Everest (no foreground meter)
    ctx.save();
    ctx.font = `600 10px "JetBrains Mono", monospace`;
    const badgeText = "MOUNT EVEREST · 8,848.86m";
    const bw = ctx.measureText(badgeText).width + 18;
    const bh = 20;
    const bx = px - bw / 2;
    const by = Math.max(12, py - 30);
    ctx.fillStyle = this.dark ? "rgba(10, 18, 34, 0.56)" : "rgba(255, 255, 255, 0.58)";
    ctx.strokeStyle = this.dark ? "rgba(255, 255, 255, 0.22)" : "rgba(15, 23, 36, 0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = this.dark ? "rgba(235, 243, 255, 0.85)" : "rgba(15, 23, 36, 0.78)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeText, px, by + bh / 2 + 0.5);
    ctx.restore();

    // Two fluttering Tibetan Lungta prayer-flag strings across ridge
    const fCol = ["#2979ff", "#ffffff", "#ff5500", "#1fa34a", "#ffc400"];
    [[0.44, py + 38, 10], [0.39, py + 76, 11]].forEach(([xStart, y0, count], lineIdx) => {
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(W * xStart, y0); ctx.lineTo(W * (xStart + count * 0.011), y0 + 12); ctx.stroke();
      for (let i = 0; i < count; i++) {
        const fx = W * (xStart + i * 0.011);
        const wave = Math.sin(t * 4.8 + i * 0.7 + lineIdx) * 3.5;
        ctx.fillStyle = fCol[i % fCol.length];
        ctx.fillRect(fx, y0 + i * 1.1 + wave, 6, 8);
      }
    });


    // Clear, Unmistakable Downhill Alpine Skiers carving S-curves down Everest's sunlit snow slope!
    for (let sk = 0; sk < 2; sk++) {
      const sp = ((t * (0.068 + sk * 0.014) + sk * 0.45) % 1);
      const slopeX = (p) => px - W * (0.03 + p * 0.26) + Math.sin(p * 11 + sk * 1.7) * 28;
      const slopeY = (p) => py + (H - py) * (0.18 + p * 0.66);
      const sx = slopeX(sp);
      const sy = slopeY(sp);

      // Twin carved S-curve ski tracks trailing behind the skier in the snow!
      ctx.strokeStyle = this.dark ? "rgba(148,197,255,0.42)" : "rgba(100,135,175,0.48)";
      ctx.lineWidth = 1.6;
      [-3, 3].forEach((off) => {
        ctx.beginPath();
        for (let step = 0; step <= 14; step++) {
          const pTrail = Math.max(0, sp - step * 0.012);
          const tx = slopeX(pTrail) + off;
          const ty = slopeY(pTrail) + 8;
          if (step === 0) ctx.moveTo(tx, ty);
          else ctx.lineTo(tx, ty);
        }
        ctx.stroke();
      });

      // Dynamic billowing white powder spray kicked up behind the skis
      for (let pw = 0; pw < 5; pw++) {
        const pr = 4 + pw * 2.5;
        ctx.fillStyle = `rgba(255,255,255,${0.65 - pw * 0.11})`;
        ctx.beginPath();
        ctx.arc(sx + 10 + pw * 5, sy + 6 - pw * 3, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Detailed Downhill Skier Figure (Parallel Skis + Bent Legs + Jacket + Backpack + Helmet/Goggles + Ski Poles)
      const dx = slopeX(sp + 0.01) - sx;
      const dy = slopeY(sp + 0.01) - sy;
      const heading = Math.atan2(dy, dx);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(1.18, 1.18);

      // Twin long parallel skis angled down the slope
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-18, 12); ctx.lineTo(14, 3);
      ctx.moveTo(-15, 16); ctx.lineTo(17, 7);
      ctx.stroke();

      // Bent athletic ski legs
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-2, 8); ctx.lineTo(-5, 1); ctx.lineTo(1, -4);
      ctx.moveTo(4, 10); ctx.lineTo(1, 2); ctx.lineTo(5, -3);
      ctx.stroke();

      // Forward-leaning insulated ski jacket (Rose-Pink or Luminous Teal)
      ctx.fillStyle = sk === 0 ? "#ec4899" : "#14b8a6";
      ctx.beginPath();
      ctx.roundRect(-5, -15, 11, 13, 4);
      ctx.fill();

      // Ski backpack
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.roundRect(4, -14, 5, 10, 2);
      ctx.fill();

      // Ski helmet + reflective goggles (+ night fog-light beam in Dark Mode!)
      if (this.dark) {
        const sg = ctx.createLinearGradient(-6, -19, -76, 8);
        sg.addColorStop(0, "rgba(254, 249, 195, 0.55)");
        sg.addColorStop(1, "rgba(254, 249, 195, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.moveTo(-6, -20); ctx.lineTo(-76, -8); ctx.lineTo(-68, 22); ctx.lineTo(-5, -17); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-2, -19, 4.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = this.dark ? "#fef08a" : "#38bdf8";
      ctx.fillRect(-6, -20.5, 4.5, 2.5);

      // Two ski poles angled backward
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4, -9); ctx.lineTo(14, -4);
      ctx.moveTo(1, -8); ctx.lineTo(18, -1);
      ctx.stroke();

      ctx.restore();
    }

    // Adventure Sport — 4 Well-Spaced Roped Alpine Mountaineers with rich gear & visible climbing rope (+ Night Headlamps!)
    const climbP = (t * 0.018) % 1;
    const team = [
      { dOff: 0.00, coat: "#ec4899", pack: "#1e293b", ph: 0.0 },
      { dOff: 0.24, coat: "#38bdf8", pack: "#334155", ph: 1.5 },
      { dOff: 0.48, coat: "#14b8a6", pack: "#1e293b", ph: 3.0 },
      { dOff: 0.72, coat: "#f59e0b", pack: "#334155", ph: 4.5 }
    ].map((m) => {
      const p = climbP * 0.34 - m.dOff * 0.55;
      return {
        ...m,
        x: px + W * (0.145 - p * 0.145),
        y: py + (H - py) * (0.42 - p * 0.34)
      };
    });

    // Clear, unmistakable curved yellow safety climbing rope linking all 4 well-spaced alpinists!
    ctx.strokeStyle = "rgba(250, 204, 21, 0.94)";
    ctx.lineWidth = 1.75;
    for (let i = 0; i < team.length - 1; i++) {
      const a = team[i], b = team[i + 1];
      ctx.beginPath();
      ctx.moveTo(a.x + 2, a.y - 3);
      ctx.quadraticCurveTo((a.x + b.x) / 2 - 5, (a.y + b.y) / 2 + 12, b.x - 2, b.y - 3);
      ctx.stroke();
    }

    team.forEach((cl) => {
      const step = Math.sin(t * 3.0 + cl.ph) * 4.0;
      ctx.save();
      ctx.translate(cl.x, cl.y);
      ctx.scale(1.12, 1.12);

      // Nighttime headlamp & fog-light cone slicing into the dark summit slope!
      if (this.dark) {
        const hg = ctx.createLinearGradient(-4, -20, -74, -44);
        hg.addColorStop(0, "rgba(254, 249, 195, 0.65)");
        hg.addColorStop(0.5, "rgba(254, 240, 138, 0.22)");
        hg.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.moveTo(-4, -21); ctx.lineTo(-74, -56); ctx.lineTo(-66, -24); ctx.lineTo(-3, -18);
        ctx.closePath(); ctx.fill();
      }

      // Mountaineering boots + steel crampon spikes
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(-5 + step, 12); ctx.moveTo(2, 0); ctx.lineTo(5 - step, 12); ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(-7 + step, 11.5, 4.5, 1.8);
      ctx.fillRect(3 - step, 11.5, 4.5, 1.8);

      // High-altitude expedition backpack + rolled sleeping pad on top
      ctx.fillStyle = cl.pack; ctx.beginPath(); ctx.roundRect(3.5, -16, 6.5, 13, 2); ctx.fill();
      ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.ellipse(7, -17, 4, 1.8, 0, 0, Math.PI * 2); ctx.fill();

      // Insulated down summit suit + climbing harness belt
      ctx.fillStyle = cl.coat; ctx.beginPath(); ctx.roundRect(-5, -16, 10.5, 16, 3.5); ctx.fill();
      ctx.fillStyle = "#facc15"; ctx.fillRect(-5, -4, 10.5, 2.0); // Harness waist belt

      // Climbing helmet + dark glacier goggles
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, -20, 4.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = this.dark ? "#fef08a" : "#0f172a";
      ctx.fillRect(-4.5, -21.2, 4.2, 2.2);

      // Forward arm planting steel ice-axe into snow slope
      ctx.strokeStyle = cl.coat; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-3, -12); ctx.lineTo(-9, -6); ctx.stroke();
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-7, -10); ctx.lineTo(-16, 5); ctx.moveTo(-18, 2); ctx.lineTo(-12, 6); ctx.stroke();
      ctx.restore();
    });

    // Base Camp Expedition Dome Tents glowing warmly on the lower glacier ridge!
    [
      { tx: W * 0.28, ty: H * 0.76, col: "#f59e0b" },
      { tx: W * 0.34, ty: H * 0.79, col: "#ec4899" },
      { tx: W * 0.68, ty: H * 0.77, col: "#14b8a6" }
    ].forEach((tn) => {
      ctx.save(); ctx.translate(tn.tx, tn.ty);
      if (this.dark) {
        const tg = ctx.createRadialGradient(0, -4, 2, 0, -4, 34);
        tg.addColorStop(0, "rgba(254, 240, 138, 0.52)"); tg.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(0, -4, 34, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = tn.col;
      ctx.beginPath(); ctx.arc(0, 0, 14, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(0, -9); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
      this.hotspots.push({ x: tn.tx, y: tn.ty - 6, r: 30, title: "High-Altitude Base Camp", desc: "Expedition dome tents, acclimatization pacing & summit logistics." });
    });

    // Golden-pink alpenglow sea of clouds hugging lower ridges
    for (let i = 0; i < 8; i++) {
      const cx = ((i * 0.16 + t * 0.004) % 1.2 - 0.1) * W;
      const cy = H * (0.83 + (i % 2) * 0.06);
      const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 145);
      cg.addColorStop(0, this.dark ? "rgba(180,145,195,0.20)" : "rgba(255,232,222,0.58)");
      cg.addColorStop(1, "rgba(255,232,222,0)");
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(cx, cy, 170, 48, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Drifting high-altitude crystalline snow
    ctx.font = `700 11px "JetBrains Mono", monospace`;
    this.snow.forEach((p, idx) => {
      if (!this.reducedMotion) {
        p.y += p.speedY * dt;
        p.x += Math.sin(t * 0.9 + idx) * p.driftX * dt;
      }
      if (p.y > 1.04) p.y = -0.04;
      if (p.x > 1.04) p.x = -0.04;
      if (p.x < -0.04) p.x = 1.04;
      const sx = p.x * W, sy = p.y * H;
      ctx.fillStyle = `rgba(255,255,255,${this.dark ? 0.68 : 0.85})`;
      if (idx % 2 === 0) ctx.fillText(p.ch, sx, sy);
      else { ctx.beginPath(); ctx.arc(sx, sy, p.size, 0, Math.PI * 2); ctx.fill(); }
    });
  }
}
