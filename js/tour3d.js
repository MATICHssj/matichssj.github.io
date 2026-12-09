/* =========================================================
   NUEZ MOSCADA — Recorrido 3D (portada)
   Recreación del local inspirada en cómo se ve en Google Maps:
   barra de listones de madera, lámparas cobrizas, vitrina con pan,
   pasteles bajo campana, pizarrón de bebidas y letrero redondo.
   Modelos y texturas: Poly Haven (CC0). Motor: three.js r170.
   ========================================================= */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const tour = document.querySelector(".tour");
const params = new URLSearchParams(location.search);

function webglOK() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); }
  catch (e) { return false; }
}

/* ---------- utilidades ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (a, b, v) => { const t = clamp((v - a) / (b - a)); return Math.sin(t * Math.PI); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

async function main() {
  const NM = window.NM || null;
  const mobile = matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const low = mobile || (navigator.hardwareConcurrency || 8) <= 4;
  const fixedP = params.has("p") ? clamp(parseFloat(params.get("p"))) : null;

  const canvas = document.getElementById("tourCanvas");
  const sticky = tour.querySelector(".tour-sticky");
  const bar = document.getElementById("tourBar");
  const tip = document.getElementById("tourTip");

  /* ---------- renderer / escena / cámara ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 80);
  THREE.Cache.enabled = true;

  const manager = new THREE.LoadingManager();
  manager.onProgress = (_u, done, total) => { if (bar) bar.style.width = `${Math.round((done / total) * 100)}%`; };

  /* ---------- fuentes para los textos pintados ---------- */
  await Promise.all([
    document.fonts.load("700 40px Inter"), document.fonts.load("600 40px 'Dancing Script'"),
    document.fonts.load("600 40px Oswald")
  ]).catch(() => {});

  /* ---------- texturas ---------- */
  const tl = new THREE.TextureLoader(manager);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  function tex(path, srgb = false) {
    const t = tl.load(path);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function pbr(name, extra = {}) {
    const arm = tex(`assets3d/tex/${name}_arm.webp`);
    return new THREE.MeshStandardMaterial({
      map: tex(`assets3d/tex/${name}_diff.webp`, true), normalMap: tex(`assets3d/tex/${name}_nor.webp`),
      roughnessMap: arm, aoMap: arm, aoMapIntensity: 0.6, roughness: 1, metalness: 0, ...extra
    });
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    return t;
  }
  /* UVs en metros para que las texturas no se estiren (s = metros por repetición) */
  function boxUV(geo, w, h, d, s = 1) {
    const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / s, uv.getY(k) * dims[f][1] / s); }
    uv.needsUpdate = true; return geo;
  }
  function planeUV(geo, w, h, s = 1) {
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / s, uv.getY(i) * h / s);
    uv.needsUpdate = true; return geo;
  }
  const add = (mesh, { cast = true, receive = true } = {}) => { mesh.castShadow = cast; mesh.receiveShadow = receive; scene.add(mesh); return mesh; };
  function box(w, h, d, mat, x, y, z, opts = {}) {
    const g = boxUV(new THREE.BoxGeometry(w, h, d), w, h, d, opts.uv || 1);
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); return add(m, opts);
  }

  /* ---------- materiales ---------- */
  const M = {
    floor: pbr("floor"), oak: pbr("oak", { color: 0xf4dcc0 }), plaster: pbr("plaster", { color: 0xf6ecdc }),
    facade: pbr("plaster", { color: 0xe4d6c1 }), pavement: pbr("pavement"), asphalt: pbr("asphalt", { color: 0x9a9a9a }),
    black: new THREE.MeshStandardMaterial({ color: 0x15181a, roughness: 0.45, metalness: 0.6 }),
    white: new THREE.MeshPhysicalMaterial({ color: 0xf7f4ee, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: 0xfbfaf7, roughness: 0.15, clearcoat: 0.8 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xd4d6d8, roughness: 0.22, metalness: 1 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xd19a6a, roughness: 0.25, metalness: 1, side: THREE.DoubleSide }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x3b2a1f, roughness: 0.7 }),
    petrol: new THREE.MeshStandardMaterial({ color: 0x1f4e5a, roughness: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 }),
    acrylic: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 }),
    bulb: new THREE.MeshStandardMaterial({ color: 0xfff1d8, emissive: 0xffc483, emissiveIntensity: 6 }),
    hit: new THREE.MeshBasicMaterial({ visible: false })
  };
  M.floor.map.repeat.set(0.5, 0.5); // la textura del piso abarca 2 m
  M.plaster.normalScale.set(0.45, 0.45);

  /* ---------- medidas del local (metros) ---------- */
  const R = { x0: -3.05, x1: 3.2, z0: -4.6, z1: 0, h: 3.0 };

  /* ========== EXTERIOR ========== */
  // banqueta, guarnición y calle
  const side = planeUV(new THREE.PlaneGeometry(18, 4.3), 18, 4.3, 1.6);
  const sidewalk = new THREE.Mesh(side, M.pavement); sidewalk.rotation.x = -Math.PI / 2; sidewalk.position.set(0, 0, 2.15); add(sidewalk, { cast: false });
  box(18, 0.15, 0.25, M.pavement, 0, -0.06, 4.38, { uv: 1.6 });
  const st = planeUV(new THREE.PlaneGeometry(18, 10), 18, 10, 4);
  const street = new THREE.Mesh(st, M.asphalt); street.rotation.x = -Math.PI / 2; street.position.set(0, -0.12, 9.5); add(street, { cast: false });

  // fachada (con hueco para el aparador)
  const FZ = 0.12;
  box(5.0, 7.5, 0.24, M.facade, R.x0 - 2.5, 3.75, FZ, { uv: 2 });
  box(5.0, 7.5, 0.24, M.facade, R.x1 + 2.5, 3.75, FZ, { uv: 2 });
  box(R.x1 - R.x0, 4.55, 0.24, M.facade, (R.x0 + R.x1) / 2, 2.95 + 2.275, FZ, { uv: 2 });
  box(18, 0.12, 0.34, M.facade, 0, 4.7, 0.17, { uv: 2 });                                   // cornisa
  box(R.x1 - R.x0 + 0.3, 0.42, 0.06, M.petrol, (R.x0 + R.x1) / 2, 3.2, 0.27);          // franja verde azulado
  box(R.x1 - R.x0 + 0.3, 0.05, 0.3, M.black, (R.x0 + R.x1) / 2, 2.95, 0.1);             // dintel

  // cancelería negra + vidrios
  const DOOR = { x0: -0.62, x1: 0.42, h: 2.3 };
  [R.x0 + 0.03, -1.85, DOOR.x0, DOOR.x1, 1.82, R.x1 - 0.03].forEach(x => box(0.07, 2.92, 0.09, M.black, x, 1.46, 0.03));
  box(R.x1 - R.x0, 0.07, 0.09, M.black, (R.x0 + R.x1) / 2, 2.89, 0.03);
  box(DOOR.x1 - DOOR.x0, 0.07, 0.09, M.black, (DOOR.x0 + DOOR.x1) / 2, DOOR.h + 0.03, 0.03);
  [[R.x0, DOOR.x0], [DOOR.x1, R.x1]].forEach(([a, b]) => box(b - a, 0.09, 0.09, M.black, (a + b) / 2, 0.045, 0.03));
  [[R.x0 + 0.06, -1.88], [-1.82, DOOR.x0 - 0.03], [DOOR.x1 + 0.03, 1.79], [1.85, R.x1 - 0.06]].forEach(([a, b]) => {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 2.8), M.glass); g.position.set((a + b) / 2, 1.48, 0.03); add(g, { cast: false, receive: false });
  });
  const tr = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.x1 - DOOR.x0 - 0.07, 0.52), M.glass); tr.position.set((DOOR.x0 + DOOR.x1) / 2, 2.6, 0.03); add(tr, { cast: false, receive: false });

  // puerta (bisagra del lado derecho, abre hacia adentro)
  const door = new THREE.Group(); door.position.set(DOOR.x1 - 0.035, 0, 0.03); scene.add(door);
  const DW = DOOR.x1 - DOOR.x0 - 0.07;
  const dg = new THREE.Mesh(new THREE.PlaneGeometry(DW - 0.1, DOOR.h - 0.14), M.glass); dg.position.set(-DW / 2, DOOR.h / 2 + 0.02, 0); door.add(dg);
  [[-0.03, 0.06, DOOR.h], [-DW + 0.03, 0.06, DOOR.h]].forEach(([x, w, h]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), M.black); s.position.set(x, h / 2, 0); s.castShadow = true; door.add(s); });
  [[0.05, 0.12], [DOOR.h - 0.04, 0.08]].forEach(([y, h]) => { const r = new THREE.Mesh(new THREE.BoxGeometry(DW, h, 0.05), M.black); r.position.set(-DW / 2, y, 0); door.add(r); });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.9, 16), M.steel); handle.position.set(-DW + 0.13, 1.1, 0.07); door.add(handle);
  const handle2 = handle.clone(); handle2.position.z = -0.07; door.add(handle2);

  // letrero "Abierto / Cerrado" colgado en la puerta
  const estado = NM && NM.estadoHoy ? NM.estadoHoy() : { tipo: "unknown" };
  const openTex = canvasTex(512, 256, (c, w, h) => {
    const t = estado.tipo === "open" ? ["ABIERTO", "#1d7a45", "pasa, te esperamos"] : estado.tipo === "closed" ? ["CERRADO", "#a33b2a", "vuelve pronto"] : ["BIENVENIDOS", "#1f4e5a", "café et boulangerie"];
    c.fillStyle = "#fbf6ec"; c.fillRect(0, 0, w, h); c.strokeStyle = t[1]; c.lineWidth = 14; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = t[1]; c.textAlign = "center"; c.font = "600 112px Oswald";
    const fs = Math.min(112, Math.floor(112 * (w - 70) / c.measureText(t[0]).width)); c.font = `600 ${fs}px Oswald`;
    c.fillText(t[0], w / 2, 108 + fs * 0.38);
    c.font = "600 44px 'Dancing Script'"; c.fillText(t[2], w / 2, 215);
  });
  const openMat = new THREE.MeshStandardMaterial({ map: openTex, roughness: 0.6 });
  [0.03, -0.03].forEach((z, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), openMat); p.position.set(-DW / 2, 1.5, z); if (i) p.rotation.y = Math.PI; door.add(p); });
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.22, 4), M.black); string.position.set(-DW / 2, 1.68, 0.035); string.rotation.z = 0.0; door.add(string);

  // letrero redondo NUEZ MOSCADA (luminoso, pegado al vidrio)
  const logoTex = canvasTex(1024, 1024, (c, w) => drawLogo(c, w));
  const signMat = new THREE.MeshStandardMaterial({ map: logoTex, emissiveMap: logoTex, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.35 });
  const sign = new THREE.Group(); sign.position.set(2.5, 1.86, -0.07); scene.add(sign);
  const sFront = new THREE.Mesh(new THREE.CircleGeometry(0.32, 96), signMat); sFront.position.z = 0.032; sign.add(sFront);
  const sBack = new THREE.Mesh(new THREE.CircleGeometry(0.32, 96), signMat); sBack.position.z = -0.032; sBack.rotation.y = Math.PI; sign.add(sBack);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.06, 96, 1, true), M.black); rim.rotation.x = Math.PI / 2; sign.add(rim);
  const signLight = new THREE.PointLight(0xd8f1ee, 1.2, 3, 2); signLight.position.set(0, 0, 0.25); sign.add(signLight);

  /* ========== INTERIOR ========== */
  const fl = planeUV(new THREE.PlaneGeometry(R.x1 - R.x0, -R.z0), R.x1 - R.x0, -R.z0, 1);
  const floor = new THREE.Mesh(fl, M.floor); floor.rotation.x = -Math.PI / 2; floor.position.set((R.x0 + R.x1) / 2, 0.002, R.z0 / 2); add(floor, { cast: false });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(R.x1 - R.x0, -R.z0), new THREE.MeshStandardMaterial({ color: 0xf7f3ec, roughness: 0.95 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set((R.x0 + R.x1) / 2, R.h, R.z0 / 2); add(ceil);
  function wall(w, h, x, y, z, ry) {
    const g = planeUV(new THREE.PlaneGeometry(w, h), w, h, 1.5); const m = new THREE.Mesh(g, M.plaster);
    m.position.set(x, y, z); m.rotation.y = ry; return add(m);
  }
  wall(-R.z0, R.h, R.x0, R.h / 2, R.z0 / 2, Math.PI / 2);      // izquierda
  wall(-R.z0, R.h, R.x1, R.h / 2, R.z0 / 2, -Math.PI / 2);     // derecha (pizarrón)
  wall(R.x1 - R.x0, R.h, (R.x0 + R.x1) / 2, R.h / 2, R.z0, 0); // fondo
  box(R.x1 - R.x0, 0.08, 0.02, M.darkWood, (R.x0 + R.x1) / 2, 0.04, R.z0 + 0.01);  // zoclo
  // focos empotrados en el techo
  [[-1.6, -1.5], [-1.6, -3.4], [0.4, -1.5], [0.4, -3.4]].forEach(([x, z]) => {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.07, 32), M.bulb); d.rotation.x = Math.PI / 2; d.position.set(x, R.h - 0.002, z); scene.add(d);
  });

  // --- barra con frente de listones ---
  const C = { x0: 1.55, x1: 2.2, z0: -4.1, z1: -0.95, top: 1.05 };
  box(C.x1 - C.x0 - 0.06, C.top - 0.04, C.z1 - C.z0 - 0.04, M.darkWood, (C.x0 + C.x1) / 2 + 0.03, (C.top - 0.04) / 2, (C.z0 + C.z1) / 2 - 0.02);
  box(0.04, 0.07, C.z1 - C.z0, M.black, C.x0 + 0.06, 0.035, (C.z0 + C.z1) / 2);
  const slatGeo = boxUV(new THREE.BoxGeometry(0.03, C.top - 0.1, 0.036), 0.03, C.top - 0.1, 0.036, 0.9);
  const nFront = Math.floor((C.z1 - C.z0) / 0.052), nEnd = Math.floor((C.x1 - C.x0) / 0.052);
  const slats = new THREE.InstancedMesh(slatGeo, M.oak, nFront + nEnd);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  for (let i = 0; i < nFront; i++) {
    m4.makeTranslation(C.x0 + 0.015, 0.07 + (C.top - 0.1) / 2, C.z0 + 0.03 + i * 0.052); slats.setMatrixAt(i, m4);
    slats.setColorAt(i, col.setHSL(0.08, 0.35, 0.82 + Math.sin(i * 12.9898) * 0.08));
  }
  for (let j = 0; j < nEnd; j++) {
    m4.makeRotationY(Math.PI / 2).setPosition(C.x0 + 0.04 + j * 0.052, 0.07 + (C.top - 0.1) / 2, C.z1 + 0.015);
    slats.setMatrixAt(nFront + j, m4); slats.setColorAt(nFront + j, col.setHSL(0.08, 0.35, 0.82 + Math.cos(j * 7.31) * 0.08));
  }
  slats.castShadow = slats.receiveShadow = true; scene.add(slats);
  const top = box(C.x1 - C.x0 + 0.1, 0.045, C.z1 - C.z0 + 0.08, M.white, (C.x0 + C.x1) / 2, C.top + 0.0225, (C.z0 + C.z1) / 2 + 0.02);
  const TOP = C.top + 0.045;

  // contrabarra, máquina de espresso y molino
  box(0.45, 0.92, 3.0, M.white, R.x1 - 0.23, 0.46, -2.7);
  box(0.47, 0.03, 3.02, M.steel, R.x1 - 0.23, 0.935, -2.7);
  const mach = new THREE.Group(); mach.position.set(R.x1 - 0.25, 0.95, -2.35); scene.add(mach);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.78), M.steel); body.position.y = 0.21; body.castShadow = true; mach.add(body);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.7), M.black); panel.position.set(-0.235, 0.3, 0); mach.add(panel);
  [-0.2, 0.2].forEach(z => {
    const gh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.07, 24), M.steel); gh.position.set(-0.27, 0.14, z); mach.add(gh);
    const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), M.black); pf.rotation.z = Math.PI / 2; pf.position.set(-0.36, 0.1, z); mach.add(pf);
  });
  for (let i = 0; i < 5; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.06, 20), M.ceramic); cup.position.set(-0.05, 0.45, -0.28 + i * 0.14); mach.add(cup); }
  const grinder = new THREE.Group(); grinder.position.set(R.x1 - 0.25, 0.95, -1.55); scene.add(grinder);
  const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.38, 24), M.black); gb.position.y = 0.19; grinder.add(gb);
  const hop = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.05, 0.2, 24), new THREE.MeshPhysicalMaterial({ color: 0x2a1a10, roughness: 0.1, transparent: true, opacity: 0.7 })); hop.position.y = 0.48; grinder.add(hop);

  // --- pizarrón de bebidas (letras negras + líneas) ---
  const hotspots = [];
  const words = ["ESPRESSO", "AMERICANO", "CAPUCCINO", "LATTE", "MATCHA", "CHOCACCINO"];
  // CHOCACCINO no aparece en el menú impreso: lleva a "Bebidas calientes"
  const wordIds = ["espresso", "americano", "cappuccino", "cafe-latte", "latte-matcha", "calientes"];
  const wordMeshes = [];
  const WZ0 = -3.0, WZ1 = -1.45, WX = R.x1 - 0.005;
  words.forEach((w, i) => {
    const y = 2.6 - i * 0.18;
    const t = canvasTex(1024, 160, (c, cw, ch) => {
      c.clearRect(0, 0, cw, ch); c.fillStyle = "#fff"; c.font = "600 132px Oswald"; c.textBaseline = "middle";
      c.fillText(w, 6, ch / 2 + 6);
    });
    const tmpC = document.createElement("canvas").getContext("2d"); tmpC.font = "600 132px Oswald";
    const textW = Math.min(1018, tmpC.measureText(w).width + 12);
    const wm = new THREE.MeshStandardMaterial({ map: t, transparent: true, color: 0x111111, roughness: 0.8, emissive: 0x000000 });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.156), wm);
    plane.rotation.y = -Math.PI / 2; plane.position.set(WX, y, WZ0 + 0.5); scene.add(plane);
    wordMeshes.push(plane);
    const wordLen = textW / 1024 * 1.0;
    const lineStart = WZ0 + wordLen + 0.05;
    if (lineStart < WZ1) box(0.006, 0.007, WZ1 - lineStart, M.black, WX - 0.004, y - 0.01, (lineStart + WZ1) / 2, { cast: false });
    const hb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, wordLen + 0.05), M.hit); hb.position.set(WX - 0.03, y, WZ0 + wordLen / 2); scene.add(hb);
    hotspots.push({ hit: hb, id: wordIds[i], word: i });
  });
  // letrero de salida
  const exitTex = canvasTex(512, 192, (c, w, h) => {
    c.fillStyle = "#13a35a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "600 96px Oswald"; c.textAlign = "center"; c.fillText("SALIDA", w / 2 - 30, 128);
    c.beginPath(); c.moveTo(w - 110, 60); c.lineTo(w - 40, 96); c.lineTo(w - 110, 132); c.closePath(); c.fill();
  });
  const exitSign = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.32), [M.black, new THREE.MeshStandardMaterial({ map: exitTex, emissiveMap: exitTex, emissive: 0xffffff, emissiveIntensity: 1.2 }), M.black, M.black, M.black, M.black]);
  exitSign.position.set(R.x1 - 0.02, 2.68, -0.45); scene.add(exitSign);

  // --- lámparas colgantes cobrizas ---
  const lampPts = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI / 2; lampPts.push(new THREE.Vector2(0.018 + 0.2 * Math.sin(a), -0.17 * (1 - Math.cos(a)))); }
  const lampGeo = new THREE.LatheGeometry(lampPts, 64);
  const pendants = [];
  [[1.9, -3.2], [1.9, -1.55], [-1.3, -3.2]].forEach(([x, z], i) => {
    const y = i < 2 ? 2.34 : 2.4;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, R.h - y, 6), M.black); cord.position.set(x, (R.h + y) / 2, z); scene.add(cord);
    const shade = new THREE.Mesh(lampGeo, M.copper); shade.position.set(x, y, z); shade.castShadow = true; scene.add(shade);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 16), M.bulb); b.position.set(x, y - 0.13, z); scene.add(b);
    const L = new THREE.PointLight(0xffc98a, 14, 0, 2); L.position.set(x, y - 0.2, z);
    if (i === 0 && !low) { L.castShadow = true; L.shadow.mapSize.set(512, 512); L.shadow.bias = -0.002; L.shadow.radius = 4; }
    scene.add(L); pendants.push(L);
  });

  /* ---------- modelos CC0 ---------- */
  const gltf = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
  const load = n => gltf.loadAsync(`assets3d/models/${n}.glb`).then(g => g.scene);
  const rgbe = new RGBELoader(manager);
  const [croissant, carrot, strawberry, plant1, plant2, chair, lamp, envHdr, bgDay, bgNight] = await Promise.all([
    load("croissant"), load("carrot_cake"), load("strawberry_chocolate_cake"), load("potted_plant_01"), load("potted_plant_02"),
    load("plastic_monobloc_chair_01"), load("street_lamp_01"), rgbe.loadAsync("assets3d/env/interior.hdr"),
    tl.loadAsync("assets3d/env/bg_day.webp"), tl.loadAsync("assets3d/env/bg_night.webp")
  ]);
  const shadowAll = o => o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  function fit(obj, size, axis = "y") {
    const o = obj.clone(true); shadowAll(o);
    const b = new THREE.Box3().setFromObject(o); const s = b.getSize(new THREE.Vector3());
    const k = size / (axis === "y" ? s.y : Math.max(s.x, s.z)); o.scale.multiplyScalar(k);
    const b2 = new THREE.Box3().setFromObject(o); const c = b2.getCenter(new THREE.Vector3());
    o.position.set(-c.x, -b2.min.y, -c.z); const g = new THREE.Group(); g.add(o); return g;
  }
  const place = (g, x, y, z, ry = 0) => { g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };

  // vitrina de acrílico con croissants
  const VC = { x: 1.86, z: -3.45, w: 0.5, d: 0.72, h: 0.44 };
  const vit = new THREE.Mesh(new THREE.BoxGeometry(VC.w, VC.h, VC.d), M.acrylic); vit.position.set(VC.x, TOP + VC.h / 2, VC.z); scene.add(vit);
  const vitEdges = new THREE.LineSegments(new THREE.EdgesGeometry(vit.geometry), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
  vitEdges.position.copy(vit.position); scene.add(vitEdges);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(VC.w - 0.02, 0.006, VC.d - 0.02), M.acrylic); shelf.position.set(VC.x, TOP + 0.22, VC.z); scene.add(shelf);
  box(VC.w, 0.012, VC.d, M.white, VC.x, TOP + 0.006, VC.z, { cast: false });
  const cr = fit(croissant, 0.19, "xz");
  [[-0.1, 0, -0.22], [0.1, 0, -0.05], [-0.08, 0, 0.14], [0.11, 0, 0.25]].forEach(([dx, , dz], i) => place(cr.clone(true), VC.x + dx, TOP + 0.012, VC.z + dz, i * 1.3 + 0.4));
  [[-0.06, -0.2], [0.1, 0.0], [-0.07, 0.2]].forEach(([dx, dz], i) => place(cr.clone(true), VC.x + dx, TOP + 0.226, VC.z + dz, i * 2.1));
  const vitHit = new THREE.Mesh(new THREE.BoxGeometry(VC.w, VC.h, VC.d), M.hit); vitHit.position.copy(vit.position); scene.add(vitHit);
  hotspots.push({ hit: vitHit, id: "croissant" });

  // pasteles bajo campana de vidrio
  const domePts = [new THREE.Vector2(0.15, 0), new THREE.Vector2(0.15, 0.1)];
  for (let i = 1; i <= 20; i++) { const a = (i / 20) * Math.PI / 2; domePts.push(new THREE.Vector2(0.15 * Math.cos(a) + 0.0005, 0.1 + 0.17 * Math.sin(a))); }
  const domeGeo = new THREE.LatheGeometry(domePts, 64);
  [[carrot, -2.6], [strawberry, -1.95]].forEach(([model, z]) => {
    const x = 1.83;
    const g = new THREE.Group(); g.position.set(x, TOP, z); scene.add(g);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.012, 32), M.ceramic); base.position.y = 0.006; g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.08, 24), M.ceramic); stem.position.y = 0.05; g.add(stem);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.16, 0.014, 48), M.ceramic); plate.position.y = 0.095; plate.castShadow = true; g.add(plate);
    const cake = fit(model, 0.23, "xz"); cake.position.y = 0.102; g.add(cake);
    const dome = new THREE.Mesh(domeGeo, M.glass); dome.position.y = 0.102; g.add(dome);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 12), M.acrylic); knob.position.y = 0.102 + 0.285; g.add(knob);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.34), M.hit); h.position.set(x, TOP + 0.21, z); scene.add(h);
    hotspots.push({ hit: h, id: "pan-mostrador" });
  });

  // taza con latte art y vapor
  const cupPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.03, 0), new THREE.Vector2(0.034, 0.006), new THREE.Vector2(0.046, 0.05), new THREE.Vector2(0.048, 0.075), new THREE.Vector2(0.044, 0.075), new THREE.Vector2(0.042, 0.052), new THREE.Vector2(0.03, 0.01), new THREE.Vector2(0, 0.01)];
  const cupG = new THREE.Group(); cupG.position.set(1.7, TOP, -2.28); scene.add(cupG);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.012, 48), M.ceramic); saucer.position.y = 0.006; saucer.castShadow = true; cupG.add(saucer);
  const cupM = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 48), M.ceramic); cupM.position.y = 0.012; cupM.castShadow = true; cupG.add(cupM);
  const handleC = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 10, 24, Math.PI * 1.2), M.ceramic); handleC.position.set(0, 0.05, 0.05); handleC.rotation.set(0, Math.PI / 2, -Math.PI * 0.6); cupG.add(handleC);
  const latte = new THREE.Mesh(new THREE.CircleGeometry(0.043, 48), new THREE.MeshStandardMaterial({ map: tex("assets3d/tex/latte_top.webp", true), roughness: 0.55 }));
  latte.rotation.x = -Math.PI / 2; latte.rotation.z = -Math.PI / 2; latte.position.y = 0.012 + 0.068; cupG.add(latte);
  const cupHit = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), M.hit); cupHit.position.set(1.7, TOP + 0.07, -2.28); scene.add(cupHit);
  hotspots.push({ hit: cupHit, id: "cafe-latte" });
  const machHit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.8), M.hit); machHit.position.set(R.x1 - 0.25, 1.2, -2.35); scene.add(machHit);
  hotspots.push({ hit: machHit, id: "espresso" });

  const puff = canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.4, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const steam = [];
  for (let i = 0; i < 14; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData.t = i / 14; scene.add(s); steam.push(s);
  }
  const steamBase = V(1.7, TOP + 0.09, -2.28);

  // planta sobre la barra, macetas afuera, silla amarilla, mesas
  place(fit(plant2, 0.5), 1.88, TOP, -1.18, 0.6);
  place(fit(plant1, 1.25), -1.45, 0, 0.75, 0.3);
  place(fit(plant2, 0.95), 1.15, 0, 0.72, 2.0);
  place(fit(plant1, 1.5), R.x0 + 0.4, 0, R.z0 + 0.45, 1.2);
  const yellow = fit(chair, 0.86); yellow.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(0xf5c331); m.material.roughness = 0.45; } });
  place(yellow.clone(true), 0.95, 0, -0.72, -2.4);
  function table(x, z) {
    const t = new THREE.Group(); t.position.set(x, 0, z); scene.add(t);
    const topT = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 48), M.oak); topT.position.y = 0.74; topT.castShadow = topT.receiveShadow = true; t.add(topT);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 16), M.black); leg.position.y = 0.37; leg.castShadow = true; t.add(leg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.02, 32), M.black); foot.position.y = 0.01; t.add(foot);
  }
  table(-1.9, -3.25); table(-0.55, -3.7);
  place(yellow.clone(true), -2.55, 0, -3.05, 1.3); place(yellow.clone(true), -1.3, 0, -3.35, -1.7); place(yellow.clone(true), -0.55, 0, -3.05, 3.1);
  // farol de la calle
  const streetLamp = place(fit(lamp, 3.87), -4.8, 0, 3.7, Math.PI / 2);
  const streetLight = new THREE.PointLight(0xffb067, 0, 0, 2); streetLight.position.set(-4.8, 3.6, 3.4); scene.add(streetLight);

  /* ---------- luz, hora del día y clima ---------- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(envHdr).texture; envHdr.dispose();
  [bgDay, bgNight].forEach(t => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; });
  scene.backgroundRotation.set(0, Math.PI * 0.55, 0);

  const hemi = new THREE.HemisphereLight(0xdfe9f2, 0x6b5240, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d6, 2.6); sun.position.set(5, 8, 9); sun.target.position.set(0.5, 0, -2); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 30 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  const fill = new THREE.PointLight(0xffd9b0, 6, 0, 2); fill.position.set(0, 2.8, -2.3); scene.add(fill);

  const hora = NM && NM.ahora ? NM.ahora().hora + NM.ahora().min % 60 / 60 : new Date().getHours();
  const fase = hora >= 7 && hora < 18 ? "dia" : hora >= 18 && hora < 19.5 ? "tarde" : "noche";
  let lluvia = false, soleado = false;
  function aplicarLuz() {
    const dia = fase === "dia", tarde = fase === "tarde";
    scene.background = fase === "noche" ? bgNight : bgDay;
    scene.backgroundIntensity = dia ? (lluvia ? 0.62 : 1) : tarde ? 0.5 : 0.9;
    scene.environmentIntensity = dia ? (lluvia ? 0.6 : 0.85) : tarde ? 0.55 : 0.32;
    sun.visible = fase !== "noche";
    sun.intensity = dia ? (lluvia ? 0.5 : soleado ? 3.2 : 2.4) : 1.0;
    sun.color.set(tarde ? 0xffb36b : 0xfff0d6);
    if (tarde) sun.position.set(8, 3.2, 9);
    hemi.intensity = dia ? 0.5 : tarde ? 0.3 : 0.12;
    hemi.color.set(fase === "noche" ? 0x34507a : 0xdfe9f2);
    pendants.forEach(L => (L.intensity = fase === "noche" ? 20 : 14));
    M.bulb.emissiveIntensity = fase === "noche" ? 8 : 6;
    signMat.emissiveIntensity = fase === "noche" ? 1.5 : 0.9;
    streetLight.intensity = fase === "noche" ? 60 : tarde ? 25 : 0;
    renderer.toneMappingExposure = fase === "noche" ? 1.05 : 1.0;
    M.pavement.roughness = lluvia ? 0.35 : 1; M.asphalt.roughness = lluvia ? 0.3 : 1;
    rain.visible = lluvia; dust.visible = soleado && dia;
    if (bloom) bloom.strength = fase === "noche" ? 0.55 : 0.32;
  }
  function leerClima(c) {
    if (!c) return;
    lluvia = !!c.lluvia; soleado = !c.lluvia && c.codigo != null && c.codigo <= 1;
    aplicarLuz();
  }

  // lluvia afuera
  const NR = low ? 900 : 1800, RL = 0.32, rp = new Float32Array(NR * 6), rv = new Float32Array(NR);
  for (let i = 0; i < NR; i++) {
    const x = (Math.random() - 0.5) * 16, y = Math.random() * 6, z = 0.35 + Math.random() * 8;
    rp.set([x, y, z, x + 0.012, y - RL, z], i * 6); rv[i] = 7 + Math.random() * 3;
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xd6e2ea, transparent: true, opacity: 0.55 }));
  rain.frustumCulled = false; rain.visible = false; scene.add(rain);
  // polvo en el rayo de sol
  const ND = 140, dp = new Float32Array(ND * 3);
  for (let i = 0; i < ND; i++) dp.set([-1.6 + Math.random() * 3.2, 0.3 + Math.random() * 2.3, -1.6 + Math.random() * 1.5], i * 3);
  const dg2 = new THREE.BufferGeometry(); dg2.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg2, new THREE.PointsMaterial({ color: 0xffe2b5, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.visible = false; scene.add(dust);

  /* ---------- posproceso (brillo de focos y letrero) ---------- */
  let composer = null, bloom = null;
  if (!low) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.32, 0.55, 1.0);
    composer.addPass(bloom); composer.addPass(new OutputPass());
  }
  aplicarLuz();
  leerClima(NM && NM.clima);
  window.addEventListener("nm:clima", e => leerClima(e.detail));

  /* ---------- recorrido de cámara ---------- */
  // [avance, posición, punto al que mira]
  const KEYS = [
    [0.00, V(-0.1, 1.62, 5.4), V(-0.1, 1.5, 0)],
    [0.20, V(-0.1, 1.6, 2.3), V(-0.1, 1.45, -1.2)],
    [0.38, V(-0.1, 1.58, -0.55), V(0.3, 1.42, -3.2)],
    [0.56, V(-0.9, 1.56, -1.6), V(2.0, 1.4, -2.3)],
    [0.74, V(-1.65, 1.56, -1.95), V(2.4, 1.36, -1.7)],
    [1.00, V(-0.05, 1.72, -2.1), V(3.2, 2.02, -2.15)]
  ];
  const posCurve = new THREE.CatmullRomCurve3(KEYS.map(k => k[1]), false, "centripetal");
  const tgtCurve = new THREE.CatmullRomCurve3(KEYS.map(k => k[2]), false, "centripetal");
  function curveU(p) {
    for (let i = 0; i < KEYS.length - 1; i++) {
      const a = KEYS[i][0], b = KEYS[i + 1][0];
      if (p <= b) { const t = (p - a) / (b - a); const e = t * t * (3 - 2 * t); return (i + e) / (KEYS.length - 1); }
    }
    return 1;
  }
  const pos = new THREE.Vector3(), tgt = new THREE.Vector3(), dir = new THREE.Vector3();
  let look = { yaw: 0, pitch: 0, ty: 0, tp: 0 };

  let forzado = fixedP;
  function progresoScroll() {
    if (forzado != null) return forzado;
    const r = tour.getBoundingClientRect(); const total = tour.offsetHeight - innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  }
  let p = progresoScroll(), pS = p;

  function colocarCamara(prog) {
    const u = curveU(prog);
    posCurve.getPoint(u, pos); tgtCurve.getPoint(u, tgt);
    const aspect = camera.aspect;
    if (aspect < 0.85) {
      dir.subVectors(tgt, pos).setY(0).normalize(); pos.addScaledVector(dir, -0.75);
      tgt.y -= 1.3 * (1 - smooth(0, 0.3, prog)); // en vertical: el aparador arriba del texto
    }
    camera.position.copy(pos); camera.lookAt(tgt);
    camera.rotateY(look.yaw); camera.rotateX(look.pitch);
  }

  /* ---------- textos por escena ---------- */
  const steps = [...tour.querySelectorAll(".tour-step")];
  const dots = [...tour.querySelectorAll(".tour-dots button")];
  function actualizarTextos(prog) {
    steps.forEach(s => s.classList.toggle("on", prog >= +s.dataset.from && prog < +s.dataset.to));
    dots.forEach(d => d.setAttribute("aria-current", prog >= +d.dataset.from && prog < +d.dataset.to ? "step" : "false"));
    tour.classList.toggle("tour--inside", prog > 0.5);
  }
  dots.forEach(d => d.addEventListener("click", () => {
    const total = tour.offsetHeight - innerHeight;
    window.scrollTo({ top: tour.offsetTop + (+d.dataset.go) * total, behavior: "smooth" });
  }));

  /* ---------- interacción (tocar objetos) ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hover = null;
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hotspots.map(h => h.hit), false)[0];
    return hit ? hotspots.find(h => h.hit === hit.object) : null;
  }
  function etiqueta(h) {
    if (h.accion === "visitanos") return "NUEZ MOSCADA · Cómo llegar";
    if (!NM || !NM.existe(h.id)) return "Ver el menú";
    return `${NM.nombre(h.id)} · Ver en el menú`;
  }
  function mostrarTip(h, x, y, text) {
    const r = sticky.getBoundingClientRect();
    tip.textContent = text || etiqueta(h); tip.hidden = false;
    tip.style.left = `${clamp(x - r.left, 90, r.width - 90)}px`; tip.style.top = `${y - r.top - 18}px`;
  }
  canvas.addEventListener("pointermove", e => {
    if (e.pointerType === "mouse") {
      const r = canvas.getBoundingClientRect();
      look.ty = -((e.clientX - r.left) / r.width - 0.5) * 0.12; look.tp = -((e.clientY - r.top) / r.height - 0.5) * 0.07;
      const h = pick(e.clientX, e.clientY);
      hover = h; canvas.style.cursor = h ? "pointer" : "";
      if (h) mostrarTip(h, e.clientX, e.clientY); else tip.hidden = true;
    }
  });
  canvas.addEventListener("pointerleave", () => { look.ty = 0; look.tp = 0; hover = null; tip.hidden = true; });
  let dragX = null;
  canvas.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") dragX = e.clientX; });
  canvas.addEventListener("pointermove", e => { if (dragX != null) { look.ty = clamp((e.clientX - dragX) / innerWidth * 0.5, -0.25, 0.25); } });
  ["pointerup", "pointercancel"].forEach(t => canvas.addEventListener(t, () => { dragX = null; look.ty = 0; }));
  canvas.addEventListener("click", e => {
    const h = pick(e.clientX, e.clientY);
    if (!h) return;
    if (h.accion === "visitanos") { document.getElementById("visitanos").scrollIntoView({ behavior: "smooth" }); return; }
    tip.hidden = true;
    if (NM && NM.verEnMenu) NM.verEnMenu(h.id);
    else document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
  });
  const signHit = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 24), M.hit); signHit.rotation.x = Math.PI / 2; signHit.position.copy(sign.position); scene.add(signHit);
  hotspots.push({ hit: signHit, accion: "visitanos" });

  /* ---------- tamaño ---------- */
  function resize() {
    const w = sticky.clientWidth, h = sticky.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = camera.aspect < 0.85 ? 68 : camera.aspect < 1.2 ? 58 : 48; camera.updateProjectionMatrix();
    if (composer) composer.setSize(w, h);
  }
  new ResizeObserver(resize).observe(sticky); resize();

  /* ---------- animación ---------- */
  const clock = new THREE.Clock();
  const copper = new THREE.Color(0xc8874f), ink = new THREE.Color(0x111111);
  function update(dt, t) {
    p = progresoScroll();
    pS += (p - pS) * (1 - Math.exp(-dt * 5));
    if (Math.abs(p - pS) < 0.0004) pS = p;
    look.yaw += (look.ty - look.yaw) * (1 - Math.exp(-dt * 4));
    look.pitch += (look.tp - look.pitch) * (1 - Math.exp(-dt * 4));
    colocarCamara(pS);
    door.rotation.y = -1.75 * smooth(0.1, 0.3, pS);
    // palabras del pizarrón se iluminan una por una
    wordMeshes.forEach((w, i) => {
      const k = Math.max(bump(0.8 + i * 0.025, 0.87 + i * 0.025, pS), hover && hover.word === i ? 1 : 0);
      w.material.color.copy(ink).lerp(copper, k); w.material.emissive.copy(copper).multiplyScalar(k * 0.25);
    });
    // vapor
    steam.forEach(s => {
      s.userData.t = (s.userData.t + dt * 0.22) % 1; const u = s.userData.t;
      s.position.set(steamBase.x + Math.sin(t * 1.3 + u * 6) * 0.015 * u, steamBase.y + u * 0.32, steamBase.z + Math.cos(t + u * 5) * 0.012 * u);
      const sc = 0.03 + u * 0.09; s.scale.set(sc, sc, sc); s.material.opacity = Math.sin(u * Math.PI) * 0.32;
    });
    if (rain.visible) {
      const a = rain.geometry.attributes.position.array;
      for (let i = 0; i < NR; i++) {
        let y = a[i * 6 + 1] - rv[i] * dt; if (y < 0) y += 6;
        a[i * 6 + 1] = y; a[i * 6 + 4] = y - RL;
      }
      rain.geometry.attributes.position.needsUpdate = true;
    }
    if (dust.visible) dust.rotation.y = Math.sin(t * 0.05) * 0.05, dust.position.y = Math.sin(t * 0.3) * 0.03;
    actualizarTextos(pS);
  }
  const render = () => (composer ? composer.render() : renderer.render(scene, camera));

  let running = false, visible = true;
  function loop() {
    if (!visible || document.hidden) { running = false; return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    update(dt, clock.elapsedTime); render();
    requestAnimationFrame(loop);
  }
  function start() { if (!running) { running = true; clock.getDelta(); requestAnimationFrame(loop); } }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: "120px" }).observe(tour);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });

  // primer cuadro
  colocarCamara(pS);
  await renderer.compileAsync(scene, camera).catch(() => {});
  update(0.016, 0); render();
  tour.classList.add("tour--ready");
  start();
  // utilidades para pruebas automáticas
  window.__tour = {
    progreso: () => pS,
    fijar: (v, t = 0) => { forzado = v; p = pS = v; update(1 / 30, t); render(); },
    proyectar: (x, y, z) => { const v = V(x, y, z).project(camera); const r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }
  };

  /* ---------- logo pintado en canvas ---------- */
  function drawLogo(c, S) {
    const k = S / 200; c.save(); c.scale(k, k);
    c.fillStyle = "#1f4e5a"; c.beginPath(); c.arc(100, 100, 99, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#e8f2ef"; c.lineWidth = 2.5; c.beginPath(); c.arc(100, 100, 89, 0, Math.PI * 2); c.stroke();
    c.save(); c.translate(100, 56); c.fillStyle = "#fff";
    c.fill(new Path2D("M0 -4 C -6 -17 -19 -21 -26 -17 C -20 -9 -10 -4 0 -4Z")); c.fill(new Path2D("M0 -4 C 6 -17 19 -21 26 -17 C 20 -9 10 -4 0 -4Z"));
    c.beginPath(); c.ellipse(0, 11, 12, 13.5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#1f4e5a"; c.lineWidth = 1.8; c.lineCap = "round"; c.stroke(new Path2D("M-7 4 Q0 9 7 4 M-8.5 11 Q0 16 8.5 11 M-7 18 Q0 22 7 18"));
    c.restore();
    c.fillStyle = "#fff"; c.textAlign = "center";
    c.font = "700 27px Inter"; if ("letterSpacing" in c) c.letterSpacing = "3px"; c.fillText("NUEZ", 101, 115);
    if ("letterSpacing" in c) c.letterSpacing = "2px"; c.fillText("MOSCADA", 101, 144);
    if ("letterSpacing" in c) c.letterSpacing = "0px"; c.font = "600 19px 'Dancing Script'"; c.fillText("Café et boulangerie", 100, 170);
    c.restore();
  }
}

/* ---------- arranque ---------- */
if (tour) {
  // mientras la franja demo y el encabezado tapan la parte de arriba, el primer texto se sube esa altura
  let pend = false;
  const offset = () => { pend = false; tour.style.setProperty("--off", `${Math.max(0, Math.round(tour.getBoundingClientRect().top))}px`); };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(offset); } };
  offset(); addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || params.has("estatico") || !webglOK()) {
    tour.classList.add("tour--static");
  } else {
    main().catch(err => {
      console.warn("Recorrido 3D no disponible:", err);
      tour.classList.add("tour--static");
    });
  }
}
