/* ═══════════════════════════════════════════════════════════════
 * PropertyVista 3D — Premium Scroll-Driven House Construction
 * Three.js r160  ·  GSAP 3.12 + ScrollTrigger
 * ═══════════════════════════════════════════════════════════════ */

import * as THREE from 'three';

/* ─── Color Palette ─────────────────────────────────────────── */
const C = {
  warmWhite : 0xFFF8F0,
  cream     : 0xFFFDD0,
  salmon    : 0xFA8072,
  black     : 0x1A1A1A,
  cafe      : 0x6F4E37,
  royalBlue : 0x4169E1,
  interior  : 0xFFE4C4,
  concrete  : 0xBCB8AE,
  brick     : 0xB5651D,
  brickDark : 0x8B4513,
  wood      : 0x8B6914,
  woodDark  : 0x654321,
  glass     : 0xCCDDEE,
  grass     : 0x6B8E23,
  ground    : 0x8B7355,
  slate     : 0x4A5568,
  white     : 0xFFFFFF,
  sky1      : 0xDFE9F3,
  sky2      : 0xF5E6D3,
};

/* ─── House Dimensions ──────────────────────────────────────── */
const H = {
  w: 12, d: 8,                        // footprint
  wallH: 3.2, wallT: 0.25,            // wall height & thickness
  foundH: 0.35, foundExtra: 1.0,      // foundation
  doorW: 1.4, doorH: 2.4,             // door
  winW: 1.1, winH: 1.1, winSill: 1.0, // windows
  roofRise: 2.2, roofOver: 0.6,       // roof
};

/* ═══════════════════════════════════════════════════════════════
 * SCENE SETUP
 * ═══════════════════════════════════════════════════════════════ */
const canvas   = document.getElementById('three-canvas');
const scene    = new THREE.Scene();
const clock    = new THREE.Clock();

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
renderer.toneMapping       = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace  = THREE.SRGBColorSpace;

// --- Camera ---
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 200);
camera.position.set(0, 30, 1);
const cameraTarget = new THREE.Vector3(0, 0, 0);

// --- Sky Gradient ---
scene.background = new THREE.Color(C.sky1);
scene.fog = new THREE.FogExp2(C.sky1, 0.012);

// --- Lights ---
const ambient = new THREE.AmbientLight(0xffffff, 0.55);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xFFF5E0, 1.6);
sun.position.set(15, 25, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left   = -20;
sun.shadow.camera.right  =  20;
sun.shadow.camera.top    =  20;
sun.shadow.camera.bottom = -20;
sun.shadow.camera.near   = 1;
sun.shadow.camera.far    = 60;
sun.shadow.bias          = -0.0004;
sun.shadow.normalBias    = 0.02;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xC5D8F0, 0.4);
fill.position.set(-10, 10, -8);
scene.add(fill);

const hemi = new THREE.HemisphereLight(0x87CEEB, 0x556B2F, 0.35);
scene.add(hemi);


/* ═══════════════════════════════════════════════════════════════
 * PROCEDURAL TEXTURES
 * ═══════════════════════════════════════════════════════════════ */
function createBrickTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 256;
  const ctx = cv.getContext('2d');
  const mortar = '#C8BFA9';
  const brickBase = [181, 101, 29];
  const bW = 64, bH = 32, m = 3;

  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, cv.width, cv.height);

  for (let row = 0; row < cv.height / bH; row++) {
    const off = (row % 2) * (bW / 2);
    for (let col = -1; col <= cv.width / bW + 1; col++) {
      const x = col * bW + off + m / 2;
      const y = row * bH + m / 2;
      const r = brickBase[0] + (Math.random() * 30 - 15) | 0;
      const g = brickBase[1] + (Math.random() * 20 - 10) | 0;
      const b = brickBase[2] + (Math.random() * 15 - 7)  | 0;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, bW - m, bH - m);
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createGrassTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#5A7A30';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const g = 80 + Math.random() * 60 | 0;
    ctx.fillStyle = `rgba(${40 + Math.random()*30|0},${g},${20 + Math.random()*20|0},0.6)`;
    ctx.fillRect(x, y, 1 + Math.random() * 2, 1);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

const brickTex = createBrickTexture();
const grassTex = createGrassTexture();

/* ═══════════════════════════════════════════════════════════════
 * MATERIALS
 * ═══════════════════════════════════════════════════════════════ */
const matBrick = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85, metalness: 0.0 });
const matConcrete = new THREE.MeshStandardMaterial({ color: C.concrete, roughness: 0.9 });
const matWallBase = new THREE.MeshStandardMaterial({ map: brickTex.clone(), roughness: 0.82 });
// Royal blue paint — applied during paint phase
const matPainted = new THREE.MeshStandardMaterial({ color: C.royalBlue, roughness: 0.35, metalness: 0.05 });
const matWood = new THREE.MeshStandardMaterial({ color: C.wood, roughness: 0.7, metalness: 0.0 });
const matWoodDark = new THREE.MeshStandardMaterial({ color: C.woodDark, roughness: 0.65 });
const matGlass = new THREE.MeshPhysicalMaterial({
  color: C.glass, transparent: true, opacity: 0.35,
  roughness: 0.05, metalness: 0.1,
  transmission: 0.6, ior: 1.5,
});
const matWindowFrame = new THREE.MeshStandardMaterial({ color: C.white, roughness: 0.4, metalness: 0.1 });
const matRoof = new THREE.MeshStandardMaterial({ color: C.slate, roughness: 0.75, metalness: 0.15 });
const matGrass = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 });
const matInterior = new THREE.MeshStandardMaterial({ color: C.interior, roughness: 0.8 });
const matFloor = new THREE.MeshStandardMaterial({ color: 0xD2B48C, roughness: 0.75 });
const matSteps = new THREE.MeshStandardMaterial({ color: 0xB8AFA0, roughness: 0.8 });


