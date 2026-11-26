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
