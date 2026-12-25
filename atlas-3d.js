// Unwritten Itinerary — atlas-3d.js (v3)
// Rock-steady, near-top-down 3D extruded India + Nepal Atlas (Zero-gap shared vertices)
// Features:
//   - Dedicated canvas host (never wipes HUD buttons!)
//   - Ultra-steady view (rotX: -0.06, rotY: 0.0), zero auto-tilt on hover, ultra-mild drag clamp
//   - Crisp 3D Z-axis hover extrusion + floating State/Capital tooltip + clickable Sikkim/Goa pins
//   - Bulletproof Throw of Fate (Spin) & Reset View in both WebGL and SVG fallback modes

import { ATLAS_FEATURES, UT_PINS, REGIONAL_TOP4, OCEAN_LABELS } from "./india-nepal-data.js";

export class Atlas3D {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onSelect = callbacks.onSelect || (() => {});
    this.onHover = callbacks.onHover || (() => {});
    this.onTick = callbacks.onTick || (() => {});
    this.onLockIn = callbacks.onLockIn || (() => {});

    this.filterMode = "all";   // Opens on All (+ Nepal)
    this.regionZones = [];     // Multi-toggle zones: N / S / E / W (empty by default!)
    this.selectedId = "TN";
    this.hoveredId = null;
    this.dark = false;
    this.spinning = false;
    this.zoomTimer = null;

    // Equirectangular cos-lat corrected projection for India (~22.3°N)
    this.lonCenter = 82.8;
    this.latCenter = 22.3;
    this.lonScale = Math.cos((22.3 * Math.PI) / 180) * 1.04;
    this.worldScale = 0.34;

    this.meshes = new Map();
    this.pinGroup = null;
    this.canvasHost = null;
    this.labelLayer = null;
    this.tooltipEl = null;
    this.oceanEls = [];
    this.utEls = [];