/* ═══════════════════════════════════════════════════════════════
 * HELPER — create box mesh with bottom-pivot
 * ═══════════════════════════════════════════════════════════════ */
function box(w, h, d, mat, castShadow = true) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);            // pivot at bottom
  const m = new THREE.Mesh(g, mat);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

function boxCentered(w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}


/* ═══════════════════════════════════════════════════════════════
 * GROUND
 * ═══════════════════════════════════════════════════════════════ */
const groundGeo = new THREE.PlaneGeometry(80, 80);
const ground = new THREE.Mesh(groundGeo, matGrass);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Driveway / path
const pathGeo = new THREE.PlaneGeometry(3, 12);
const pathMat = new THREE.MeshStandardMaterial({ color: 0xA89888, roughness: 0.9 });
const path = new THREE.Mesh(pathGeo, pathMat);
path.rotation.x = -Math.PI / 2;
path.position.set(0, 0.01, H.d / 2 + 6);
path.receiveShadow = true;
scene.add(path);


/* ═══════════════════════════════════════════════════════════════
 * HOUSE GROUP — all parts stored for animation
 * ═══════════════════════════════════════════════════════════════ */
const houseGroup = new THREE.Group();
scene.add(houseGroup);

const parts = {
  foundation: { group: new THREE.Group(), meshes: [] },
  walls:      { group: new THREE.Group(), meshes: [], materials: [] },
  doors:      { group: new THREE.Group(), meshes: [] },
  windows:    { group: new THREE.Group(), meshes: [] },
  roof:       { group: new THREE.Group(), meshes: [] },
  interior:   { group: new THREE.Group(), meshes: [] },
  furniture:  { group: new THREE.Group(), items: {} },
};
Object.values(parts).forEach(p => houseGroup.add(p.group));


/* ── 1. Foundation ──────────────────────────────────────────── */
(function buildFoundation() {
  const g = parts.foundation;

  // Main slab
  const slab = box(H.w + H.foundExtra, H.foundH, H.d + H.foundExtra, matConcrete);
  slab.position.set(0, 0, 0);
  g.group.add(slab);
  g.meshes.push(slab);

  // Foundation brick courses (3 rows around perimeter)
  const brickW = 0.8, brickH = 0.2, brickD = 0.3;
  const rows = 3;
  const hw = H.w / 2 + 0.1, hd = H.d / 2 + 0.1;

  for (let row = 0; row < rows; row++) {
    const y = H.foundH + row * brickH;
    const offset = (row % 2) * (brickW / 2);

    // Front & back
    for (let x = -hw; x < hw; x += brickW) {
      const fbrick1 = box(brickW - 0.04, brickH, brickD, matBrick, false);
      fbrick1.position.set(x + offset + brickW / 2, y, hd);
      g.group.add(fbrick1); g.meshes.push(fbrick1);

      const fbrick2 = box(brickW - 0.04, brickH, brickD, matBrick, false);
      fbrick2.position.set(x + offset + brickW / 2, y, -hd);
      g.group.add(fbrick2); g.meshes.push(fbrick2);
    }
    // Left & right (shorter to avoid corners overlap)
    for (let z = -hd + brickD; z < hd - brickD; z += brickW) {
      const sbrick1 = box(brickD, brickH, brickW - 0.04, matBrick, false);
      sbrick1.position.set(-hw, y, z + offset + brickW / 2);
      g.group.add(sbrick1); g.meshes.push(sbrick1);

      const sbrick2 = box(brickD, brickH, brickW - 0.04, matBrick, false);
      sbrick2.position.set(hw, y, z + offset + brickW / 2);
      g.group.add(sbrick2); g.meshes.push(sbrick2);
    }
  }

  // Steps at front door
  for (let i = 0; i < 3; i++) {
    const step = box(2.0 + i * 0.3, 0.12, 0.35, matSteps);
    step.position.set(0, i * 0.12, H.d / 2 + 0.5 + i * 0.35);
    g.group.add(step); g.meshes.push(step);
  }

  // Start invisible
  g.meshes.forEach(m => { m.scale.set(0, 0, 0); });
})();


