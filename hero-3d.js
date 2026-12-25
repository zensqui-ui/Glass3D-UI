// Unwritten Itinerary — hero-3d.js (v26.2.0 — Rich, Crisp, High-Detail 3D Diorama)
// Balanced Studio Lighting (Zero Bleaching) + Branded "UI / Unwritten Itinerary" 3D Models
//   Stage 0: Solo Mountaineer on Alpine Ridge (UI Branded Expedition Pack + Ice Axe + Rope + Prayer Flags)
//   Stage 1: Adventure Touring Motorbike + Couple (UI Branded Fuel Tank & Panniers + Twin Exhausts + Discs)
//   Stage 2: Expedition 4x4 SUV + 4 Passengers (UI Grille Badge + Side Decals + Roof Rack + Spare Cover)

export class Hero3DScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.active = true;
    this.dark = false;
    this.reducedMotion = false;
    this.rafId = 0;
    this.time = 0;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.dragRotY = 0;
    this.isDragging = false;
    this.dragX = 0;

    this.targetStage = 0;
    this.currentStage = 0;
    this.flipProgress = 1;
    this.flipFrom = 0;

    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.models = [];
    this.wheels = [];
    this.carWheels = [];
    this.nightBeams = [];

    this.init();
  }

  // Crisp high-DPI canvas decal texture for "UI" / "UNWRITTEN ITINERARY" branding on 3D gear & vehicles
  makeBrandDecal(mode = "ui_badge", bgHex = "#0e121d", fgHex = "#ffffff") {
    const THREE = window.THREE;
    const c = document.createElement("canvas");
    c.width = mode === "banner" ? 512 : 256;
    c.height = mode === "banner" ? 128 : 256;
    const g = c.getContext("2d");

    g.fillStyle = bgHex;
    g.fillRect(0, 0, c.width, c.height);

    if (mode === "ui_badge") {
      // Cyberpunk UI emblem
      const grd = g.createLinearGradient(0, 0, 256, 256);
      grd.addColorStop(0, "#FF2E93");
      grd.addColorStop(1, "#38BDF8");
      g.strokeStyle = grd;
      g.lineWidth = 14;
      g.strokeRect(14, 14, 228, 228);

      g.fillStyle = fgHex;
      g.font = "900 112px Inter, system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("UI", 128, 120);

      g.fillStyle = "#38BDF8";
      g.font = "700 20px monospace";
      g.fillText("UNWRITTEN", 128, 198);
    } else if (mode === "banner") {
      const grd = g.createLinearGradient(0, 0, 512, 0);
      grd.addColorStop(0, "#FF2E93");
      grd.addColorStop(1, "#14B8A6");
      g.fillStyle = grd;
      g.fillRect(0, 0, 512, 10);
      g.fillRect(0, 118, 512, 10);

      g.fillStyle = fgHex;
      g.font = "900 42px Inter, system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("UNWRITTEN ITINERARY", 256, 66);
    } else if (mode === "plate") {
      g.fillStyle = "#f8fafc";
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "#0f172a";
      g.lineWidth = 14;
      g.strokeRect(10, 10, 236, 236);
      g.fillStyle = "#0f172a";
      g.font = "900 72px monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("UI·01", 128, 132);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  init() {
    if (typeof window.THREE === "undefined") {
      this.initFallback2D();
      return;
    }
    try {
      const THREE = window.THREE;
      const W = Math.max(1, window.innerWidth);
      const H = Math.max(1, window.innerHeight);

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
      this.camera.position.set(0, 0.65, 9.0);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true
      });
      this.renderer.setSize(W, H, false);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      // Clean, crisp exposure — NO white bleaching!
      this.renderer.toneMapping = THREE.NoToneMapping;

      const bgHex = this.dark ? 0x131314 : 0xf4f7fb;
      this.scene.background = new THREE.Color(bgHex);
      this.scene.fog = new THREE.FogExp2(bgHex, 0.024);

      // Rich, balanced 3-point lighting with deep contrast
      this.ambient = new THREE.AmbientLight(0xffffff, this.dark ? 0.48 : 0.68);
      this.scene.add(this.ambient);

      this.keyLight = new THREE.DirectionalLight(0xfffaf0, this.dark ? 1.15 : 1.35);
      this.keyLight.position.set(6, 9, 7);
      this.keyLight.castShadow = true;
      this.scene.add(this.keyLight);

      this.rimLight = new THREE.DirectionalLight(0x14b8a6, 0.95);
      this.rimLight.position.set(-6, 3, -3);
      this.scene.add(this.rimLight);

      this.fillLight = new THREE.PointLight(0xec4899, 0.75, 22);
      this.fillLight.position.set(3, -1.5, 6);
      this.scene.add(this.fillLight);

      this.stageRoot = new THREE.Group();
      this.stageRoot.position.set(2.2, 0.0, 0);
      this.scene.add(this.stageRoot);

      // Rich, saturated, non-bleached PBR Materials
      const matPink      = new THREE.MeshStandardMaterial({ color: 0xe11d74, metalness: 0.38, roughness: 0.28 });
      const matSoftPink  = new THREE.MeshStandardMaterial({ color: 0xf472b6, metalness: 0.25, roughness: 0.34 });
      const matTeal      = new THREE.MeshStandardMaterial({ color: 0x0d9488, metalness: 0.32, roughness: 0.32 });
      const matBlue      = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.45, roughness: 0.24 });
      const matSky       = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.35, roughness: 0.28 });
      const matSlate     = new THREE.MeshStandardMaterial({ color: 0x262c38, metalness: 0.48, roughness: 0.42 });
      const matRock      = new THREE.MeshStandardMaterial({ color: 0x3b4252, metalness: 0.12, roughness: 0.85 });
      const matChrome    = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.18 });
      const matSnow      = new THREE.MeshStandardMaterial({ color: 0xeef4fa, metalness: 0.05, roughness: 0.52 });
      const matSkin      = new THREE.MeshStandardMaterial({ color: 0xe6b58a, metalness: 0.04, roughness: 0.58 });
      const matDark      = new THREE.MeshStandardMaterial({ color: 0x151820, metalness: 0.35, roughness: 0.55 });
      const matPine      = new THREE.MeshStandardMaterial({ color: 0x14532d, metalness: 0.05, roughness: 0.82 });
      const matGold      = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.65, roughness: 0.28 });
      const matGlass     = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, metalness: 0.2, roughness: 0.08, transparent: true, opacity: 0.52 });

      const uiBadgeMat   = new THREE.MeshStandardMaterial({ map: this.makeBrandDecal("ui_badge"), roughness: 0.25, metalness: 0.25 });
      const uiBannerMat  = new THREE.MeshStandardMaterial({ map: this.makeBrandDecal("banner"), roughness: 0.28, metalness: 0.22 });
      const uiPlateMat   = new THREE.MeshStandardMaterial({ map: this.makeBrandDecal("plate"), roughness: 0.35, metalness: 0.1 });

      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xfff8dc, transparent: true, opacity: 0.24,
        side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
      });

      // Sleek dual gyroscope rings
      const haloGeo = new THREE.TorusGeometry(2.68, 0.020, 16, 100);
      haloGeo.rotateX(Math.PI / 2 - 0.22);
      this.haloRing = new THREE.Mesh(haloGeo, matSky);
      this.stageRoot.add(this.haloRing);

      const haloGeo2 = new THREE.TorusGeometry(3.08, 0.013, 12, 100);
      haloGeo2.rotateX(Math.PI / 2 + 0.20);
      this.haloRing2 = new THREE.Mesh(haloGeo2, matPink);
      this.stageRoot.add(this.haloRing2);

      this.flipPivot = new THREE.Group();
      this.flipPivot.position.y = -0.10;
      this.stageRoot.add(this.flipPivot);

      // ==================================================================
      // MODEL 0: DETAILED SOLO TREKKER ON ALPINE RIDGE (UI BRANDED PACK)
      // ==================================================================
      const hiker = new THREE.Group();

      // Multi-tiered rocky mountain base + snow drifts
      const mainPeak = new THREE.Mesh(new THREE.ConeGeometry(1.72, 1.24, 9), matRock); mainPeak.position.y = -0.90;
      const sideCragL = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.84, 7), matSlate); sideCragL.position.set(-0.92, -1.06, -0.32);
      const sideCragR = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.72, 7), matRock); sideCragR.position.set(0.88, -1.12, 0.28);
      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.50, 9), matSnow); snowCap.position.set(0, -0.50, 0);
      hiker.add(mainPeak, sideCragL, sideCragR, snowCap);

      // Layered alpine conifer trees
      [[-0.98, -0.66, -0.24, 1.0], [-1.26, -0.82, 0.14, 0.72]].forEach(([tx, ty, tz, s]) => {
        const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.052 * s, 0.34 * s, 8), matDark); trk.position.set(tx, ty, tz);
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.28 * s, 0.44 * s, 8), matPine); c1.position.set(tx, ty + 0.22 * s, tz);
        const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.21 * s, 0.36 * s, 8), matTeal); c2.position.set(tx, ty + 0.42 * s, tz);
        const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.13 * s, 0.22 * s, 8), matSnow); c3.position.set(tx, ty + 0.56 * s, tz);
        hiker.add(trk, c1, c2, c3);
      });

      // Summit Stone Cairn + UI Expedition Flag
      [0.14, 0.10, 0.068].forEach((r, idx) => {
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), idx === 2 ? matPink : matChrome);
        st.position.set(0.95, -0.84 + idx * 0.13, 0.26);
        hiker.add(st);
      });
      const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.72, 8), matChrome); flagPole.position.set(0.95, -0.22, 0.26);
      const flagCloth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.016), uiBadgeMat); flagCloth.position.set(1.11, 0.04, 0.26);
      hiker.add(flagPole, flagCloth);

      // Articulated legs, knee guards, gaiters & lug-sole trekking boots
      const makeLeg = (x, z, rotX) => {
        const lg = new THREE.Group();
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.46, 14), matDark); thigh.position.y = 0.20;
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.098, 14, 14), matTeal);
        const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.44, 14), matSlate); shin.position.y = -0.22;
        const boot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 0.33), matPink); boot.position.set(0, -0.45, 0.07);
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.05, 0.36), matDark); sole.position.set(0, -0.52, 0.07);
        lg.add(thigh, knee, shin, boot, sole);
        lg.position.set(x, -0.02, z); lg.rotation.x = rotX;
        return lg;
      };
      hiker.add(makeLeg(-0.18, 0.10, -0.24), makeLeg(0.18, -0.08, 0.22));

      // Insulated alpine shell jacket + chest harness + shoulder straps + neck scarf
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.84, 18), matBlue); torso.position.set(0, 0.68, 0.02); torso.rotation.x = 0.10;
      const chestStrap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.07, 0.36), matPink); chestStrap.position.set(0, 0.78, 0.04);
      const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.06), matDark); strapL.position.set(-0.18, 0.78, 0.24);
      const strapR = strapL.clone(); strapR.position.x = 0.18;
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.065, 12, 22), matSoftPink); scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.10, 0.06);
      hiker.add(torso, chestStrap, strapL, strapR, scarf);

      // Head + Beanie + Glacier Goggles + Headlamp
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.225, 22, 22), matSkin); head.position.set(0, 1.33, 0.08);
      const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.245, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), matPink); beanie.position.set(0, 1.36, 0.07);
      const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.12), matSky); goggles.position.set(0, 1.35, 0.26);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.08), matChrome); lamp.position.set(0, 1.46, 0.24);
      hiker.add(head, beanie, goggles, lamp);

      // High-Detail 65L Expedition Backpack with "UI / UNWRITTEN ITINERARY" Branded Back Panel!
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.88, 0.38), matSlate); pack.position.set(0, 0.78, -0.34); pack.rotation.x = 0.10;
      const packTop = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.16, 0.42), matPink); packTop.position.set(0, 1.19, -0.31);
      const packUiPatch = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), uiBadgeMat);
      packUiPatch.position.set(0, 0.80, -0.545); packUiPatch.rotation.y = Math.PI; packUiPatch.rotation.x = -0.10;
      const matRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.68, 18), matTeal); matRoll.rotation.z = Math.PI / 2; matRoll.position.set(0, 1.33, -0.30);
      const ropeCoil = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.032, 10, 20), matGold); ropeCoil.position.set(0.33, 0.82, -0.34); ropeCoil.rotation.y = Math.PI / 2;
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 14), matChrome); bottle.position.set(-0.34, 0.56, -0.34);
      const axeShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 10), matChrome); axeShaft.position.set(0.24, 0.86, -0.58); axeShaft.rotation.z = -0.32;
      const axePick = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.03), matDark); axePick.position.set(0.36, 1.24, -0.58); axePick.rotation.z = -0.18;
      hiker.add(pack, packTop, packUiPatch, matRoll, ropeCoil, bottle, axeShaft, axePick);

      // Arms + Carbon Trekking Pole with Snow Basket
      const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.070, 0.64, 14), matBlue); armR.position.set(0.36, 0.68, 0.18); armR.rotation.set(-0.55, 0, -0.18);
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.070, 0.58, 14), matBlue); armL.position.set(-0.35, 0.64, -0.06); armL.rotation.set(0.28, 0, 0.18);
      const poleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 1.72, 10), matChrome); poleShaft.position.set(0.46, 0.14, 0.42); poleShaft.rotation.x = 0.08;
      const poleGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.030, 0.18, 10), matPink); poleGrip.position.set(0.46, 0.92, 0.36); poleGrip.rotation.x = 0.08;
      const poleBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.025, 14), matSky); poleBasket.position.set(0.46, -0.56, 0.48);
      hiker.add(armR, armL, poleShaft, poleGrip, poleBasket);

      // Night Headlamp Beam (Dark Mode Only)
      const hikerBeam = new THREE.Group();
      const hCone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.3, 24, 1, true), beamMat); hCone.rotation.x = -Math.PI / 2; hCone.position.set(0, 1.46, 1.42);
      const hGlow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), bulbMat); hGlow.position.set(0, 1.46, 0.29);
      const hPt = new THREE.PointLight(0xfff4c2, 2.2, 6.5); hPt.position.set(0, 1.46, 0.55);
      hikerBeam.add(hCone, hGlow, hPt); hikerBeam.visible = this.dark;
      this.nightBeams.push(hikerBeam); hiker.add(hikerBeam);

      this.flipPivot.add(hiker);
      this.models.push(hiker);

      // ==================================================================
      // MODEL 1: DETAILED ADVENTURE MOTORBIKE + COUPLE (UI BRANDED)
      // ==================================================================
      const bike = new THREE.Group();
      const bRoad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.10, 1.4), matSlate); bRoad.position.y = -1.20;
      const bStripe = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.115, 0.08), matSky); bStripe.position.y = -1.195;
      bike.add(bRoad, bStripe);

      const makeBikeWheel = (x) => {
        const wg = new THREE.Group();
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.125, 18, 36), matDark);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.036, 14, 28), matSky);
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 20), matChrome); disc.rotation.x = Math.PI / 2;
        for (let s = 0; s < 6; s++) {
          const sp = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.030, 0.036), matSoftPink);
          sp.rotation.z = (s / 6) * Math.PI; wg.add(sp);
        }
        wg.add(tire, rim, disc); wg.position.set(x, -0.68, 0);
        this.wheels.push(wg); return wg;
      };
      bike.add(makeBikeWheel(1.08), makeBikeWheel(-1.08));

      // Engine, cooling fins, crash bars, twin exhausts, sculpted tank, windscreen & UI branded panniers
      const engine = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.48, 0.44), matSlate); engine.position.set(0.08, -0.52, 0);
      [-0.44, -0.54, -0.64].forEach((fy) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.028, 0.50), matChrome); fin.position.set(0.08, fy, 0); bike.add(fin);
      });
      const exhL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.18, 14), matChrome); exhL.rotation.z = Math.PI / 2 - 0.14; exhL.position.set(-0.62, -0.58, 0.28);
      const exhR = exhL.clone(); exhR.position.z = -0.28;
      const tank = new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 16), matPink); tank.scale.set(1.42, 0.78, 0.88); tank.position.set(0.32, -0.02, 0);
      // UI Branded Tank Decals (Left & Right)
      const tankDecL = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.13), uiBannerMat); tankDecL.position.set(0.32, -0.01, 0.34);
      const tankDecR = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.13), uiBannerMat); tankDecR.position.set(0.32, -0.01, -0.34); tankDecR.rotation.y = Math.PI;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 0.38), matDark); seat.position.set(-0.52, -0.14, 0);
      const forkL = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.08, 12), matChrome); forkL.position.set(0.88, -0.18, 0.16); forkL.rotation.z = 0.35;
      const forkR = forkL.clone(); forkR.position.z = -0.16;
      const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.46), matGlass); windscreen.position.set(0.95, 0.38, 0); windscreen.rotation.z = 0.42;
      const headlamp = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.16, 18), matSky); headlamp.rotation.z = Math.PI / 2; headlamp.position.set(1.08, 0.14, 0);
      const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.86, 10), matChrome); handlebar.rotation.x = Math.PI / 2; handlebar.position.set(0.66, 0.26, 0);
      // Side Touring Panniers + UI Logo Badges
      const panL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.40, 0.24), matBlue); panL.position.set(-0.88, -0.34, 0.34);
      const panR = panL.clone(); panR.position.z = -0.34;
      const panUiL = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), uiBadgeMat); panUiL.position.set(-0.88, -0.34, 0.465);
      const panUiR = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), uiBadgeMat); panUiR.position.set(-0.88, -0.34, -0.465); panUiR.rotation.y = Math.PI;
      const topBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.44), matSlate); topBox.position.set(-1.26, 0.08, 0);
      const topLid = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.46), matTeal); topLid.position.set(-1.26, 0.27, 0);
      bike.add(engine, exhL, exhR, tank, tankDecL, tankDecR, seat, forkL, forkR, windscreen, headlamp, handlebar, panL, panR, panUiL, panUiR, topBox, topLid);

      // Rider 1 + Rider 2
      const r1T = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.64, 16), matTeal); r1T.position.set(-0.12, 0.36, 0); r1T.rotation.z = -0.28;
      const r1H = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 20), matSnow); r1H.position.set(0.04, 0.85, 0);
      const r1V = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 0.28), matPink); r1V.position.set(0.18, 0.87, 0);
      const r1ArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.56, 10), matTeal); r1ArmL.position.set(0.28, 0.42, 0.24); r1ArmL.rotation.z = 1.15;
      const r1ArmR = r1ArmL.clone(); r1ArmR.position.z = -0.24;
      const r2T = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.60, 16), matPink); r2T.position.set(-0.68, 0.40, 0); r2T.rotation.z = -0.18;
      const r2H = new THREE.Mesh(new THREE.SphereGeometry(0.195, 20, 20), matSoftPink); r2H.position.set(-0.56, 0.86, 0);
      const r2V = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.26), matSky); r2V.position.set(-0.42, 0.88, 0);
      const r2Pack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 0.30), matSlate); r2Pack.position.set(-0.92, 0.44, 0);
      bike.add(r1T, r1H, r1V, r1ArmL, r1ArmR, r2T, r2H, r2V, r2Pack);

      const bikeBeam = new THREE.Group();
      const bCone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.7, 24, 1, true), beamMat); bCone.rotation.z = Math.PI / 2; bCone.position.set(2.45, 0.08, 0);
      const bGlow = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), bulbMat); bGlow.position.set(1.16, 0.14, 0);
      const bPt = new THREE.PointLight(0xfff4c2, 2.5, 7.5); bPt.position.set(1.55, 0.14, 0);
      bikeBeam.add(bCone, bGlow, bPt); bikeBeam.visible = this.dark;
      this.nightBeams.push(bikeBeam); bike.add(bikeBeam);

      bike.visible = false;
      this.flipPivot.add(bike);
      this.models.push(bike);

      // ==================================================================
      // MODEL 2: DETAILED EXPEDITION 4x4 SUV ("UI" BRANDED VEHICLE)
      // ==================================================================
      const car = new THREE.Group();
      const cRoad = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.10, 1.95), matSlate); cRoad.position.y = -1.18;
      car.add(cRoad);

      const cBody = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.62, 1.38), matBlue); cBody.position.set(0, -0.44, 0);
      const hoodAccent = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 1.12), matSky); hoodAccent.position.set(0.95, -0.10, 0);
      const cBumpF = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 1.44), matSlate); cBumpF.position.set(1.50, -0.62, 0);
      const cBumpR = cBumpF.clone(); cBumpR.position.x = -1.50;
      const cGrille = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.86), matChrome); cGrille.position.set(1.50, -0.36, 0);
      // Brand Name "UI" Front Grille Emblem + "UI·01" License Plate + Side Door Banners + Rear Spare Cover!
      const grilleUi = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), uiBadgeMat); grilleUi.position.set(1.535, -0.36, 0); grilleUi.rotation.y = Math.PI / 2;
      const plateF = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.14), uiPlateMat); plateF.position.set(1.615, -0.61, 0); plateF.rotation.y = Math.PI / 2;
      const doorDecL = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.28), uiBannerMat); doorDecL.position.set(-0.04, -0.42, 0.695);
      const doorDecR = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.28), uiBannerMat); doorDecR.position.set(-0.04, -0.42, -0.695); doorDecR.rotation.y = Math.PI;
      const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.18, 22), matDark); spareTire.rotation.z = Math.PI / 2; spareTire.position.set(-1.54, -0.34, 0);
      const spareUi = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), uiBadgeMat); spareUi.position.set(-1.635, -0.34, 0); spareUi.rotation.y = -Math.PI / 2;

      const mirrorL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.20), matPink); mirrorL.position.set(0.68, 0.02, 0.76);
      const mirrorR = mirrorL.clone(); mirrorR.position.z = -0.76;
      const stepL = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.18), matChrome); stepL.position.set(0, -0.74, 0.74);
      const stepR = stepL.clone(); stepR.position.z = -0.74;
      car.add(cBody, hoodAccent, cBumpF, cBumpR, cGrille, grilleUi, plateF, doorDecL, doorDecR, spareTire, spareUi, mirrorL, mirrorR, stepL, stepR);

      // Panoramic Glass Cabin + Roof + Roof Rails + LED Lightbar
      const cCabin = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.64, 1.24), matGlass); cCabin.position.set(-0.14, 0.18, 0);
      const cRoof = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.10, 1.30), matSlate); cRoof.position.set(-0.14, 0.52, 0);
      const lightbar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.07, 1.06), matSky); lightbar.position.set(0.78, 0.58, 0);
      [-0.56, 0.56].forEach((z) => {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.65, 8), matChrome);
        rail.rotation.z = Math.PI / 2; rail.position.set(-0.14, 0.62, z); car.add(rail);
      });
      car.add(cCabin, cRoof, lightbar);

      // 4 Passengers inside the SUV
      [
        [0.28, 0.12, 0.32, matPink], [0.28, 0.12, -0.32, matSnow],
        [-0.52, 0.12, 0.32, matTeal], [-0.52, 0.12, -0.32, matSoftPink]
      ].forEach(([px, py, pz, m]) => {
        const pH = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 16), m); pH.position.set(px, py + 0.16, pz);
        const pB = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.16, 0.28, 12), matSlate); pB.position.set(px, py - 0.06, pz);
        car.add(pH, pB);
      });

      // Roof Luggage & Trek Board
      const bag1 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.28, 0.58), matPink); bag1.position.set(-0.46, 0.72, 0.20);
      const bag2 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.24, 0.46), matTeal); bag2.position.set(0.28, 0.70, -0.18);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.34), matSky); board.position.set(-0.08, 0.64, -0.36);
      car.add(bag1, bag2, board);

      // Headlights, Taillights & 4 Alloy Wheels + Wheel Arches
      [-0.46, 0.46].forEach((z) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.28), matSky); hl.position.set(1.49, -0.34, z); car.add(hl);
      });
      const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 1.24), matPink); tailBar.position.set(-1.49, -0.34, 0); car.add(tailBar);

      [[0.96, -0.80, 0.72], [0.96, -0.80, -0.72], [-0.96, -0.80, 0.72], [-0.96, -0.80, -0.72]].forEach(([wx, wy, wz]) => {
        const cw = new THREE.Group();
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 22), matDark); t.rotation.x = Math.PI / 2;
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.24, 18), matChrome); r.rotation.x = Math.PI / 2;
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 12), matPink); hub.rotation.x = Math.PI / 2;
        cw.add(t, r, hub); cw.position.set(wx, wy, wz);
        car.add(cw); this.carWheels.push(cw);
      });

      const carBeam = new THREE.Group();
      [-0.46, 0.46].forEach((z) => {
        const cCone = new THREE.Mesh(new THREE.ConeGeometry(0.58, 2.8, 24, 1, true), beamMat); cCone.rotation.z = Math.PI / 2; cCone.position.set(2.90, -0.34, z);
        const cGlow = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.16, 0.30), bulbMat); cGlow.position.set(1.52, -0.34, z);
        carBeam.add(cCone, cGlow);
      });
      const cPt = new THREE.PointLight(0xfff4c2, 2.8, 8.5); cPt.position.set(2.0, -0.25, 0);
      carBeam.add(cPt); carBeam.visible = this.dark;
      this.nightBeams.push(carBeam); car.add(carBeam);

      car.visible = false;
      this.flipPivot.add(car);
      this.models.push(car);

      // Subtle Wireframe Perspective Floor + Floating Particles
      const floorGeo = new THREE.PlaneGeometry(34, 24, 42, 30);
      floorGeo.rotateX(-Math.PI / 2);
      this.floorMat = new THREE.MeshBasicMaterial({
        color: this.dark ? 0x14b8a6 : 0x94a3b8, wireframe: true, transparent: true, opacity: this.dark ? 0.14 : 0.16
      });
      this.floorMesh = new THREE.Mesh(floorGeo, this.floorMat);
      this.floorMesh.position.set(0, -3.2, -3.0);
      this.scene.add(this.floorMesh);

      const pCount = 200;
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 20;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
      this.partMat = new THREE.PointsMaterial({ color: this.dark ? 0x38bdf8 : 0x14b8a6, size: 0.05, transparent: true, opacity: 0.5 });
      this.particles = new THREE.Points(pGeo, this.partMat);
      this.scene.add(this.particles);

      window.addEventListener("resize", () => this.resize());
      window.addEventListener("pointermove", (e) => {
        this.pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        this.pointer.ty = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
        if (this.isDragging) {
          this.dragRotY += (e.clientX - this.dragX) * 0.008;
          this.dragX = e.clientX;
        }
      }, { passive: true });
      window.addEventListener("pointerdown", (e) => {
        if (!this.active) return;
        if (e.target.closest("button, a, input, select, textarea, .frosted-3d, .side-dock, .topbar")) return;
        this.isDragging = true;
        this.dragX = e.clientX;
      }, { passive: true });
      window.addEventListener("pointerup", () => { this.isDragging = false; }, { passive: true });

      this.resize();
      this.start();
    } catch (err) {
      console.warn("Hero3DScene WebGL fallback:", err);
      this.initFallback2D();
    }
  }

  setStage(idx) {
    const clamped = Math.max(0, Math.min(2, Number(idx) || 0));
    if (clamped === this.targetStage) return;
    this.flipFrom = this.currentStage;
    this.targetStage = clamped;
    this.flipProgress = 0;
  }

  initFallback2D() {
    this.fallback = true;
    this.ctx = this.canvas.getContext("2d");
    this.resize();
    this.start();
  }

  resize() {
    const W = Math.max(1, window.innerWidth);
    const H = Math.max(1, window.innerHeight);
    if (this.renderer && this.camera) {
      this.camera.aspect = W / H;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(W, H, false);
      if (this.stageRoot) {
        this.stageRoot.position.x = W < 920 ? 0 : 2.25;
        this.stageRoot.scale.setScalar(W < 920 ? 0.72 : 1.0);
      }
    } else if (this.ctx) {
      this.canvas.width = W;
      this.canvas.height = H;
    }
  }

  setTheme(dark) {
    this.dark = Boolean(dark);
    if (!this.scene) return;
    const bgHex = this.dark ? 0x131314 : 0xf4f7fb;
    this.scene.background.setHex(bgHex);
    this.scene.fog.color.setHex(bgHex);
    if (this.ambient) this.ambient.intensity = this.dark ? 0.48 : 0.68;
    if (this.keyLight) this.keyLight.intensity = this.dark ? 1.15 : 1.35;
    if (this.floorMat) this.floorMat.color.setHex(this.dark ? 0x14b8a6 : 0x94a3b8);
    if (this.partMat) this.partMat.color.setHex(this.dark ? 0x38bdf8 : 0x14b8a6);
    if (this.nightBeams) this.nightBeams.forEach((b) => { b.visible = this.dark; });
  }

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

    if (this.fallback && this.ctx) {
      this.ctx.fillStyle = this.dark ? "#131314" : "#f4f7fb";
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      return;
    }

    const t = this.time;
    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.07;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.07;
    if (!this.isDragging) this.dragRotY *= 0.96;

    let flipSpinY = 0;
    let flipScale = 1;
    if (this.flipProgress < 1) {
      this.flipProgress = Math.min(1, this.flipProgress + dt * 2.4);
      const ease = this.flipProgress < 0.5
        ? 4 * Math.pow(this.flipProgress, 3)
        : 1 - Math.pow(-2 * this.flipProgress + 2, 3) / 2;
      flipSpinY = ease * Math.PI * 2;
      flipScale = 1 - Math.sin(ease * Math.PI) * 0.24;
      if (this.flipProgress >= 0.5 && this.currentStage !== this.targetStage) {
        this.currentStage = this.targetStage;
      }
    }

    this.models.forEach((m, i) => { m.visible = (i === this.currentStage); });

    if (this.flipPivot) {
      this.flipPivot.rotation.y = Math.sin(t * 0.55) * 0.38 + this.pointer.x * 0.65 + this.dragRotY + flipSpinY;
      this.flipPivot.rotation.x = -this.pointer.y * 0.20 + Math.sin(t * 0.8) * 0.04;
      this.flipPivot.position.y = -0.10 + Math.sin(t * 1.3) * 0.06;
      this.flipPivot.scale.setScalar(flipScale);
    }

    this.wheels.forEach((w) => { w.rotation.z = -t * 3.8; });
    this.carWheels.forEach((w) => { w.rotation.z = -t * 3.2; });
    if (this.haloRing) this.haloRing.rotation.z = t * 0.3;
    if (this.haloRing2) this.haloRing2.rotation.z = -t * 0.2;
    if (this.particles) this.particles.rotation.y = t * 0.035;

    this.camera.position.x = this.pointer.x * 0.45;
    this.camera.position.y = 0.65 + this.pointer.y * 0.28;
    this.camera.lookAt(0.55, -0.05, 0);

    this.renderer.render(this.scene, this.camera);
  }
}