    // Rock-steady near-top-down camera (super easy to click Sikkim, Goa, Tripura!)
    this.defaultCam = { x: 0, y: 0.0, z: 21.5, lookX: 0.15, lookY: -0.15, rotX: -0.03, rotY: 0.0 };
    this.camTarget = { ...this.defaultCam };
    this.camCur = { ...this.defaultCam };
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0, rotX: 0, rotY: 0, moved: false };
    this.mouseNDC = { x: -99, y: -99 };
    this.useFallback = false;

    this.init();
  }

  project(lon, lat) {
    return [
      (lon - this.lonCenter) * this.lonScale * this.worldScale,
      (lat - this.latCenter) * this.worldScale
    ];
  }

  init() {
    this.container.style.position = "relative";
    this.container.style.overflow = "hidden";

    // Use or create dedicated canvas host so sibling HUD controls are NEVER touched!
    this.canvasHost = this.container.querySelector("#atlas-canvas-host");
    if (!this.canvasHost) {
      this.canvasHost = document.createElement("div");
      this.canvasHost.id = "atlas-canvas-host";
      this.canvasHost.style.cssText = "position:absolute;inset:0;";
      this.container.prepend(this.canvasHost);
    }
    this.canvasHost.innerHTML = "";

    this.labelLayer = document.createElement("div");
    this.labelLayer.className = "atlas-label-layer";
    this.canvasHost.appendChild(this.labelLayer);

    this.tooltipEl = document.createElement("div");
    this.tooltipEl.className = "atlas-tooltip";
    this.tooltipEl.style.display = "none";
    this.canvasHost.appendChild(this.tooltipEl);

    if (typeof window.THREE === "undefined") {
      this.initSvgFallback();
      return;
    }

    try {
      this.initThree();
    } catch (err) {
      console.warn("Atlas3D: WebGL unavailable, falling back to crisp SVG.", err);
      this.initSvgFallback();
    }
  }

  initThree() {
    const THREE = window.THREE;
    const W = Math.max(320, this.container.clientWidth || 720);
    const H = Math.max(320, this.container.clientHeight || 520);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 120);
    this.camera.position.set(0.15, -0.15, 21.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.setSize(W, H);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = "atlas-canvas";
    this.canvasHost.insertBefore(this.renderer.domElement, this.labelLayer);

    // Balanced studio lighting for crisp extrusion & border clarity
    this.ambient = new THREE.AmbientLight(0xffffff, 0.74);
    this.scene.add(this.ambient);

    this.keyLight = new THREE.DirectionalLight(0xfff6ed, 0.78);
    this.keyLight.position.set(-6, 10, 16);
    this.keyLight.castShadow = true;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x9bd2ff, 0.40);
    this.rimLight.position.set(8, -6, 10);
    this.scene.add(this.rimLight);

    this.mapRoot = new THREE.Group();
    this.scene.add(this.mapRoot);

    // Ocean base plane + subtle graticule grid
    const oceanGeo = new THREE.PlaneGeometry(42, 34);
    this.oceanMat = new THREE.MeshStandardMaterial({
      color: this.dark ? 0x131314 : 0xbdd3e6,
      roughness: 0.74,
      metalness: 0.08
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, this.oceanMat);
    oceanMesh.position.z = -0.18;
    oceanMesh.receiveShadow = true;
    this.mapRoot.add(oceanMesh);

    this.gridGroup = new THREE.Group();
    const gridLineMat = new THREE.LineBasicMaterial({
      color: this.dark ? 0x2e2d2b : 0x97b4cc,
      transparent: true,
      opacity: 0.42
    });
    for (let lon = 66; lon <= 98; lon += 4) {
      const [x1, y1] = this.project(lon, 4);
      const [x2, y2] = this.project(lon, 39);
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x1, y1, -0.16),
        new THREE.Vector3(x2, y2, -0.16)
      ]);
      this.gridGroup.add(new THREE.Line(geo, gridLineMat));
    }
    for (let lat = 6; lat <= 38; lat += 4) {
      const [x1, y1] = this.project(66, lat);
      const [x2, y2] = this.project(98, lat);
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x1, y1, -0.16),
        new THREE.Vector3(x2, y2, -0.16)
      ]);
      this.gridGroup.add(new THREE.Line(geo, gridLineMat));
    }
    this.gridLineMat = gridLineMat;
    this.mapRoot.add(this.gridGroup);

    this.raycaster = new THREE.Raycaster();
    this.hitTargets = [];
    this.edgeMats = [];

    ATLAS_FEATURES.forEach((feat) => {
      const group = new THREE.Group();
      const extrudeMeshes = [];
      const edgeLines = [];
      const mat = new THREE.MeshStandardMaterial({
        color: this.getFillColor(feat.id, false, false),
        roughness: 0.48,
        metalness: 0.05
      });
      const borderMat = new THREE.LineBasicMaterial({
        color: this.dark ? 0x524f4c : 0x4b6076,
        linewidth: 1
      });
      this.edgeMats.push(borderMat);

      const isSmall = ["SK", "GA", "TR", "NL", "MN", "MZ", "ML"].includes(feat.id);

      feat.polygons.forEach((ring) => {
        if (!ring || ring.length < 3) return;
        const shape = new THREE.Shape();
        ring.forEach(([lon, lat], i) => {
          const [x, y] = this.project(lon, lat);
          if (i === 0) shape.moveTo(x, y);
          else shape.lineTo(x, y);
        });
        shape.closePath();

        const depth = feat.isNepal ? 0.24 : feat.isIsland ? 0.17 : isSmall ? 0.23 : 0.20;
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: true,
          bevelThickness: 0.018,
          bevelSize: 0.011,
          bevelSegments: 1
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData.featureId = feat.id;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        extrudeMeshes.push(mesh);
        this.hitTargets.push(mesh);

        const topEdgePts = ring.map(([lon, lat]) => {
          const [x, y] = this.project(lon, lat);
          return new THREE.Vector3(x, y, depth + 0.021);
        });
        topEdgePts.push(topEdgePts[0].clone());
        const lineGeo = new THREE.BufferGeometry().setFromPoints(topEdgePts);
        const line = new THREE.Line(lineGeo, borderMat);
        group.add(line);
        edgeLines.push(line);
      });

      this.mapRoot.add(group);
      this.meshes.set(feat.id, { group, mat, extrudeMeshes, edgeLines, feature: feat, curZ: 0, targetZ: 0 });
    });

    // Generous invisible proximity hit-zone for Lakshadweep so hovering/clicking nearby is effortless!
    const ldFeat = ATLAS_FEATURES.find((f) => f.id === "LD");
    if (ldFeat) {
      const [ldx, ldy] = this.project(ldFeat.center[0], ldFeat.center[1]);
      const ldProxyGeo = new THREE.CircleGeometry(1.15, 24);
      const ldProxyMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
      const ldProxy = new THREE.Mesh(ldProxyGeo, ldProxyMat);
      ldProxy.position.set(ldx, ldy, 0.24);
      ldProxy.userData.featureId = "LD";
      this.mapRoot.add(ldProxy);
      this.hitTargets.push(ldProxy);
    }

    // Generous invisible proximity hit-zones for Andaman & Nicobar so hovering/clicking nearby is effortless!
    const anFeat = ATLAS_FEATURES.find((f) => f.id === "AN");
    if (anFeat) {
      [
        { lon: 92.75, lat: 12.15, r: 1.05 }, // North, Middle & South Andaman
        { lon: 92.75, lat: 9.70,  r: 0.95 }, // Little Andaman & Car Nicobar
        { lon: 93.60, lat: 7.40,  r: 0.95 }  // Great Nicobar
      ].forEach((zone) => {
        const [anx, any] = this.project(zone.lon, zone.lat);
        const anProxyGeo = new THREE.CircleGeometry(zone.r, 24);
        const anProxyMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
        const anProxy = new THREE.Mesh(anProxyGeo, anProxyMat);
        anProxy.position.set(anx, any, 0.24);
        anProxy.userData.featureId = "AN";
        this.mapRoot.add(anProxy);
        this.hitTargets.push(anProxy);
      });
    }

    // Pulsing 3D Beacon Pin for selected destination
    this.pinGroup = new THREE.Group();
    const poleGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.72, 12);
    poleGeo.rotateX(Math.PI / 2);
    poleGeo.translate(0, 0, 0.36);
    const pole = new THREE.Mesh(poleGeo, new THREE.MeshBasicMaterial({ color: 0xff2e93 }));
    const headGeo = new THREE.SphereGeometry(0.11, 18, 18);
    headGeo.translate(0, 0, 0.76);
    const head = new THREE.Mesh(headGeo, new THREE.MeshBasicMaterial({ color: 0xff2e93 }));
    const ringGeo = new THREE.RingGeometry(0.16, 0.24, 32);
    this.pinRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
      color: 0xff2e93, side: THREE.DoubleSide, transparent: true, opacity: 0.78
    }));
    this.pinRing.position.z = 0.04;
    this.pinGroup.add(pole, head, this.pinRing);
    this.mapRoot.add(this.pinGroup);

    // Wide-spaced Ocean labels + Nepal label + clickable small-state/UT pins
    this.oceanEls = OCEAN_LABELS.map((lbl) => {
      const el = document.createElement("div");
      el.className = "atlas-sea-label";
      el.textContent = lbl.text;
      this.labelLayer.appendChild(el);
      return { el, lon: lbl.lon, lat: lbl.lat, isSea: true };
    });
    const nepalLbl = document.createElement("div");
    nepalLbl.className = "atlas-country-label";
    nepalLbl.textContent = "NEPAL";
    this.labelLayer.appendChild(nepalLbl);
    this.oceanEls.push({ el: nepalLbl, lon: 84.2, lat: 28.55, isSea: false });

    const quickPins = [...UT_PINS];
    this.utEls = quickPins.map((ut) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "atlas-ut-pin" + (ut.isState ? " is-state-pin" : "");
      el.title = ut.name;
      el.innerHTML = `<span></span><small>${ut.id}</small>`;
      el.addEventListener("mouseenter", () => {
        if (ut.isState) {
          this.hoveredId = ut.id;
          this.updateColorsAndHeights();
          const feat = ATLAS_FEATURES.find((f) => f.id === ut.id);
          if (feat) this.onHover(feat);
        }
      });
      el.addEventListener("mouseleave", () => {
        if (ut.isState && this.hoveredId === ut.id) {
          this.hoveredId = null;
          this.updateColorsAndHeights();
        }
      });
      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
      });
      el.addEventListener("pointerup", (e) => {
        e.stopPropagation();
      });
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (ut.isState) this.selectById(ut.id, true);
        else this.selectUT(ut);
      });
      this.labelLayer.appendChild(el);
      return { el, ut };
    });

    // Pointer events — ZERO auto-tilt on hover! Ultra-mild clamped drag only.
    const dom = this.renderer.domElement;
    dom.addEventListener("pointermove", (e) => this.handlePointerMove(e));
    dom.addEventListener("pointerdown", (e) => {
      this.isDragging = true;
      this.dragStart = { x: e.clientX, y: e.clientY, lookX: this.camTarget.lookX, lookY: this.camTarget.lookY, moved: false };
    });
    window.addEventListener("pointerup", (e) => {
      if (this.isDragging && !this.dragStart.moved) {
        this.handleClick(e);
      }
      this.isDragging = false;
    });
    dom.addEventListener("pointerleave", () => {
      this.hoveredId = null;
      this.tooltipEl.style.display = "none";
      this.updateColorsAndHeights();
    });
    dom.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.camTarget.z = Math.max(6.2, Math.min(28.0, this.camTarget.z + e.deltaY * 0.01));
    }, { passive: false });

    this.ro = new ResizeObserver(() => this.handleResize());
    this.ro.observe(this.container);

    this.updateColorsAndHeights();
    this.positionBeacon(this.selectedId);
    this.animate();
  }

  initSvgFallback() {
    this.useFallback = true;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "66 5 33 34");
    svg.className = "atlas-svg-fallback";
    this.svgPaths = new Map();

    ATLAS_FEATURES.forEach((feat) => {
      const g = document.createElementNS(svgNS, "g");
      feat.polygons.forEach((ring) => {
        const p = document.createElementNS(svgNS, "path");
        const d = ring.map(([lon, lat], i) => `${i === 0 ? "M" : "L"}${lon.toFixed(2)},${(42 - lat).toFixed(2)}`).join(" ") + " Z";
        p.setAttribute("d", d);
        p.setAttribute("stroke-width", "0.08");
        p.style.cursor = "pointer";
        p.addEventListener("mouseenter", () => {
          this.hoveredId = feat.id;
          this.updateSvgColors();
          this.onHover(feat);
        });
        p.addEventListener("click", () => this.selectById(feat.id, true));
        g.appendChild(p);
      });
      svg.appendChild(g);
      this.svgPaths.set(feat.id, { g, feat });
    });

    this.canvasHost.insertBefore(svg, this.labelLayer);
    this.updateSvgColors();
  }

  updateSvgColors() {
    if (!this.svgPaths) return;
    this.svgPaths.forEach(({ g, feat }) => {
      const active = this.isInFilter(feat.id);
      const isSel = feat.id === this.selectedId;
      const isHov = feat.id === this.hoveredId;
      const hex = "#" + this.getFillColor(feat.id, isSel, isHov).toString(16).padStart(6, "0");
      g.querySelectorAll("path").forEach((p) => {
        p.setAttribute("fill", hex);
        p.setAttribute("stroke", this.dark ? "#524f4c" : "#4b6076");
        p.setAttribute("opacity", active ? "1" : "0.45");
      });
    });
  }

  handleResize() {
    if (!this.renderer || !this.camera) return;
    const W = Math.max(320, this.container.clientWidth || 720);
    const H = Math.max(320, this.container.clientHeight || 520);
    this.camera.aspect = W / H;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(W, H);
  }

  isInFilter(id) {
    if (this.filterMode === "all") return true;
    if (this.filterMode === "national") return id !== "NP";
    if (this.filterMode === "regional") {
      if (!this.regionZones.length) return false;
      return this.regionZones.some((z) => (REGIONAL_TOP4[z] || []).includes(id));
    }
    return true;
  }

  getFillColor(id, isSel, isHov) {
    if (isSel) return 0xec4899;                                   // Crisp Rose-Pink selected state (both Light & Dark)
    if (isHov) return this.dark ? 0x2dd4bf : 0x0f766e;            // Deep Rich Teal hover (100% unmistakable in Light Mode!)
    const inFilter = this.isInFilter(id);
    if (id === "NP") {
      if (!inFilter) return this.dark ? 0x1e1f21 : 0xd8e0e8;
      if (this.filterMode === "regional") return this.dark ? 0x115e59 : 0x2dd4bf;
      return this.dark ? 0x0f766e : 0x99f6e4;
    }
    if (this.filterMode === "regional") {
      return inFilter
        ? (this.dark ? 0x115e59 : 0x14b8a6)                       // Rich Saturated Teal selected region in Light Mode!
        : (this.dark ? 0x1d1e20 : 0xe2e8f0);                      // Soft grey outside region
    }
    return this.dark ? 0x242629 : 0xf4f1ea;
  }

  setTheme(dark) {
    this.dark = Boolean(dark);
    if (this.oceanMat) this.oceanMat.color.setHex(this.dark ? 0x131314 : 0xbdd3e6);
    if (this.gridLineMat) this.gridLineMat.color.setHex(this.dark ? 0x2e2d2b : 0x97b4cc);
    if (this.edgeMats) this.edgeMats.forEach((m) => m.color.setHex(this.dark ? 0x524f4c : 0x4b6076));
    this.updateColorsAndHeights();
    this.updateSvgColors();
  }

  setFilter(mode, zones = null) {
    this.filterMode = mode;
    if (Array.isArray(zones)) this.regionZones = zones;
    if (mode === "regional") {
      this.selectedId = null;
      if (this.pinGroup) this.pinGroup.visible = false;
      if (this.regionZones.length === 1) {
        this.focusRegionZone(this.regionZones[0]);
      } else {
        this.resetView();
      }
    } else if (mode === "national") {
      if (this.selectedId === "NP") this.selectedId = null;
      if (this.pinGroup) this.pinGroup.visible = Boolean(this.selectedId);
      this.resetView();
    } else {
      if (this.pinGroup) this.pinGroup.visible = Boolean(this.selectedId);
      this.resetView();
    }
    this.updateColorsAndHeights();
    this.updateSvgColors();
  }

  focusRegionZone(zone) {
    clearTimeout(this.zoomTimer);
    // Tuned camera framing so ALL states (plus Islands/Nepal) in each zone are clearly visible!
    const zoneFraming = {
      S: { lon: 81.5, lat: 13.0, z: 14.5 },
      N: { lon: 78.8, lat: 31.4, z: 13.8 },
      E: { lon: 88.8, lat: 24.4, z: 14.2 },
      W: { lon: 74.5, lat: 22.5, z: 13.5 }
    };
    const f = zoneFraming[zone] || { lon: 82.8, lat: 22.3, z: 21.5 };
    const [px, py] = this.project(f.lon, f.lat);
    this.camTarget = { ...this.defaultCam, lookX: px, lookY: py, z: f.z };
  }

  getEligibleFeatures() {
    const filtered = ATLAS_FEATURES.filter((f) => this.isInFilter(f.id));
    if (filtered.length) return filtered;
    return this.filterMode === "national"
      ? ATLAS_FEATURES.filter((f) => f.id !== "NP")
      : ATLAS_FEATURES;
  }

  updateColorsAndHeights() {
    if (this.useFallback) return this.updateSvgColors();
    this.meshes.forEach((item, id) => {
      const hideNepal = (id === "NP" && this.filterMode === "national");
      item.group.visible = !hideNepal;
      const isSel = id === this.selectedId;
      const isHov = id === this.hoveredId;
      const inFilter = this.isInFilter(id);
      item.mat.color.setHex(this.getFillColor(id, isSel, isHov));
      if (item.mat.emissive) {
        if (isSel) { item.mat.emissive.setHex(0xec4899); item.mat.emissiveIntensity = this.dark ? 0.25 : 0.16; }
        else if (isHov) { item.mat.emissive.setHex(0x14b8a6); item.mat.emissiveIntensity = this.dark ? 0.28 : 0.22; }
        else if (this.filterMode === "regional" && inFilter) { item.mat.emissive.setHex(0x14b8a6); item.mat.emissiveIntensity = this.dark ? 0.16 : 0.12; }
        else { item.mat.emissive.setHex(0x000000); item.mat.emissiveIntensity = 0.0; }
      }
      item.targetZ = isSel ? 0.38 : isHov ? 0.30 : (this.filterMode === "regional" && inFilter ? 0.16 : 0);
    });
  }

  positionBeacon(id) {
    if (!this.pinGroup) return;
    const item = this.meshes.get(id);
    if (!item) { this.pinGroup.visible = false; return; }
    this.pinGroup.visible = true;
    const [x, y] = this.project(item.feature.center[0], item.feature.center[1]);
    this.pinGroup.position.set(x, y, 0.22 + item.targetZ);
  }

  resetView() {
    clearTimeout(this.zoomTimer);
    this.camTarget = { ...this.defaultCam };
  }

  selectById(id, delayedZoom = true) {
    const feat = ATLAS_FEATURES.find((f) => f.id === id);
    if (!feat) return;
    this.selectedId = feat.id;
    this.updateColorsAndHeights();
    this.positionBeacon(feat.id);
    this.onSelect(feat);

    clearTimeout(this.zoomTimer);
    if (delayedZoom && !this.useFallback) {
      const [px, py] = this.project(feat.center[0], feat.center[1]);
      this.zoomTimer = setTimeout(() => {
        this.camTarget.lookX = px * 0.72;
        this.camTarget.lookY = py * 0.72;
        this.camTarget.z = feat.isIsland ? 10.5 : ["SK", "GA", "TR"].includes(feat.id) ? 9.5 : 12.2;
      }, 420);
    }
  }

  selectUT(ut) {
    if (!ut) return;
    this.selectedId = ut.id;
    this.updateColorsAndHeights();
    if (this.pinGroup && ut.center) {
      this.pinGroup.visible = true;
      const [x, y] = this.project(ut.center[0], ut.center[1]);
      this.pinGroup.position.set(x, y, 0.34);
      clearTimeout(this.zoomTimer);
      if (!this.useFallback) {
        this.zoomTimer = setTimeout(() => {
          this.camTarget.lookX = x * 0.78;
          this.camTarget.lookY = y * 0.78;
          this.camTarget.z = 9.8;
        }, 260);
      }
    }
    this.onSelect({ ...ut, isUT: true });
  }

  // "Throw of Fate" — Spin the Atlas randomizer
  spin() {
    if (this.spinning) return;
    const eligible = this.getEligibleFeatures();
    if (!eligible.length) return;
    this.spinning = true;
    this.resetView();

    const finalFeat = eligible[Math.floor(Math.random() * eligible.length)];
    let step = 0;
    const totalSteps = 16;

    const tick = () => {
      step++;
      const pick = step === totalSteps
        ? finalFeat
        : eligible[(step * 5 + Math.floor(Math.random() * eligible.length)) % eligible.length];
      this.selectedId = pick.id;
      this.updateColorsAndHeights();
      this.positionBeacon(pick.id);
      this.onSelect(pick);
      this.onTick(pick);

      if (step < totalSteps) {
        const delay = 55 + Math.pow(step / totalSteps, 2) * 230;
        setTimeout(tick, delay);
      } else {
        this.spinning = false;
        this.onLockIn(finalFeat);
        this.selectById(finalFeat.id, true);
      }
    };
    tick();
  }

  handlePointerMove(e) {
    const dom = this.renderer.domElement;
    const rect = dom.getBoundingClientRect();
    if (this.isDragging) {
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) > 5) this.dragStart.moved = true;
      // Smooth click-and-drag PAN across India & Nepal (scales with current zoom level!)
      const panScale = (this.camCur.z / 12.0) * 0.0145;
      this.camTarget.lookX = Math.max(-6.5, Math.min(6.5, this.dragStart.lookX - dx * panScale));
      this.camTarget.lookY = Math.max(-5.8, Math.min(5.8, this.dragStart.lookY + dy * panScale));
      return;
    }

    this.mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitTargets, false);
    const newHover = hits.length ? hits[0].object.userData.featureId : null;
    if (newHover !== this.hoveredId) {
      this.hoveredId = newHover;
      this.updateColorsAndHeights();
      if (newHover) {
        const feat = ATLAS_FEATURES.find((f) => f.id === newHover);
        dom.style.cursor = "pointer";
        this.onHover(feat);
        this.tooltipEl.innerHTML = `<strong>${feat.name}</strong><span>${feat.capital}${feat.isNepal ? " · No Visa (Voter ID/Passport)" : ""}</span>`;
        this.tooltipEl.style.display = "block";
      } else {
        dom.style.cursor = "grab";
        this.tooltipEl.style.display = "none";
      }
    }
    if (this.hoveredId) {
      this.tooltipEl.style.left = `${e.clientX - rect.left + 16}px`;
      this.tooltipEl.style.top = `${e.clientY - rect.top - 14}px`;
    }
  }

  handleClick(e) {
    if (!this.renderer || this.spinning) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
    this.mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitTargets, false);
    if (hits.length) {
      this.selectById(hits[0].object.userData.featureId, true);
    }
  }

  projectToScreen(x, y, z) {
    const v = new window.THREE.Vector3(x, y, z);
    v.applyMatrix4(this.mapRoot.matrixWorld);
    v.project(this.camera);
    const W = this.container.clientWidth || 720;
    const H = this.container.clientHeight || 520;
    return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z];
  }

  animate() {
    this.rafId = requestAnimationFrame(() => this.animate());
    if (!this.renderer || !this.scene || !this.camera) return;

    this.camCur.z += (this.camTarget.z - this.camCur.z) * 0.09;
    this.camCur.lookX += (this.camTarget.lookX - this.camCur.lookX) * 0.09;
    this.camCur.lookY += (this.camTarget.lookY - this.camCur.lookY) * 0.09;
    this.camCur.rotX += (this.camTarget.rotX - this.camCur.rotX) * 0.12;
    this.camCur.rotY += (this.camTarget.rotY - this.camCur.rotY) * 0.12;

    this.mapRoot.rotation.x = this.camCur.rotX;
    this.mapRoot.rotation.y = this.camCur.rotY;
    this.camera.position.set(this.camCur.lookX, this.camCur.lookY - 0.1, this.camCur.z);
    this.camera.lookAt(this.camCur.lookX, this.camCur.lookY, 0);

    this.meshes.forEach((item) => {
      item.curZ += (item.targetZ - item.curZ) * 0.16;
      item.group.position.z = item.curZ;
    });

    if (this.pinRing && this.pinGroup) {
      const t = performance.now() * 0.003;
      const sc = 0.8 + ((t % 1.4) / 1.4) * 1.4;
      this.pinRing.scale.set(sc, sc, 1);
      this.pinRing.material.opacity = Math.max(0, 0.78 * (1 - (t % 1.4) / 1.4));
    }

    this.renderer.render(this.scene, this.camera);

    this.oceanEls.forEach((o) => {
      const [wx, wy] = this.project(o.lon, o.lat);
      const [sx, sy, sz] = this.projectToScreen(wx, wy, o.isSea ? -0.14 : 0.34);
      o.el.style.transform = `translate(-50%, -50%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      const hideLbl = (!o.isSea && this.filterMode === "national");
      o.el.style.opacity = (!hideLbl && sz < 1) ? (o.isSea ? "0.78" : "0.95") : "0";
    });
    this.utEls.forEach((u) => {
      const [wx, wy] = this.project(u.ut.center[0], u.ut.center[1]);
      const [sx, sy, sz] = this.projectToScreen(wx, wy, 0.27);
      u.el.style.transform = `translate(-50%, -50%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      u.el.style.opacity = sz < 1 ? "1" : "0";
    });
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.zoomTimer);
    if (this.ro) this.ro.disconnect();
    if (this.renderer) this.renderer.dispose();
  }
}