/* ── 2. Walls ───────────────────────────────────────────────── */
(function buildWalls() {
  const g = parts.walls;
  const hw = H.w / 2, hd = H.d / 2;
  const baseY = H.foundH + 0.6;   // above foundation bricks

  // Clone material for each wall so paint can be applied individually
  function wallMat() {
    const m = matWallBase.clone();
    m.map = brickTex.clone();
    m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping;
    g.materials.push(m);
    return m;
  }

  // ── Front wall (z = +hd) ──
  // Left of door
  const frontL = box(hw - H.doorW / 2, H.wallH, H.wallT, wallMat());
  frontL.position.set(-(hw - (hw - H.doorW / 2) / 2), baseY, hd);
  g.group.add(frontL); g.meshes.push(frontL);

  // Right of door
  const frontR = box(hw - H.doorW / 2, H.wallH, H.wallT, wallMat());
  frontR.position.set(hw - (hw - H.doorW / 2) / 2, baseY, hd);
  g.group.add(frontR); g.meshes.push(frontR);

  // Above door
  const frontAbove = box(H.doorW + 0.2, H.wallH - H.doorH, H.wallT, wallMat());
  frontAbove.position.set(0, baseY + H.doorH, hd);
  g.group.add(frontAbove); g.meshes.push(frontAbove);

  // ── Back wall (z = -hd) ── (solid)
  const back = box(H.w, H.wallH, H.wallT, wallMat());
  back.position.set(0, baseY, -hd);
  g.group.add(back); g.meshes.push(back);

  // ── Left wall (x = -hw) ──
  const left = box(H.wallT, H.wallH, H.d, wallMat());
  left.position.set(-hw, baseY, 0);
  g.group.add(left); g.meshes.push(left);

  // ── Right wall (x = +hw) ──
  const right = box(H.wallT, H.wallH, H.d, wallMat());
  right.position.set(hw, baseY, 0);
  g.group.add(right); g.meshes.push(right);

  // Start collapsed
  g.meshes.forEach(m => { m.scale.y = 0; });
})();


/* ── 3. Doors ───────────────────────────────────────────────── */
(function buildDoors() {
  const g = parts.doors;
  const hd = H.d / 2;
  const baseY = H.foundH + 0.6;

  // Door frame
  const frameT = 0.08, frameW = 0.12;
  const frameGroup = new THREE.Group();

  // Left jamb
  const lj = boxCentered(frameW, H.doorH, frameT, matWoodDark);
  lj.position.set(-H.doorW / 2, baseY + H.doorH / 2, hd + H.wallT / 2 + 0.01);
  frameGroup.add(lj);

  // Right jamb
  const rj = boxCentered(frameW, H.doorH, frameT, matWoodDark);
  rj.position.set(H.doorW / 2, baseY + H.doorH / 2, hd + H.wallT / 2 + 0.01);
  frameGroup.add(rj);

  // Header
  const hdr = boxCentered(H.doorW + frameW * 2, frameW, frameT, matWoodDark);
  hdr.position.set(0, baseY + H.doorH + frameW / 2, hd + H.wallT / 2 + 0.01);
  frameGroup.add(hdr);

  g.group.add(frameGroup);
  g.meshes.push(frameGroup);

  // Door panel (hinged left)
  const doorPanel = box(H.doorW - 0.05, H.doorH - 0.05, 0.06, matWood);
  doorPanel.position.set(-H.doorW / 2 + 0.025, baseY, hd + H.wallT / 2 + 0.01);
  // Shift geometry pivot to left edge for swing
  doorPanel.geometry.translate(H.doorW / 2 - 0.05, 0, 0);
  g.group.add(doorPanel);
  g.meshes.push(doorPanel);

  // Door knob
  const knobGeo = new THREE.SphereGeometry(0.04, 12, 12);
  const knobMat = new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 0.8, roughness: 0.2 });
  const knob = new THREE.Mesh(knobGeo, knobMat);
  knob.position.set(H.doorW / 2 - 0.15, baseY + H.doorH / 2, hd + H.wallT / 2 + 0.07);
  g.group.add(knob);
  g.meshes.push(knob);

  // Start invisible
  g.meshes.forEach(m => {
    if (m.scale) m.scale.set(0, 0, 0);
    if (m.material) m.material.transparent = true;
  });
})();


/* ── 4. Windows ─────────────────────────────────────────────── */
(function buildWindows() {
  const g = parts.windows;
  const hw = H.w / 2, hd = H.d / 2;
  const baseY = H.foundH + 0.6;

  function createWindow(px, py, pz, rotY) {
    const wg = new THREE.Group();
    wg.position.set(px, py, pz);
    wg.rotation.y = rotY || 0;

    const fT = 0.06, fW = 0.08;
    const fw = H.winW, fh = H.winH;

    // Frame pieces
    const top = boxCentered(fw + fW * 2, fW, fT, matWindowFrame);
    top.position.set(0, fh / 2 + fW / 2, 0);
    wg.add(top);

    const bot = boxCentered(fw + fW * 2, fW, fT, matWindowFrame);
    bot.position.set(0, -fh / 2 - fW / 2, 0);
    wg.add(bot);

    const left = boxCentered(fW, fh, fT, matWindowFrame);
    left.position.set(-fw / 2 - fW / 2, 0, 0);
    wg.add(left);

    const right = boxCentered(fW, fh, fT, matWindowFrame);
    right.position.set(fw / 2 + fW / 2, 0, 0);
    wg.add(right);

    // Cross divider
    const crossV = boxCentered(0.04, fh, fT, matWindowFrame);
    wg.add(crossV);
    const crossH = boxCentered(fw, 0.04, fT, matWindowFrame);
    wg.add(crossH);

    // Glass
    const glass = boxCentered(fw, fh, 0.02, matGlass);
    glass.position.z = -0.02;
    wg.add(glass);

    // Window sill
    const sill = boxCentered(fw + 0.2, 0.06, 0.15, matConcrete);
    sill.position.set(0, -fh / 2 - fW - 0.03, 0.06);
    wg.add(sill);

    g.group.add(wg);
    g.meshes.push(wg);

    wg.scale.set(0, 0, 0);
    return wg;
  }

  const wy = baseY + H.winSill + H.winH / 2;

  // Front wall windows
  createWindow(-3.5, wy, hd + H.wallT / 2 + 0.01, 0);
  createWindow(3.5, wy, hd + H.wallT / 2 + 0.01, 0);

  // Left wall windows
  createWindow(-hw - H.wallT / 2 - 0.01, wy, -1.5, Math.PI / 2);
  createWindow(-hw - H.wallT / 2 - 0.01, wy, 2.0, Math.PI / 2);

  // Right wall windows
  createWindow(hw + H.wallT / 2 + 0.01, wy, -1.5, -Math.PI / 2);
  createWindow(hw + H.wallT / 2 + 0.01, wy, 2.0, -Math.PI / 2);

  // Back wall window
  createWindow(0, wy, -hd - H.wallT / 2 - 0.01, Math.PI);
})();


