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