/* ── 5. Roof ────────────────────────────────────────────────── */
(function buildRoof() {
  const g = parts.roof;
  const hw = H.w / 2 + H.roofOver;
  const hd = H.d / 2 + H.roofOver;
  const roofBase = H.foundH + 0.6 + H.wallH;
  const roofLen = Math.sqrt((hw) ** 2 + H.roofRise ** 2);
  const roofAngle = Math.atan2(H.roofRise, hw);

  // Left slope
  const leftRoof = boxCentered(roofLen + 0.3, 0.12, H.d + H.roofOver * 2 + 0.4, matRoof);
  leftRoof.position.set(-hw / 2, roofBase + H.roofRise / 2, 0);
  leftRoof.rotation.z = roofAngle;
  g.group.add(leftRoof); g.meshes.push(leftRoof);

  // Right slope
  const rightRoof = boxCentered(roofLen + 0.3, 0.12, H.d + H.roofOver * 2 + 0.4, matRoof);
  rightRoof.position.set(hw / 2, roofBase + H.roofRise / 2, 0);
  rightRoof.rotation.z = -roofAngle;
  g.group.add(rightRoof); g.meshes.push(rightRoof);

  // Gable triangles (front & back)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-hw, 0);
  gableShape.lineTo(0, H.roofRise);
  gableShape.lineTo(hw, 0);
  gableShape.lineTo(-hw, 0);

  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: H.wallT, bevelEnabled: false });
  const frontGable = new THREE.Mesh(gableGeo, matWallBase.clone());
  frontGable.position.set(0, roofBase, hd - H.roofOver);
  frontGable.castShadow = true;
  g.group.add(frontGable); g.meshes.push(frontGable);
  parts.walls.materials.push(frontGable.material);

  const backGable = new THREE.Mesh(gableGeo.clone(), matWallBase.clone());
  backGable.position.set(0, roofBase, -hd + H.roofOver - H.wallT);
  backGable.castShadow = true;
  g.group.add(backGable); g.meshes.push(backGable);
  parts.walls.materials.push(backGable.material);

  // Ridge beam
  const ridge = boxCentered(0.1, 0.1, H.d + H.roofOver * 2 + 0.4, matWoodDark);
  ridge.position.set(0, roofBase + H.roofRise + 0.06, 0);
  g.group.add(ridge); g.meshes.push(ridge);

  // Chimney
  const chimney = box(0.6, 1.5, 0.6, matBrick);
  chimney.position.set(hw / 2 - 1, roofBase + H.roofRise * 0.4, -1);
  g.group.add(chimney); g.meshes.push(chimney);

  // Start invisible
  g.meshes.forEach(m => { m.scale.set(0, 0, 0); });
})();


/* ── 6. Interior ────────────────────────────────────────────── */
(function buildInterior() {
  const g = parts.interior;
  const hw = H.w / 2 - H.wallT;
  const hd = H.d / 2 - H.wallT;
  const baseY = H.foundH + 0.6;

  // Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(H.w, H.d),
    matFloor
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = baseY + 0.01;
  floor.receiveShadow = true;
  g.group.add(floor); g.meshes.push(floor);

  // Divider wall (separates living room from bedroom)
  const divider = box(H.wallT, H.wallH * 0.9, H.d * 0.4, matInterior);
  divider.position.set(1, baseY, -hd + H.d * 0.2);
  g.group.add(divider); g.meshes.push(divider);

  // Kitchen back wall section
  const kitchenWall = box(H.d * 0.35, H.wallH * 0.9, H.wallT, matInterior);
  kitchenWall.position.set(-hw + H.d * 0.175, baseY, -0.5);
  g.group.add(kitchenWall); g.meshes.push(kitchenWall);

  // Start invisible
  g.meshes.forEach(m => { m.visible = false; });
})();


/* ── 7. Furniture (quiz-driven) ─────────────────────────────── */
(function buildFurniture() {
  const g = parts.furniture;
  const baseY = H.foundH + 0.6;
  const hw = H.w / 2 - H.wallT;
  const hd = H.d / 2 - H.wallT;

  // Sofa (living room — front-left area)
  const sofaGroup = new THREE.Group();
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x8B4513, roughness: 0.8 });
  const sofaCushion = new THREE.MeshStandardMaterial({ color: C.salmon, roughness: 0.9 });
  // Base
  const sofaBase = boxCentered(2.0, 0.35, 0.8, sofaMat);
  sofaBase.position.set(0, 0.175, 0);
  sofaGroup.add(sofaBase);
  // Back
  const sofaBack = boxCentered(2.0, 0.5, 0.15, sofaMat);
  sofaBack.position.set(0, 0.6, -0.325);
  sofaGroup.add(sofaBack);
  // Cushions
  const c1 = boxCentered(0.9, 0.12, 0.6, sofaCushion);
  c1.position.set(-0.47, 0.41, 0.05);
  sofaGroup.add(c1);
  const c2 = boxCentered(0.9, 0.12, 0.6, sofaCushion);
  c2.position.set(0.47, 0.41, 0.05);
  sofaGroup.add(c2);
  // Arm rests
  const armL = boxCentered(0.12, 0.4, 0.8, sofaMat);
  armL.position.set(-1.06, 0.35, 0);
  sofaGroup.add(armL);
  const armR = boxCentered(0.12, 0.4, 0.8, sofaMat);
  armR.position.set(1.06, 0.35, 0);
  sofaGroup.add(armR);

  sofaGroup.position.set(-2.5, baseY, 2);
  sofaGroup.rotation.y = Math.PI;
  sofaGroup.scale.set(0, 0, 0);
  g.group.add(sofaGroup);
  g.items.sofa = sofaGroup;

  // Bed (bedroom — back-right area)
  const bedGroup = new THREE.Group();
  const bedFrame = new THREE.MeshStandardMaterial({ color: C.woodDark, roughness: 0.7 });
  const bedSheet = new THREE.MeshStandardMaterial({ color: C.cream, roughness: 0.9 });
  const bedPillow = new THREE.MeshStandardMaterial({ color: C.white, roughness: 0.95 });

  const frame = boxCentered(1.8, 0.3, 2.2, bedFrame);
  frame.position.set(0, 0.15, 0);
  bedGroup.add(frame);
  const mattress = boxCentered(1.7, 0.2, 2.1, bedSheet);
  mattress.position.set(0, 0.4, 0);
  bedGroup.add(mattress);
  const headboard = boxCentered(1.8, 0.8, 0.08, bedFrame);
  headboard.position.set(0, 0.7, -1.04);
  bedGroup.add(headboard);
  const pil1 = boxCentered(0.5, 0.1, 0.35, bedPillow);
  pil1.position.set(-0.35, 0.55, -0.7);
  bedGroup.add(pil1);
  const pil2 = boxCentered(0.5, 0.1, 0.35, bedPillow);
  pil2.position.set(0.35, 0.55, -0.7);
  bedGroup.add(pil2);

  bedGroup.position.set(3.5, baseY, -2);
  bedGroup.scale.set(0, 0, 0);
  g.group.add(bedGroup);
  g.items.bed = bedGroup;

  // Kitchen counter (back-left area)
  const kitchenGroup = new THREE.Group();
  const counterMat = new THREE.MeshStandardMaterial({ color: 0xE8E0D4, roughness: 0.5, metalness: 0.1 });
  const cabinetMat = new THREE.MeshStandardMaterial({ color: C.cafe, roughness: 0.7 });

  const counter = boxCentered(2.5, 0.08, 0.6, counterMat);
  counter.position.set(0, 0.9, 0);
  kitchenGroup.add(counter);
  const cabinet = boxCentered(2.5, 0.85, 0.55, cabinetMat);
  cabinet.position.set(0, 0.425, 0);
  kitchenGroup.add(cabinet);
  // Sink (small recessed box)
  const sink = boxCentered(0.4, 0.04, 0.35, new THREE.MeshStandardMaterial({ color: 0xC0C0C0, metalness: 0.6, roughness: 0.3 }));
  sink.position.set(0.5, 0.95, 0);
  kitchenGroup.add(sink);

  kitchenGroup.position.set(-4, baseY, -2.5);
  kitchenGroup.rotation.y = Math.PI / 2;
  kitchenGroup.scale.set(0, 0, 0);
  g.group.add(kitchenGroup);
  g.items.kitchen = kitchenGroup;

  // Dining table (center area)
  const diningGroup = new THREE.Group();
  const tableMat = new THREE.MeshStandardMaterial({ color: C.wood, roughness: 0.6 });
  const tableTop = boxCentered(1.4, 0.06, 0.8, tableMat);
  tableTop.position.set(0, 0.75, 0);
  diningGroup.add(tableTop);
  // Legs
  for (const [lx, lz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]]) {
    const leg = boxCentered(0.06, 0.74, 0.06, tableMat);
    leg.position.set(lx, 0.37, lz);
    diningGroup.add(leg);
  }
  // Chairs
  const chairMat = new THREE.MeshStandardMaterial({ color: C.cafe, roughness: 0.75 });
  for (const [cx, cz, cr] of [[-0.8, 0, Math.PI / 2], [0.8, 0, -Math.PI / 2], [0, -0.6, 0], [0, 0.6, Math.PI]]) {
    const chairSeat = boxCentered(0.4, 0.04, 0.4, chairMat);
    chairSeat.position.set(cx, 0.45, cz);
    diningGroup.add(chairSeat);
    const chairBack = boxCentered(0.4, 0.4, 0.04, chairMat);
    chairBack.position.set(
      cx + Math.sin(cr) * -0.18,
      0.69,
      cz + Math.cos(cr) * -0.18
    );
    chairBack.rotation.y = cr;
    diningGroup.add(chairBack);
  }

  diningGroup.position.set(-1.5, baseY, 0.5);
  diningGroup.scale.set(0, 0, 0);
  g.group.add(diningGroup);
  g.items.dining = diningGroup;

  // Bathroom fixtures (back-right corner)
  const bathGroup = new THREE.Group();
  const porcelain = new THREE.MeshStandardMaterial({ color: C.white, roughness: 0.3, metalness: 0.05 });

  // Bathtub
  const tub = boxCentered(1.6, 0.5, 0.7, porcelain);
  tub.position.set(0, 0.25, 0);
  bathGroup.add(tub);
  // Inner (darker = water)
  const inner = boxCentered(1.4, 0.35, 0.55, new THREE.MeshStandardMaterial({ color: 0xD0E8F0, roughness: 0.1 }));
  inner.position.set(0, 0.33, 0);
  bathGroup.add(inner);

  bathGroup.position.set(3.5, baseY, 1.5);
  bathGroup.rotation.y = Math.PI / 2;
  bathGroup.scale.set(0, 0, 0);
  g.group.add(bathGroup);
  g.items.bath = bathGroup;
})();


/* ═══════════════════════════════════════════════════════════════
 * SCROLL ANIMATIONS — GSAP + ScrollTrigger
 * ═══════════════════════════════════════════════════════════════ */
gsap.registerPlugin(ScrollTrigger);

// ── Phase badge helper ────────────────────────────────────────
const phaseOverlay = document.getElementById('phase-overlay');
const phaseBadge   = document.getElementById('phase-badge');
const phaseNum     = phaseBadge.querySelector('.phase-number');
const phaseTitle   = phaseBadge.querySelector('.phase-title');

function setPhase(num, title) {
  phaseNum.textContent   = typeof num === 'number' ? String(num).padStart(2, '0') : num;
  phaseTitle.textContent = title;
}

// ── Master construction timeline ──────────────────────────────
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '#construction-section',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.2,
    onEnter: () => phaseOverlay.classList.add('visible'),
    onLeave: () => phaseOverlay.classList.remove('visible'),
    onEnterBack: () => phaseOverlay.classList.add('visible'),
    onLeaveBack: () => phaseOverlay.classList.remove('visible'),
  }
});

// ── Phase 1: Foundation (0 – 0.18) ────────────────────────────
tl.call(() => setPhase(1, 'Laying the Foundation'), [], 0);

// Camera: drop from above to 3/4 angle
tl.to(camera.position, { x: 18, y: 16, z: 18, duration: 0.18, ease: 'power2.inOut' }, 0);
tl.to(cameraTarget, { x: 0, y: 0.5, z: 0, duration: 0.18 }, 0);

// Foundation slab
tl.to(parts.foundation.meshes[0].scale, { x: 1, y: 1, z: 1, duration: 0.03, ease: 'back.out(1.4)' }, 0.01);

// Foundation bricks stagger
const foundBricks = parts.foundation.meshes.slice(1);
tl.to(foundBricks.map(m => m.scale), {
  x: 1, y: 1, z: 1,
  duration: 0.01,
  stagger: { each: 0.0003, from: 'start' },
  ease: 'back.out(1.2)',
}, 0.04);

// ── Phase 2: Walls (0.18 – 0.40) ─────────────────────────────
tl.call(() => setPhase(2, 'Building the Walls'), [], 0.18);

// Camera: move to closer 3/4
tl.to(camera.position, { x: 14, y: 10, z: 16, duration: 0.22, ease: 'power2.inOut' }, 0.18);
tl.to(cameraTarget, { x: 0, y: 2, z: 0, duration: 0.22 }, 0.18);

// Walls grow up with stagger
parts.walls.meshes.forEach((wall, i) => {
  tl.to(wall.scale, { y: 1, duration: 0.04, ease: 'power3.out' }, 0.20 + i * 0.03);
});

// ── Phase 3: Doors (0.40 – 0.55) ─────────────────────────────
tl.call(() => setPhase(3, 'Installing Doors'), [], 0.40);

// Camera: eye-level front view
tl.to(camera.position, { x: 2, y: 3.5, z: 15, duration: 0.15, ease: 'power2.inOut' }, 0.40);
tl.to(cameraTarget, { x: 0, y: 2, z: 4, duration: 0.15 }, 0.40);

// Door frame appears
tl.to(parts.doors.meshes[0].scale, { x: 1, y: 1, z: 1, duration: 0.03, ease: 'back.out(1.5)' }, 0.44);
// Door panel appears and swings slightly
tl.to(parts.doors.meshes[1].scale, { x: 1, y: 1, z: 1, duration: 0.04, ease: 'power2.out' }, 0.46);
tl.to(parts.doors.meshes[1].rotation, { y: -0.3, duration: 0.04, ease: 'power2.out' }, 0.48);
// Door knob
tl.to(parts.doors.meshes[2].scale, { x: 1, y: 1, z: 1, duration: 0.02 }, 0.49);

// ── Phase 4: Windows (0.55 – 0.72) ───────────────────────────
tl.call(() => setPhase(4, 'Adding Windows'), [], 0.55);

// Camera: orbit to side
tl.to(camera.position, { x: -16, y: 7, z: 10, duration: 0.17, ease: 'power2.inOut' }, 0.55);
tl.to(cameraTarget, { x: -3, y: 2.5, z: 0, duration: 0.17 }, 0.55);

// Windows pop in
parts.windows.meshes.forEach((win, i) => {
  tl.to(win.scale, { x: 1, y: 1, z: 1, duration: 0.02, ease: 'back.out(2)' }, 0.58 + i * 0.015);
});

// ── Phase 5: Paint (0.72 – 0.88) ─────────────────────────────
tl.call(() => setPhase(5, 'Applying the Paint'), [], 0.72);

// Camera: pull back for full view
tl.to(camera.position, { x: 18, y: 12, z: 18, duration: 0.16, ease: 'power2.inOut' }, 0.72);
tl.to(cameraTarget, { x: 0, y: 2, z: 0, duration: 0.16 }, 0.72);

// Paint transition — lerp wall materials to royal blue
const paintTarget = new THREE.Color(C.royalBlue);
const brickColor  = new THREE.Color(C.brick);

tl.to({}, {
  duration: 0.12,
  onUpdate: function () {
    const p = this.progress();
    parts.walls.materials.forEach(mat => {
      mat.color.copy(brickColor).lerp(paintTarget, p);
      mat.map = null;
      mat.roughness = 0.82 - p * 0.45;
      mat.metalness = p * 0.05;
      mat.needsUpdate = true;
    });
  }
}, 0.74);

// ── Roof appears at end of construction (0.88 – 1.0) ─────────
tl.call(() => setPhase('✓', 'Construction Complete'), [], 0.88);

// Camera: elevated angle
tl.to(camera.position, { x: 10, y: 16, z: 14, duration: 0.12, ease: 'power2.inOut' }, 0.88);
tl.to(cameraTarget, { x: 0, y: 3, z: 0, duration: 0.12 }, 0.88);

// Roof pieces descend
parts.roof.meshes.forEach((m, i) => {
  tl.to(m.scale, { x: 1, y: 1, z: 1, duration: 0.03, ease: 'back.out(1.3)' }, 0.90 + i * 0.015);
});


/* ── Helicopter View ───────────────────────────────────────────
 * Camera orbits 360° around the completed house.
 * ──────────────────────────────────────────────────────────── */
gsap.to({}, {
  scrollTrigger: {
    trigger: '#helicopter-section',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.5,
  },
  duration: 1,
  onUpdate: function () {
    const p = this.progress();
    const angle = p * Math.PI * 2;
    const radius = 22;
    camera.position.x = Math.sin(angle) * radius;
    camera.position.z = Math.cos(angle) * radius;
    camera.position.y = 14 + Math.sin(p * Math.PI) * 4;
    cameraTarget.set(0, 2, 0);
  }
});


/* ── Interior 360° View ────────────────────────────────────────
 * Camera moves inside and rotates to show all rooms.
 * ──────────────────────────────────────────────────────────── */
gsap.to({}, {
  scrollTrigger: {
    trigger: '#interior-section',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.5,
    onEnter: () => {
      parts.interior.meshes.forEach(m => { m.visible = true; });
      // Make exterior walls slightly transparent for interior view
      parts.walls.meshes.forEach(m => {
        if (m.material) { m.material.transparent = true; m.material.opacity = 0.25; }
      });
      parts.roof.meshes.forEach(m => {
        if (m.material) { m.material.transparent = true; m.material.opacity = 0.2; }
      });
    },
    onLeaveBack: () => {
      parts.walls.meshes.forEach(m => {
        if (m.material) { m.material.opacity = 1; m.material.transparent = false; }
      });
      parts.roof.meshes.forEach(m => {
        if (m.material) { m.material.opacity = 1; m.material.transparent = false; }
      });
    }
  },
  duration: 1,
  onUpdate: function () {
    const p = this.progress();
    const angle = p * Math.PI * 2;
    const radius = 3;
    camera.position.x = Math.sin(angle) * radius * 0.5;
    camera.position.z = Math.cos(angle) * radius * 0.5;
    camera.position.y = H.foundH + 0.6 + 1.6;
    cameraTarget.set(
      Math.sin(angle + Math.PI * 0.3) * 4,
      H.foundH + 0.6 + 1.5,
      Math.cos(angle + Math.PI * 0.3) * 4
    );
  }
});


/* ── Pull-back / Return to top-down ────────────────────────── */
gsap.to({}, {
  scrollTrigger: {
    trigger: '#pullback-section',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    onEnter: () => {
      // Restore wall opacity
      parts.walls.meshes.forEach(m => {
        if (m.material) { m.material.opacity = 1; m.material.transparent = false; }
      });
      parts.roof.meshes.forEach(m => {
        if (m.material) { m.material.opacity = 1; m.material.transparent = false; }
      });
    }
  },
  duration: 1,
  onUpdate: function () {
    const p = this.progress();
    // Smooth pull-back to top-down view
    camera.position.x = THREE.MathUtils.lerp(0, 0, p);
    camera.position.y = THREE.MathUtils.lerp(3, 28, p);
    camera.position.z = THREE.MathUtils.lerp(0, 2, p);
    cameraTarget.set(0, 0, 0);
  }
});


/* ── Quiz Section — position camera inside house ───────────── */
ScrollTrigger.create({
  trigger: '#quiz-section',
  start: 'top 80%',
  onEnter: () => {
    canvas.classList.add('split-view');
    // Interior visible
    parts.interior.meshes.forEach(m => { m.visible = true; });
    parts.walls.meshes.forEach(m => {
      if (m.material) { m.material.transparent = true; m.material.opacity = 0.2; }
    });
    parts.roof.meshes.forEach(m => {
      if (m.material) { m.material.transparent = true; m.material.opacity = 0.15; }
    });
    // Position camera inside
    gsap.to(camera.position, { x: -1, y: H.foundH + 0.6 + 2, z: 2, duration: 1.2, ease: 'power2.inOut' });
    gsap.to(cameraTarget, { x: 2, y: H.foundH + 0.6 + 1.5, z: -1, duration: 1.2, ease: 'power2.inOut' });
  },
  onLeaveBack: () => {
    canvas.classList.remove('split-view');
    parts.walls.meshes.forEach(m => {
      if (m.material) { m.material.opacity = 1; m.material.transparent = false; }
    });
    parts.roof.meshes.forEach(m => {
      if (m.material) { m.material.opacity = 1; m.material.transparent = false; }
    });
  }
});


/* ═══════════════════════════════════════════════════════════════
 * QUIZ SYSTEM
 * ═══════════════════════════════════════════════════════════════ */
const QUIZ_STORAGE_KEY = 'propertyvista-quiz-responses';

const quizQuestions = [
  {
    id: 1,
    question: 'What is your budget?',
    options: ['Under $200K', '$200K – $500K', '$500K – $1M', 'Above $1M'],
    furnitureKey: 'sofa',
    furnitureLabel: 'Living-room sofa',
  },
  {
    id: 2,
    question: 'What type of house do you want?',
    options: ['Modern Apartment', 'Classic Villa', 'Cozy Townhouse', 'Luxury Penthouse'],
    furnitureKey: 'bed',
    furnitureLabel: 'Bedroom bed',
  },
  {
    id: 3,
    question: 'How many floors do you want?',
    options: ['1 Floor (Single Story)', '2 Floors (Double Story)', '3 Floors (Triplex)', 'Custom Multi-Level'],
    furnitureKey: 'kitchen',
    furnitureLabel: 'Kitchen counter & sink',
  },
  {
    id: 4,
    question: "What's your preferred location?",
    options: ['Urban Downtown', 'Suburban Neighborhood', 'Countryside Retreat', 'Beachfront Property'],
    furnitureKey: 'dining',
    furnitureLabel: 'Dining table & chairs',
  },
  {
    id: 5,
    question: 'What interior style appeals to you most?',
    options: ['Modern Minimalist', 'Classic Elegant', 'Rustic Charm', 'Contemporary Bold'],
    furnitureKey: 'bath',
    furnitureLabel: 'Bathroom fixtures',
  },
];

let currentQ = 0;
const answers = [];
const quizContainer = document.getElementById('quiz-container');
const quizResults   = document.getElementById('quiz-results');
const resultsList   = document.getElementById('results-list');

function renderQuiz() {
  quizContainer.innerHTML = '';

  // Progress dots
  const prog = document.createElement('div');
  prog.className = 'quiz-progress';
  quizQuestions.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'quiz-progress-dot';
    if (i < currentQ) dot.classList.add('completed');
    if (i === currentQ) dot.classList.add('active');
    prog.appendChild(dot);
  });
  quizContainer.appendChild(prog);

  if (currentQ >= quizQuestions.length) {
    showResults();
    return;
  }

  const q = quizQuestions[currentQ];
  const div = document.createElement('div');
  div.className = 'quiz-question';

  div.innerHTML = `
    <p class="quiz-q-number">Question ${q.id} of ${quizQuestions.length}</p>
    <h4>${q.question}</h4>
    <div class="quiz-options">
      ${q.options.map(opt => `<button class="quiz-option" data-answer="${opt}">${opt}</button>`).join('')}
    </div>
  `;

  quizContainer.appendChild(div);

  div.querySelectorAll('.quiz-option').forEach(btn => {
    btn.addEventListener('click', () => handleAnswer(btn.dataset.answer, q));
  });
}

function handleAnswer(answer, q) {
  answers.push({ questionId: q.id, question: q.question, answer });

  // Add furniture
  const fItem = parts.furniture.items[q.furnitureKey];
  if (fItem) {
    gsap.to(fItem.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'back.out(1.5)' });

    // Gently move camera to look at the new furniture
    gsap.to(cameraTarget, {
      x: fItem.position.x,
      y: fItem.position.y + 0.5,
      z: fItem.position.z,
      duration: 0.8,
      ease: 'power2.inOut',
    });
  }

  currentQ++;
  setTimeout(renderQuiz, 300);
}

function showResults() {
  quizContainer.classList.add('hidden');
  quizResults.classList.remove('hidden');

  resultsList.innerHTML = answers.map(a =>
    `<li><span>${a.question}</span> <strong>${a.answer}</strong></li>`
  ).join('');

  // Save to localStorage
  const existing = JSON.parse(localStorage.getItem(QUIZ_STORAGE_KEY) || '[]');
  existing.push({ timestamp: new Date().toISOString(), answers });
  localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(existing));
}

document.getElementById('quiz-restart')?.addEventListener('click', () => {
  currentQ = 0;
  answers.length = 0;
  quizResults.classList.add('hidden');
  quizContainer.classList.remove('hidden');

  // Hide furniture
  Object.values(parts.furniture.items).forEach(item => {
    gsap.to(item.scale, { x: 0, y: 0, z: 0, duration: 0.4 });
  });

  renderQuiz();
});

// Initialize quiz
renderQuiz();


/* ═══════════════════════════════════════════════════════════════
 * ANIMATION LOOP
 * ═══════════════════════════════════════════════════════════════ */
function onResize() {
  const w = canvas.classList.contains('split-view') ? window.innerWidth * 0.55 : window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
window.addEventListener('resize', onResize);

// Observe canvas class changes for split view resize
const resizeObserver = new MutationObserver(() => onResize());
resizeObserver.observe(canvas, { attributes: true, attributeFilter: ['class'] });

function animate() {
  requestAnimationFrame(animate);
  camera.lookAt(cameraTarget);
  renderer.render(scene, camera);
}
animate();


/* ═══════════════════════════════════════════════════════════════
 * LOADER
 * ═══════════════════════════════════════════════════════════════ */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 2200);
});
