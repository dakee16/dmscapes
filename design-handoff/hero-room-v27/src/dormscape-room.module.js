// dormscape walk-in room — editable ES module source (three.js r187).
// The ready-to-use build is ../dormscape-room.js (three.js bundled, no imports needed).
// To use THIS file directly in a browser, add an import map before it:
//   <script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js","three/examples/jsm/":"https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"}}</script>
//   <script type="module">import { mount } from './src/dormscape-room.module.js'; /* ... */</script>
// Rebuild the bundle: npx esbuild src/dormscape-room.module.js --bundle --minify --format=iife --outfile=dormscape-room.js

// dormscape hero v2 — eye-level walk-in, cinematic light, day/night switch
// v24 (dormscape, Dec 8): the holidays (opts.holiday): a tree between the left bed and the fridge with baubles, its own
//   lights and a star, presents under it, a wreath in the window, a Santa hat on the right bed's pillow, the string
//   lights in colour, and snow: falling outside the window, on the trees, roofs and ground of the view, and drifted on the
//   sill. Off without the option, so one flag in the page takes it all down after the season.
// v25 (dormscape, Dec 8): realistic snow: a photographed snowy courtyard as the view (opts.holiday = { day, night } image
//   URLs), set 9 m out, and 3,600 flakes of true size between it and the glass, in wind gusts, lit by the room near the
//   glass and fading with distance.
// v21 (dormscape, Dec 8): at most ~60 renders a second; ambient occlusion off (it drew the room twice), 8 samples at half
//   size if turned on; 2x MSAA; shadow maps re-render only while something moves; quality steps down below ~54 fps.
// v7.9 (dormscape, Dec 3): two desks at the beds' feet, fridge + microwave under the window, no dresser, drawer bases.
// v7.8 (dormscape, Dec 3): the door opens onto the finished room (no Measure / Imagine phases on load or replay).
// v7.2 (dormscape, Dec 3): no backpack, no book or picture frame on the dresser, a rebuilt desk chair.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const W = 3.5, D = 4.6, H = 2.45, T = 0.16;
const WIN = { x0: -0.4, x1: 0.9, sill: 0.95, top: 2.12 };
const DOOR = { x0: -1.32, x1: -0.4, h: 2.05 };
const TILE = 0.8128;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeLand = (t) => { if (t >= 1) return 1; const c1 = 1.15, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = mulberry32(11);
const rr = (a, b) => a + (b - a) * R();
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, srgb = true, rep = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function shade(hex, amt) { const c = new THREE.Color(hex); c.offsetHSL(0, 0, amt); return '#' + c.getHexString(); }

// ---------- textures ----------
function cinderTextures() {
  const S = 1024, rows = 4, cols = 2, bh = S / rows, bw = S / cols, m = 9;
  const c = cnv(S, S), g = c.getContext('2d'), b = cnv(S, S), gb = b.getContext('2d');
  g.fillStyle = '#d3cdc3'; g.fillRect(0, 0, S, S); gb.fillStyle = '#3a3a3a'; gb.fillRect(0, 0, S, S); gb.filter = 'blur(3px)';
  for (let r = 0; r < rows; r++) { const off = (r % 2) * bw / 2; for (let i = -1; i <= cols; i++) { const x = i * bw + off, y = r * bh, l = 230 + Math.floor(rr(-4, 3)); g.fillStyle = `rgb(${l + 2},${l},${l - 5})`; g.fillRect(x + m / 2, y + m / 2, bw - m, bh - m); gb.fillStyle = '#c4c4c4'; gb.fillRect(x + m / 2 + 2, y + m / 2 + 2, bw - m - 4, bh - m - 4); } }
  gb.filter = 'none';
  for (let i = 0; i < 30000; i++) { const x = rr(0, S), y = rr(0, S), rad = Math.pow(R(), 3) * 3.2 + 0.4, dark = R() < 0.6; g.fillStyle = dark ? `rgba(70,62,50,${rr(0.03, 0.11)})` : `rgba(255,255,255,${rr(0.05, 0.16)})`; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill(); gb.fillStyle = dark ? `rgba(0,0,0,${rr(0.25, 0.6)})` : `rgba(255,255,255,${rr(0.1, 0.3)})`; gb.beginPath(); gb.arc(x, y, rad, 0, 6.283); gb.fill(); }
  return { map: tex(c), bump: tex(b, false) };
}
function floorTextures() {
  const S = 1024, n = 4, ts = S / n, c = cnv(S, S), g = c.getContext('2d'), r = cnv(S, S), gr = r.getContext('2d');
  const bases = ['#d0c9bc', '#cdc6b9', '#d2cbbf', '#cec8bb'];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade(bases[(i * 3 + j * 5) % 4], rr(-0.01, 0.01)); g.fillRect(i * ts, j * ts, ts, ts);
    const rv = Math.floor(rr(70, 96)); gr.fillStyle = `rgb(${rv},${rv},${rv})`; gr.fillRect(i * ts, j * ts, ts, ts);
    for (let k = 0; k < 260; k++) { const cols = ['#b4ab9c', '#e7e2d8', '#a39a8a', '#c2b9aa', '#dcd5c8']; g.fillStyle = cols[Math.floor(R() * cols.length)]; g.globalAlpha = rr(0.45, 0.9); g.save(); g.translate(i * ts + rr(0, ts), j * ts + rr(0, ts)); g.rotate(rr(-0.4, 0.4) + ((i + j) % 2 ? 1.57 : 0)); g.beginPath(); g.ellipse(0, 0, rr(1.2, 5), rr(0.6, 1.6), 0, 0, 6.283); g.fill(); g.restore(); }
    g.globalAlpha = 1;
  }
  for (let k = 0; k < 120; k++) { const x = rr(0, S), y = rr(0, S), a = rr(0, 6.28), L = rr(10, 70); gr.strokeStyle = `rgba(255,255,255,${rr(0.05, 0.2)})`; gr.lineWidth = rr(1, 5); gr.beginPath(); gr.moveTo(x, y); gr.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); gr.stroke(); g.strokeStyle = `rgba(90,80,70,${rr(0.02, 0.06)})`; g.lineWidth = rr(1, 3); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  g.strokeStyle = 'rgba(60,52,42,0.2)'; g.lineWidth = 2; gr.strokeStyle = 'rgb(160,160,160)'; gr.lineWidth = 3;
  for (let i = 0; i <= n; i++) { for (const ctx2 of [g, gr]) { ctx2.beginPath(); ctx2.moveTo(i * ts, 0); ctx2.lineTo(i * ts, S); ctx2.stroke(); ctx2.beginPath(); ctx2.moveTo(0, i * ts); ctx2.lineTo(S, i * ts); ctx2.stroke(); } }
  return { map: tex(c), rough: tex(r, false) };
}
function noiseTexture(base, amt, S = 256) { const c = cnv(S, S), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, S, S); for (let i = 0; i < S * S * 0.25; i++) { g.fillStyle = R() < 0.5 ? `rgba(0,0,0,${rr(0, amt)})` : `rgba(255,255,255,${rr(0, amt)})`; g.fillRect(rr(0, S), rr(0, S), 1.5, 1.5); } return tex(c); }
function woodTexture(base = '#c9a77d') { const S = 512, c = cnv(S, S), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, S, S); for (let i = 0; i < 140; i++) { const y0 = rr(0, S), amp = rr(2, 9), f = rr(0.004, 0.02), ph = rr(0, 6); g.strokeStyle = R() < 0.5 ? `rgba(120,82,48,${rr(0.05, 0.22)})` : `rgba(255,236,205,${rr(0.04, 0.12)})`; g.lineWidth = rr(0.6, 2.6); g.beginPath(); for (let x = 0; x <= S; x += 8) { const y = y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1) * amp * 0.3; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } return tex(c); }
function fabricTexture() { const S = 256, c = cnv(S, S), g = c.getContext('2d'); g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 2) { g.fillStyle = `rgba(0,0,0,${rr(0.02, 0.07)})`; g.fillRect(0, y, S, 1); } for (let x = 0; x < S; x += 2) { g.fillStyle = `rgba(0,0,0,${rr(0.015, 0.05)})`; g.fillRect(x, 0, 1, S); } for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},${rr(0.03, 0.08)})`; g.fillRect(rr(0, S), rr(0, S), rr(1, 3), 1); } return tex(c); }
function knitTexture() { const S = 256, c = cnv(S, S), g = c.getContext('2d'); g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, S, S); const cw = 16, ch = 22; for (let y = 0; y < S; y += ch) for (let x = 0; x < S; x += cw) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(x + cw * 0.3, y + ch / 2, cw * 0.28, ch * 0.5, 0.35, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(x + cw * 0.72, y + ch / 2, cw * 0.28, ch * 0.5, -0.35, 0, 6.283); g.fill(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + cw / 2 - 1, y, 2, ch); } return tex(c); }
function corkTexture() { const S = 256, c = cnv(S, S), g = c.getContext('2d'); g.fillStyle = '#b68a5c'; g.fillRect(0, 0, S, S); for (let i = 0; i < 6000; i++) { g.fillStyle = R() < 0.5 ? `rgba(90,56,30,${rr(0.15, 0.5)})` : `rgba(230,196,150,${rr(0.15, 0.45)})`; g.fillRect(rr(0, S), rr(0, S), rr(1, 3), rr(1, 3)); } return tex(c); }
function skyTexture(night, snow) {
  const Wd = 1024, Hd = 768, c = cnv(Wd, Hd), g = c.getContext('2d'), r2 = mulberry32(21);
  const gr = g.createLinearGradient(0, 0, 0, Hd);
  if (!night) { gr.addColorStop(0, '#b4cbe2'); gr.addColorStop(0.45, '#efd9b9'); gr.addColorStop(1, '#f6c58c'); }
  else { gr.addColorStop(0, '#050a18'); gr.addColorStop(0.5, '#121c3c'); gr.addColorStop(1, '#2c2a44'); }
  g.fillStyle = gr; g.fillRect(0, 0, Wd, Hd);
  if (!night) { const rg = g.createRadialGradient(250, 360, 10, 250, 360, 420); rg.addColorStop(0, 'rgba(255,244,220,1)'); rg.addColorStop(1, 'rgba(255,244,220,0)'); g.fillStyle = rg; g.fillRect(0, 0, Wd, Hd); }
  g.filter = 'blur(3px)';
  g.fillStyle = night ? '#16151e' : '#a87763'; g.fillRect(470, 330, 520, 440);
  g.fillStyle = night ? '#100f18' : '#94654f'; g.fillRect(470, 314, 520, 22);
  for (let row = 0; row < 6; row++) for (let col = 0; col < 10; col++) { const lit = night && r2() < 0.5; g.fillStyle = lit ? '#ffcf86' : (night ? '#0c0c14' : '#cfd9e2'); g.fillRect(492 + col * 50, 356 + row * 64, 24, 38); }
  g.filter = 'blur(7px)';
  for (let i = 0; i < 24; i++) { const x = r2() * Wd, y = 470 + r2() * 160, rad = 60 + r2() * 90; g.fillStyle = night ? 'rgba(8,10,14,0.96)' : `rgba(${88 + r2() * 20},${102 + r2() * 20},${58 + r2() * 10},0.95)`; g.beginPath(); g.ellipse(x, y, rad, rad * 0.85, 0, 0, 6.283); g.fill(); }
  if (snow) {   // v24: snow on the roof, on the trees and on the ground
    const sc = night ? 'rgba(150,162,190,0.9)' : 'rgba(250,252,255,0.96)';
    g.filter = 'blur(2px)'; g.fillStyle = sc; g.fillRect(466, 306, 528, 14);
    for (let row = 0; row < 6; row++) { g.fillStyle = night ? 'rgba(140,150,178,0.55)' : 'rgba(255,255,255,0.75)'; g.fillRect(488, 352 + row * 64, 520, 4); }
    g.filter = 'blur(6px)'; const r4 = mulberry32(21);
    for (let i = 0; i < 24; i++) { const x = r4() * Wd, y = 470 + r4() * 160, rad = 60 + r4() * 90; g.fillStyle = sc; g.beginPath(); g.ellipse(x, y - rad * 0.38, rad * 0.78, rad * 0.4, 0, 0, 6.283); g.fill(); }
    const gg = g.createLinearGradient(0, 610, 0, Hd); gg.addColorStop(0, night ? 'rgba(120,130,160,0)' : 'rgba(255,255,255,0)'); gg.addColorStop(0.35, night ? 'rgba(120,130,160,0.85)' : 'rgba(248,250,255,0.97)'); gg.addColorStop(1, night ? 'rgba(150,160,190,0.95)' : '#ffffff');
    g.filter = 'none'; g.fillStyle = gg; g.fillRect(0, 610, Wd, Hd - 610);
  }
  if (night) { g.filter = 'blur(10px)'; for (const [x, y] of [[180, 560], [820, 600]]) { const rg = g.createRadialGradient(x, y, 2, x, y, 60); rg.addColorStop(0, 'rgba(255,210,140,0.95)'); rg.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = rg; g.fillRect(x - 60, y - 60, 120, 120); } }
  g.filter = 'none';
  return tex(c, true, false);
}
function plateTexture() { const c = cnv(256, 128), g = c.getContext('2d'); g.fillStyle = '#23262b'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#e9e6df'; g.font = '600 70px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('214', 128, 68); return tex(c, true, false); }
function screenTexture() { const Wd = 512, Hd = 336, c = cnv(Wd, Hd), g = c.getContext('2d'); g.fillStyle = '#f7f8fa'; g.fillRect(0, 0, Wd, Hd); g.fillStyle = '#e8ecf2'; g.fillRect(0, 0, 120, Hd); g.fillStyle = '#15171a'; g.font = '600 22px sans-serif'; g.fillText('dormscape', 16, 36); for (let i = 0; i < 6; i++) { g.fillStyle = i === 1 ? '#1f63d1' : '#b8c0cc'; g.fillRect(16, 64 + i * 30, 80, 10); } g.strokeStyle = '#1f63d1'; g.lineWidth = 3; g.strokeRect(160, 40, 300, 250); g.fillStyle = 'rgba(31,99,209,0.15)'; g.fillRect(170, 50, 80, 150); g.fillRect(370, 50, 80, 150); g.fillRect(270, 50, 80, 50); return tex(c, true, false); }
function rugCanvasDraw(g, S, Hh, v) { g.fillStyle = v.rugBorder; g.fillRect(0, 0, S, Hh); const b = 34; g.fillStyle = v.rugField; g.fillRect(b, b, S - b * 2, Hh - b * 2); g.strokeStyle = v.rugMotif; g.lineWidth = 10; g.strokeRect(b + 26, b + 26, S - (b + 26) * 2, Hh - (b + 26) * 2); g.fillStyle = v.rugMotif; for (let i = 0; i < 5; i++) { const cx = S / 2, cy = b + 110 + i * ((Hh - 2 * b - 220) / 4); g.beginPath(); g.moveTo(cx, cy - 46); g.lineTo(cx + 46, cy); g.lineTo(cx, cy + 46); g.lineTo(cx - 46, cy); g.closePath(); g.fill(); g.fillStyle = v.rugBorder; g.beginPath(); g.moveTo(cx, cy - 16); g.lineTo(cx + 16, cy); g.lineTo(cx, cy + 16); g.lineTo(cx - 16, cy); g.closePath(); g.fill(); g.fillStyle = v.rugMotif; } const r2 = mulberry32(3); for (let i = 0; i < 16000; i++) { g.fillStyle = r2() < 0.5 ? `rgba(0,0,0,${0.03 + r2() * 0.06})` : `rgba(255,255,255,${0.03 + r2() * 0.06})`; g.fillRect(r2() * S, r2() * Hh, 1.5, 1.5); } }
function posterDraw(g, Wd, Hd, pal, kind) { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, Wd, Hd); const m = Wd * 0.08; if (kind === 0) { g.fillStyle = pal[1]; g.fillRect(m, m, Wd - 2 * m, Hd - 2 * m - 40); g.fillStyle = pal[0]; g.beginPath(); g.arc(Wd / 2, Hd * 0.42, Wd * 0.26, 0, 6.283); g.fill(); g.fillStyle = pal[2]; g.fillRect(m, Hd * 0.58, Wd - 2 * m, Hd * 0.2); g.fillStyle = pal[3]; g.beginPath(); g.moveTo(m, Hd * 0.58); g.quadraticCurveTo(Wd / 2, Hd * 0.46, Wd - m, Hd * 0.58); g.fill(); g.fillStyle = '#2a2a2a'; g.font = `600 ${Math.round(Wd * 0.05)}px sans-serif`; g.fillText('ARCHIVE 07', m, Hd - m * 0.6); } else { g.fillStyle = pal[2]; g.fillRect(m, m, Wd - 2 * m, Hd - 2 * m); for (let i = 0; i < 5; i++) { g.fillStyle = pal[i % 2 ? 0 : 3]; g.fillRect(m + i * (Wd - 2 * m) / 5, Hd * 0.3 + (i % 3) * Hd * 0.08, (Wd - 2 * m) / 5 - 6, Hd * 0.45); } g.fillStyle = pal[1]; g.beginPath(); g.arc(Wd * 0.72, Hd * 0.25, Wd * 0.1, 0, 6.283); g.fill(); } for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.04})`; g.fillRect(Math.random() * Wd, Math.random() * Hd, 1, 1); } }

const VIBES = {
  // v27 (dormscape, Dec 15: "cozier, more gender neutral, feel like home"): sage, oatmeal, clay and cream; with opts.assets
  // the fabrics, the rug, the art and the view are Higgsfield-made photo textures, tinted by these colours
  cozy: { duvet: '#b3bea8', duvetB: '#f3ece0', sheet: '#f6f2ea', pillow: '#faf7f1', throw: '#ffffff', throwB: '#f4ede2', rugField: '#e3d8c4', rugBorder: '#97a389', rugMotif: '#b8714f', bag: '#55606e', bulb: '#ffb35f', poster: ['#c9875c', '#efe7d8', '#7d8c6c', '#e3c08f'] },
  minimal: { duvet: '#efeeea', duvetB: '#e2e1dc', sheet: '#f6f6f4', pillow: '#fbfbfa', throw: '#8f9295', throwB: '#c6c4bf', rugField: '#d8d5cf', rugBorder: '#b9b5ae', rugMotif: '#a29e97', bag: '#2d2f33', bulb: '#ffd29a', poster: ['#1d1e20', '#efeeea', '#8d8f92', '#d8d6d1'] },
  academia: { duvet: '#2f4a3b', duvetB: '#5a2a2e', sheet: '#e9e1d0', pillow: '#efe6d4', throw: '#6c2331', throwB: '#2c3c55', rugField: '#7a2b2f', rugBorder: '#27324a', rugMotif: '#d6bd8a', bag: '#6b4a2f', bulb: '#ffae5a', poster: ['#2c3c55', '#e8dcc2', '#7a2b2f', '#b8945a'] },
  y2k: { duvet: '#c8b7f3', duvetB: '#a6e0f4', sheet: '#f4eefe', pillow: '#ffd3ee', throw: '#ec58a4', throwB: '#6fd2ee', rugField: '#b5ec66', rugBorder: '#7a6bf0', rugMotif: '#ec58a4', bag: '#7a6bf0', bulb: '#ffb0dc', poster: ['#ec58a4', '#b5ec66', '#7a6bf0', '#a6e0f4'] },
};

// ---------- geometry ----------
function planarUV(geo, tile) { const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ax >= ay && ax >= az) uv.setXY(i, p.getZ(i) / tile, p.getY(i) / tile); else if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile); else uv.setXY(i, p.getX(i) / tile, p.getY(i) / tile); } uv.needsUpdate = true; }
function wbox(x0, x1, y0, y1, z0, z1) { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; }
function mesh(geo, mat, cast = true, recv = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; }
function rbox(w, h, d, mat, r = 0.012, seg = 3) { return mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)), mat); }
function drapeGeometry({ w, len, top, overSide, overFoot, seed, segU = 46, segV = 64, puff = 0.03 }) {
  const r = mulberry32(seed), ph = Array.from({ length: 8 }, () => r() * 6.28), hw = w / 2, rad = 0.05, uMax = hw + overSide, vMax = len + overFoot;
  const geo = new THREE.PlaneGeometry(1, 1, segU, segV), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5, v = 0.5 - pos.getY(i), s = (u * 2 - 1) * uMax, t = v * vMax; let x, y = top, z; const e = Math.abs(s) - hw;
    if (e <= 0) x = s; else if (e < rad * Math.PI / 2) { const a = e / rad; x = Math.sign(s) * (hw + rad * Math.sin(a)); y -= rad * (1 - Math.cos(a)); } else { const ex = e - rad * Math.PI / 2; x = Math.sign(s) * (hw + rad + ex * 0.07); y -= rad + ex; }
    const f = t - len;
    if (f <= 0) z = t; else if (f < rad * Math.PI / 2) { const a = f / rad; z = len + rad * Math.sin(a); y -= rad * (1 - Math.cos(a)); } else { const ex = f - rad * Math.PI / 2; z = len + rad + ex * 0.07; y -= rad + ex; }
    const hang = Math.max(0, top - y);
    if (e <= 0 && f <= 0) y += puff * Math.cos((s / hw) * Math.PI / 2) * Math.min(1, t * 5) * Math.min(1, (len - t) * 6 + 0.3);
    y += (0.006 * Math.sin(s * 9 + ph[0] + t * 2) + 0.004 * Math.sin(t * 13 + ph[1]) + 0.003 * Math.sin((s + t) * 23 + ph[2]) + 0.005 * Math.sin(s * 4 - t * 5 + ph[3])) * (1 + hang * 2);
    if (hang > 0.02) { const k = Math.min(1, (hang - 0.02) * 6); x += Math.sign(s || 1) * 0.014 * Math.sin(t * 11 + ph[4]) * k * (e > 0 ? 1 : 0); z += 0.012 * Math.sin(s * 11 + ph[5]) * k * (f > 0 ? 1 : 0); }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals(); return geo;
}
function pillowGeometry(w = 0.62, h = 0.15, d = 0.42) { const g = new THREE.BoxGeometry(w, h, d, 22, 6, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const fx = 1 - Math.pow(Math.abs(x) / (w / 2), 2.4), fz = 1 - Math.pow(Math.abs(z) / (d / 2), 2.4); y = y * (0.1 + 0.9 * Math.sqrt(Math.max(0, fx * fz))); x *= 1 - 0.07 * Math.pow(Math.abs(z) / (d / 2), 2); z *= 1 - 0.07 * Math.pow(Math.abs(x) / (w / 2), 2); y += 0.006 * Math.sin(x * 20) * Math.sin(z * 17) * (y > 0 ? 1 : 0); p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; }
function leafGeometry(len, wid) { const g = new THREE.BoxGeometry(wid, len, 0.005, 1, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + len / 2) / len; p.setX(i, p.getX(i) * (1 - t * 0.8)); p.setZ(i, p.getZ(i) + 0.05 * t * t); } g.translate(0, len / 2, 0); g.computeVertexNormals(); return g; }
// v27: a gathered linen curtain panel hanging from y = 0 down to -len: soft pleats that deepen and flare toward the hem
function curtainGeometry(w, len, seed, pleats = 5) {
  const g = new THREE.PlaneGeometry(w, len, 72, 36), p = g.attributes.position, r = mulberry32(seed), a = r() * 6, b = r() * 6, c = r() * 6;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), t = (len / 2 - y) / len, u = x / w + 0.5;
    const z = 0.026 * Math.sin(u * Math.PI * 2 * pleats + a) * (0.7 + 0.3 * t) + 0.006 * Math.sin(u * 41 + b) + 0.012 * t * t * Math.sin(u * 11 + c) + 0.012;
    p.setXYZ(i, x * (1 + 0.07 * t) + 0.004 * Math.sin(y * 9 + a), y, z);
  }
  g.translate(0, -len / 2, 0); g.computeVertexNormals(); return g;
}
// v27: a leaf card for an alpha-cut leaf photo, pivoted at its stem and cupped along its length
function leafCard(w, h, bend = 0.04) { const g = new THREE.PlaneGeometry(w, h, 2, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h + 0.5, s = p.getX(i) / (w / 2); p.setZ(i, bend * t * t - 0.012 * s * s); } g.translate(0, h / 2, 0); g.computeVertexNormals(); return g; }
function heartShape(s) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.55 * s, 0.25 * s, 0.62 * s, 0.95 * s, 0.05 * s, 0.9 * s); sh.bezierCurveTo(0.02 * s, 0.98 * s, -0.02 * s, 0.98 * s, -0.05 * s, 0.9 * s); sh.bezierCurveTo(-0.62 * s, 0.95 * s, -0.55 * s, 0.25 * s, 0, 0); const g = new THREE.ShapeGeometry(sh, 6); g.rotateX(-0.2); return g; }
function stringCurve(points, sag) { const pts = []; for (let s = 0; s < points.length - 1; s++) { const a = points[s], b = points[s + 1]; for (let i = 0; i <= 24; i++) { const t = i / 24, p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t); if (i > 0 || s === 0) pts.push(p); } } return new THREE.CatmullRomCurve3(pts); }

// ---------- build ----------
function build(ctx) {
  const { scene } = ctx;
  const cinder = cinderTextures(), floorT = floorTextures(), wood = woodTexture('#caa77b'), woodDark = woodTexture('#8b6443'), fab = fabricTexture(), knit = knitTexture();
  fab.repeat.set(7, 7); knit.repeat.set(5, 3);
  const ceilT = noiseTexture('#eeece7', 0.05); ceilT.repeat.set(6, 6);
  const M = {
    wall: new THREE.MeshStandardMaterial({ map: cinder.map, bumpMap: cinder.bump, bumpScale: 2.2, roughness: 0.82 }),
    paint: new THREE.MeshStandardMaterial({ color: '#e6e1d8', roughness: 0.8 }),
    ceil: new THREE.MeshStandardMaterial({ map: ceilT, bumpMap: ceilT, bumpScale: 0.6, roughness: 0.95 }),
    floor: new THREE.MeshStandardMaterial({ map: floorT.map, roughnessMap: floorT.rough, roughness: 1 }),
    cove: new THREE.MeshStandardMaterial({ color: '#3b3c3e', roughness: 0.55 }),
    frameMetal: new THREE.MeshStandardMaterial({ color: '#cfcbc3', roughness: 0.38, metalness: 0.15 }),
    wood: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.58 }),
    woodDark: new THREE.MeshStandardMaterial({ map: woodDark, roughness: 0.5 }),
    door: new THREE.MeshStandardMaterial({ map: (() => { const t = woodTexture('#a97f56'); t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; t.repeat.set(0.6, 1.6); return t; })(), roughness: 0.42 }),
    alu: new THREE.MeshStandardMaterial({ color: '#b9bdc2', metalness: 0.75, roughness: 0.36 }),
    metalDark: new THREE.MeshStandardMaterial({ color: '#2b2d30', metalness: 0.55, roughness: 0.42 }),
    white: new THREE.MeshStandardMaterial({ color: '#efefec', roughness: 0.3 }),
    blind: new THREE.MeshStandardMaterial({ color: '#efede8', roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#e6eef2', roughness: 0.04, transparent: true, opacity: 0.1, depthWrite: false }),
    black: new THREE.MeshStandardMaterial({ color: '#1b1c1e', roughness: 0.4 }),
    darkGlass: new THREE.MeshStandardMaterial({ color: '#0e1012', roughness: 0.08, metalness: 0.2 }),
    ceramic: new THREE.MeshStandardMaterial({ color: '#f1efea', roughness: 0.18 }),
    terracotta: new THREE.MeshStandardMaterial({ color: '#b86a4a', roughness: 0.92 }),
    leaf: new THREE.MeshStandardMaterial({ color: '#3d6a3a', roughness: 0.55, side: THREE.DoubleSide }),
    soil: new THREE.MeshStandardMaterial({ color: '#3a2c22', roughness: 1 }),
    bin: new THREE.MeshPhysicalMaterial({ color: '#f4f6f7', roughness: 0.35, transparent: true, opacity: 0.62 }),
    tape: new THREE.MeshStandardMaterial({ color: '#3f8ad8', roughness: 0.86, transparent: true }),
    cork: new THREE.MeshStandardMaterial({ map: corkTexture(), roughness: 0.95 }),
    wire: new THREE.MeshStandardMaterial({ color: '#2a3328', roughness: 0.6 }),
    bulb: new THREE.MeshStandardMaterial({ color: '#f3ead8', emissive: new THREE.Color('#ffb35f'), emissiveIntensity: 0, roughness: 0.3 }),
    lampShade: new THREE.MeshStandardMaterial({ color: '#efe6d4', roughness: 0.75, side: THREE.DoubleSide }),
    lampBulb: new THREE.MeshStandardMaterial({ color: '#fff', emissive: new THREE.Color('#ffcf8f'), emissiveIntensity: 0 }),
    screen: new THREE.MeshStandardMaterial({ color: '#000', emissive: new THREE.Color('#fff'), emissiveMap: screenTexture(), emissiveIntensity: 0.7, roughness: 0.2 }),
    plate: new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.4 }),
    sheet: new THREE.MeshPhysicalMaterial({ color: '#efe6d8', map: fab, bumpMap: fab, bumpScale: 0.4, roughness: 0.92, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color('#fff') }),
    radiator: new THREE.MeshStandardMaterial({ color: '#d8d2c6', roughness: 0.5, metalness: 0.2 }),
  };
  const fabricMat = (hex) => new THREE.MeshPhysicalMaterial({ color: hex, map: fab, bumpMap: fab, bumpScale: 0.5, roughness: 0.94, sheen: 0.7, sheenRoughness: 0.65, sheenColor: new THREE.Color('#fff'), side: THREE.DoubleSide });
  const knitMat = (hex) => new THREE.MeshPhysicalMaterial({ color: hex, map: knit, bumpMap: knit, bumpScale: 1.6, roughness: 0.96, sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color('#fff'), side: THREE.DoubleSide });
  const V = { duvetA: fabricMat('#b3bea8'), duvetB: fabricMat('#f3ece0'), pillow: fabricMat('#faf7f1'), throwA: knitMat('#9d6a4e'), throwB: knitMat('#f4ede2'), bag: new THREE.MeshPhysicalMaterial({ color: '#55606e', roughness: 0.8, sheen: 0.4, sheenColor: new THREE.Color('#fff') }) };
  ctx.M = M; ctx.V = V;
  // v27: Higgsfield photo textures (opts.assets = a folder URL). Everything starts procedural and swaps in each photo as it
  // arrives, so a missing file only costs that one detail.
  const TL = new THREE.TextureLoader();
  const asset = (name, fn, rep) => { if (!ctx.assets) return; TL.load(ctx.assets + name, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } fn(t); }, undefined, () => {}); };
  const useMap = (mat, t, bump) => { mat.map = t; if (bump !== undefined) { mat.bumpMap = t; mat.bumpScale = bump; } mat.needsUpdate = true; };
  const rep = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
  ctx.asset = asset; ctx.useMap = useMap;
  const solidFab = (hex) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.9, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color('#fff'), side: THREE.DoubleSide });
  const F = { pA: solidFab('#9aa58c'), pB: solidFab('#c98a68'), pC: solidFab('#c08a2e'), pD: solidFab('#6b6862'), curtain: fabricMat('#ece4d6'), basket: new THREE.MeshStandardMaterial({ color: '#b79b76', map: knit, roughness: 0.95, side: THREE.DoubleSide }) };
  F.curtain.roughness = 0.97; F.pouf = new THREE.MeshPhysicalMaterial({ color: '#e9dfcf', map: knit, bumpMap: knit, bumpScale: 2, roughness: 0.97, sheen: 0.5, sheenColor: new THREE.Color('#fff') }); ctx.F = F;
  M.glassJar = new THREE.MeshPhysicalMaterial({ color: '#b98a4e', roughness: 0.1, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  M.flame = new THREE.MeshBasicMaterial({ color: '#ffc673', toneMapped: false });
  asset('linen.webp', (t) => { useMap(V.duvetA, rep(t, 3.4, 3.4), 0.7); useMap(V.pillow, rep(t, 1.3, 1.3), 0.5); useMap(M.sheet, rep(t, 2.4, 4.6), 0.4); useMap(F.curtain, rep(t, 1.2, 3.6), 0.5); }, [1, 1]);
  asset('waffle.webp', (t) => useMap(V.duvetB, t, 0.8), [3.2, 3.2]);
  asset('knit.webp', (t) => { ctx.texKnit = t; useMap(V.throwB, t, 1.8); const pk = rep(t, 3, 1.2); useMap(F.pouf, pk, 2.2); }, [3.6, 1.6]);
  asset('plaid.webp', (t) => { ctx.texPlaid = t; if (ctx.vibe === 'cozy') useMap(V.throwA, t, 0.4); }, [2.0, 0.8]);
  ctx.knitProc = knit;
  for (const [k, f] of [['pA', 'pillow-stripe.webp'], ['pB', 'pillow-clay.webp'], ['pC', 'pillow-ochre.webp'], ['pD', 'pillow-check.webp']]) asset(f, (t) => { useMap(F[k], t, 0.5); F[k].color.set('#ffffff'); });

  // ----- shell (closed room + doorway) -----
  const shell = new THREE.Group(); scene.add(shell);
  const fl = wbox(-W / 2 - T, W / 2 + T, -0.1, 0, -D / 2 - T, D / 2 + 1.5); planarUV(fl, 1.2192); shell.add(mesh(fl, [M.paint, M.paint, M.floor, M.paint, M.paint, M.paint], false, true));
  const ce = wbox(-W / 2 - T, W / 2 + T, H, H + 0.12, -D / 2 - T, D / 2 + T); planarUV(ce, 0.6); shell.add(mesh(ce, [M.paint, M.paint, M.paint, M.ceil, M.paint, M.paint], true, true));
  const addWall = (g, mats) => { planarUV(g, TILE); shell.add(mesh(g, mats)); };
  addWall(wbox(-W / 2 - T, -W / 2, 0, H, -D / 2 - T, D / 2 + T), [M.wall, M.wall, M.paint, M.paint, M.paint, M.paint]);
  addWall(wbox(W / 2, W / 2 + T, 0, H, -D / 2 - T, D / 2 + T), [M.wall, M.wall, M.paint, M.paint, M.paint, M.paint]);
  for (const [x0, x1, y0, y1] of [[-W / 2, WIN.x0, 0, H], [WIN.x1, W / 2, 0, H], [WIN.x0, WIN.x1, 0, WIN.sill], [WIN.x0, WIN.x1, WIN.top, H]]) addWall(wbox(x0, x1, y0, y1, -D / 2 - T, -D / 2), [M.paint, M.paint, M.paint, M.paint, M.wall, M.wall]);
  for (const [x0, x1, y0, y1] of [[-W / 2, DOOR.x0, 0, H], [DOOR.x1, W / 2, 0, H], [DOOR.x0, DOOR.x1, DOOR.h, H]]) addWall(wbox(x0, x1, y0, y1, D / 2, D / 2 + T), [M.paint, M.paint, M.paint, M.paint, M.wall, M.wall]);
  // cove base
  shell.add(mesh(wbox(-W / 2, W / 2, 0, 0.1, -D / 2, -D / 2 + 0.012), M.cove, false));
  shell.add(mesh(wbox(-W / 2, -W / 2 + 0.012, 0, 0.1, -D / 2, D / 2), M.cove, false));
  shell.add(mesh(wbox(W / 2 - 0.012, W / 2, 0, 0.1, -D / 2, D / 2), M.cove, false));
  // door frame (hollow metal) + door leaf
  const jw = 0.05, zf0 = D / 2 - 0.012, zf1 = D / 2 + T + 0.012;
  for (const g of [wbox(DOOR.x0 - jw, DOOR.x0 + 0.01, 0, DOOR.h + jw, zf0, zf1), wbox(DOOR.x1 - 0.01, DOOR.x1 + jw, 0, DOOR.h + jw, zf0, zf1), wbox(DOOR.x0 - jw, DOOR.x1 + jw, DOOR.h - 0.01, DOOR.h + jw, zf0, zf1)]) shell.add(mesh(g, M.frameMetal));
  const doorPivot = new THREE.Group(); doorPivot.position.set(DOOR.x0 + 0.012, 0, D / 2 + 0.03); shell.add(doorPivot); ctx.doorPivot = doorPivot;
  const dw = DOOR.x1 - DOOR.x0 - 0.024;
  const leaf = rbox(dw, DOOR.h - 0.015, 0.045, M.door, 0.004); leaf.position.set(dw / 2, (DOOR.h - 0.015) / 2, 0); doorPivot.add(leaf);
  for (const s of [-1, 1]) { const lv = rbox(0.12, 0.018, 0.02, M.alu, 0.008); lv.position.set(dw - 0.1, 1.02, s * 0.045); doorPivot.add(lv); const ro = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 24), M.alu); ro.rotation.x = Math.PI / 2; ro.position.set(dw - 0.06, 1.02, s * 0.028); doorPivot.add(ro); }
  const plate = mesh(new THREE.PlaneGeometry(0.16, 0.08), M.plate, false, false); plate.position.set(dw / 2, 1.55, 0.0235); doorPivot.add(plate);
  // window
  const zf = -D / 2 - T * 0.45;
  for (const g of [wbox(WIN.x0, WIN.x1, WIN.sill, WIN.sill + 0.05, zf - 0.03, zf + 0.03), wbox(WIN.x0, WIN.x1, WIN.top - 0.05, WIN.top, zf - 0.03, zf + 0.03), wbox(WIN.x0, WIN.x0 + 0.05, WIN.sill, WIN.top, zf - 0.03, zf + 0.03), wbox(WIN.x1 - 0.05, WIN.x1, WIN.sill, WIN.top, zf - 0.03, zf + 0.03), wbox((WIN.x0 + WIN.x1) / 2 - 0.02, (WIN.x0 + WIN.x1) / 2 + 0.02, WIN.sill, WIN.top, zf - 0.025, zf + 0.025), wbox(WIN.x0, WIN.x1, 1.55, 1.58, zf - 0.02, zf + 0.02)]) shell.add(mesh(g, M.alu));
  shell.add(mesh(wbox(WIN.x0, WIN.x1, WIN.sill, WIN.top, zf - 0.002, zf + 0.002), M.glass, false, false));
  shell.add(mesh(wbox(WIN.x0 - 0.05, WIN.x1 + 0.05, WIN.sill - 0.035, WIN.sill, zf, -D / 2 + 0.045), M.white));
  const zb = -D / 2 + 0.03, slatW = WIN.x1 - WIN.x0 - 0.04, nSl = 22;
  shell.add(mesh(wbox(WIN.x0 + 0.01, WIN.x1 - 0.01, WIN.top - 0.05, WIN.top - 0.005, zb - 0.02, zb + 0.02), M.blind));
  for (let i = 0; i < nSl; i++) { const s = mesh(new THREE.BoxGeometry(slatW, 0.0025, 0.025), M.blind); s.position.set((WIN.x0 + WIN.x1) / 2, WIN.top - 0.07 - i * 0.021, zb); s.rotation.x = -0.6; shell.add(s); }
  const blindBottom = WIN.top - 0.07 - nSl * 0.021;
  shell.add(mesh(wbox(WIN.x0 + 0.02, WIN.x1 - 0.02, blindBottom - 0.012, blindBottom, zb - 0.014, zb + 0.014), M.blind));
  // radiator cover under window
  shell.add(mesh(wbox(-0.75, 0.75, 0.08, 0.36, -D / 2, -D / 2 + 0.11), M.radiator));
  // ceiling fixture, smoke detector, sprinkler
  const dome = mesh(new THREE.SphereGeometry(0.17, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f4f2ec', roughness: 0.3, transparent: true, opacity: 0.95 }), false, false); dome.scale.y = 0.38; dome.rotation.x = Math.PI; dome.position.set(0, H, -0.3); shell.add(dome);
  const ring = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.012, 32), M.frameMetal, false, false); ring.position.set(0, H - 0.006, -0.3); shell.add(ring);
  const sd = mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.03, 24), M.white, false, false); sd.position.set(-0.8, H - 0.015, 0.6); shell.add(sd);
  const sp = mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.04, 12), M.alu, false, false); sp.position.set(0.9, H - 0.02, -1.2); shell.add(sp);
  // window view (day / night)
  const skyGeo = new THREE.PlaneGeometry(2.6, 2.3), skyPos = new THREE.Vector3((WIN.x0 + WIN.x1) / 2, 1.45, -D / 2 - T - 0.6);
  const skyDay = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ map: skyTexture(false, ctx.holiday) })); skyDay.material.color.setScalar(2.1); skyDay.position.copy(skyPos); shell.add(skyDay);
  const skyNight = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ map: skyTexture(true, ctx.holiday), transparent: true, opacity: 0 })); skyNight.position.copy(skyPos).add(new THREE.Vector3(0, 0, 0.01)); shell.add(skyNight);
  ctx.skyNight = skyNight; ctx.skyDay = skyDay;
  // v25/v27: the view is a photograph set 9 m out and sized to fill the window from wherever the camera goes, so it shifts
  // against the frame like a real view: the snowy courtyard at the holidays (opts.holiday), the campus otherwise (opts.view
  // or assets/view-day|night.webp)
  { const view = ctx.holiday ? ctx.holidayView : ctx.view;
    if (view && (view.day || view.night)) {
      const vg = new THREE.PlaneGeometry(4.6, 3.45), vp = new THREE.Vector3(1.85, 1.8, -9);
      for (const [skyM, url, scale] of [[skyDay, view.day, 0.85], [skyNight, view.night, 1.15]]) {
        if (!url) continue;
        new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; skyM.geometry = vg; skyM.position.copy(vp); if (skyM === skyNight) skyM.position.z += 0.01; skyM.material.map = t; skyM.material.color.setScalar(scale); skyM.material.needsUpdate = true; }, undefined, () => {});
      }
    } }

  // ----- items -----
  const items = []; ctx.items = items; const tapeRects = [];
  function item(name, x, z, ry, footprint, fn, order) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry || 0; fn(g); scene.add(g); items.push({ name, group: g, order }); if (footprint) tapeRects.push({ x, z, w: footprint[0], d: footprint[1], ry: ry || 0 }); return g; }
  const rugC = cnv(512, 768); ctx.rugCanvas = rugC; const rugTex = tex(rugC, true, false); ctx.rugTex = rugTex;
  const rugTop = new THREE.MeshStandardMaterial({ map: rugTex, bumpMap: fab, bumpScale: 1.2, roughness: 1 }), rugSide = new THREE.MeshStandardMaterial({ color: '#efe2cd', roughness: 1 }); ctx.rugSide = rugSide; ctx.rugTop = rugTop;
  asset('rug.webp', (t) => { ctx.rugPhoto = t; t.anisotropy = 16; if (ctx.vibe === 'cozy') { rugTop.map = t; rugTop.bumpMap = t; rugTop.bumpScale = 1.4; rugTop.needsUpdate = true; rugSide.color.set('#97a389'); } });
  item('rug', 0.0, -0.55, 0.03, [1.22, 1.83], (g) => { const m = mesh(new THREE.BoxGeometry(1.22, 0.012, 1.83), [rugSide, rugSide, rugTop, rugSide, rugSide, rugSide], false, true); m.position.y = 0.006; g.add(m); }, 0);
  const BW = 0.99, BL = 2.03, deck = 0.6, mt = 0.2;
  function bed(g, duvetMat, throwMat, seed, mirror, deco) {
    const sx = mirror ? -1 : 1;
    { const hb = rbox(BW + 0.07, 1.0, 0.035, M.wood, 0.008); hb.position.set(0, 0.5, -BL / 2 - 0.02); g.add(hb); }
    { const fb = rbox(BW + 0.07, 0.72, 0.035, M.wood, 0.008); fb.position.set(0, 0.36, BL / 2 + 0.02); g.add(fb); }
    // v7.9 (dormscape, Dec 3): a wooden drawer base under the mattress (3 across, 2 high, on the room side, finger pulls
    // cut into each top edge) in place of the side rails and the plastic bins
    { const dk = rbox(BW, 0.03, BL, M.wood, 0.004); dk.position.set(0, deck - 0.015, 0); g.add(dk); }
    const cw = BW - 0.06, ch = deck - 0.056, cl = BL - 0.06;
    { const cb = rbox(cw, ch, cl, M.wood, 0.006); cb.position.set(0, 0.02 + ch / 2, 0); g.add(cb); }
    { const kick = rbox(cw - 0.02, 0.02, cl - 0.02, M.woodDark, 0.004); kick.position.set(0, 0.01, 0); g.add(kick); }
    const gap = 0.012, fw = (cl - gap * 4) / 3, fh = (ch - gap * 3) / 2, fx = sx * (cw / 2 + 0.009);
    for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) {
      const fz = -cl / 2 + gap + fw / 2 + c * (fw + gap), fy = 0.02 + gap + fh / 2 + r * (fh + gap);
      const f = rbox(0.018, fh, fw, M.wood, 0.004); f.position.set(fx, fy, fz); g.add(f);
      const pull = rbox(0.008, 0.024, 0.12, M.woodDark, 0.004); pull.position.set(fx + sx * 0.006, fy + fh / 2 - 0.016, fz); g.add(pull);
    }
    const mat = rbox(BW, mt, BL, M.sheet, 0.05, 4); mat.position.set(0, deck + mt / 2, 0); g.add(mat);
    const top = deck + mt;
    // v27: layered like a bed someone made at home: two sleeping pillows stacked against the headboard, a square cushion
    // and a lumbar in front, each in its own fabric
    const pl = mesh(pillowGeometry(0.68, 0.17, 0.46), V.pillow); pl.position.set(0, top + 0.17, -BL / 2 + 0.2); pl.rotation.x = -0.95; pl.rotation.y = rr(-0.05, 0.05); g.add(pl);
    const pl2 = mesh(pillowGeometry(0.66, 0.16, 0.44), V.pillow); pl2.position.set(sx * 0.02, top + 0.11, -BL / 2 + 0.34); pl2.rotation.set(-0.55, sx * 0.04, 0); g.add(pl2);
    const sq = mesh(pillowGeometry(0.42, 0.15, 0.42), deco[0]); sq.position.set(-sx * 0.17, top + 0.16, -BL / 2 + 0.47); sq.rotation.set(-0.62, sx * 0.22, -sx * 0.06); g.add(sq);
    const lu = mesh(pillowGeometry(0.5, 0.13, 0.3), deco[1]); lu.position.set(sx * 0.16, top + 0.12, -BL / 2 + 0.55); lu.rotation.set(-0.5, -sx * 0.12, sx * 0.03); g.add(lu);
    const start = -BL / 2 + 0.55, len = BL / 2 - start;
    const dv = mesh(drapeGeometry({ w: BW + 0.02, len, top: top + 0.012, overSide: 0.16, overFoot: 0.07, seed }), duvetMat); dv.position.z = start; g.add(dv);
    const fold = rbox(BW + 0.06, 0.07, 0.3, duvetMat, 0.035, 4); fold.position.set(0, top + 0.035, start - 0.02); fold.rotation.x = 0.06; g.add(fold);
    const th = mesh(drapeGeometry({ w: BW + 0.03, len: 0.5, top: top + 0.045, overSide: 0.13, overFoot: 0.0, seed: seed + 4, segU: 36, segV: 16, puff: 0.012 }), throwMat); th.position.set(sx * 0.015, 0, BL / 2 - 0.62); th.rotation.y = 0.03 * sx; g.add(th);
  }
  item('bedA', -W / 2 + BW / 2 + 0.03, -D / 2 + BL / 2 + 0.05, 0, [BW + 0.07, BL + 0.08], (g) => bed(g, V.duvetA, V.throwA, 3, false, [F.pA, F.pB]), 1);
  item('bedB', W / 2 - BW / 2 - 0.03, -D / 2 + BL / 2 + 0.05, 0, [BW + 0.07, BL + 0.08], (g) => bed(g, V.duvetB, V.throwB, 9, true, [F.pD, F.pC]), 2);
  // v7.9 (dormscape, Dec 3): two desks, one at the foot of each bed against its side wall, each with its own chair
  function desk(g) {
    const top = rbox(1.0, 0.032, 0.6, M.wood, 0.006); top.position.y = 0.745; g.add(top);
    for (const z of [-0.26, 0.26]) { const l = rbox(0.035, 0.73, 0.035, M.metalDark, 0.006); l.position.set(-0.46, 0.365, z); g.add(l); }
    const ped = rbox(0.4, 0.7, 0.56, M.wood, 0.006); ped.position.set(0.28, 0.36, 0); g.add(ped);
    for (let i = 0; i < 3; i++) { const h = rbox(0.12, 0.012, 0.012, M.metalDark, 0.004); h.position.set(0.28, 0.62 - i * 0.22, 0.286); g.add(h); }
    const bin = mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.3, 24, 1, true), M.metalDark); bin.position.set(-0.2, 0.15, 0.05); g.add(bin);
  }
  const DZ = 0.42, DX = W / 2 - 0.31;
  item('deskA', -DX, DZ, Math.PI / 2, [1.0, 0.6], desk, 3);
  item('deskB', DX, DZ, -Math.PI / 2, [1.0, 0.6], (g) => { desk(g); g.children.filter((o) => o.geometry && o.geometry.type === 'CylinderGeometry').forEach((o) => g.remove(o)); }, 3);
  function chair(g) {
    // v7.2 (dormscape, Dec 3): a plain wooden desk chair. Seat, four legs, back legs that carry on up as the back posts,
    // a wide top rail and a lower rail, and stretchers between the legs. (The grey cushion on the seat is gone.)
    const seat = rbox(0.42, 0.036, 0.4, M.wood, 0.012, 3); seat.position.set(0, 0.456, -0.005); g.add(seat);
    for (const x of [-0.18, 0.18]) {
      const fl = rbox(0.032, 0.44, 0.032, M.wood, 0.006); fl.position.set(x, 0.22, -0.17); g.add(fl);
      const bl = rbox(0.034, 0.45, 0.034, M.wood, 0.006); bl.position.set(x, 0.225, 0.17); g.add(bl);
      const post = rbox(0.034, 0.44, 0.034, M.wood, 0.006); post.position.set(x, 0.68, 0.187); post.rotation.x = 0.08; g.add(post);
      const side = rbox(0.02, 0.02, 0.32, M.wood, 0.004); side.position.set(x, 0.15, 0); g.add(side);
    }
    const top = rbox(0.4, 0.1, 0.024, M.wood, 0.008); top.position.set(0, 0.84, 0.2); top.rotation.x = 0.08; g.add(top);
    const mid = rbox(0.38, 0.036, 0.02, M.wood, 0.006); mid.position.set(0, 0.66, 0.186); mid.rotation.x = 0.08; g.add(mid);
    const front = rbox(0.34, 0.02, 0.02, M.wood, 0.004); front.position.set(0, 0.15, -0.17); g.add(front);
  }
  item('chairA', -0.86, DZ + 0.04, Math.PI / 2 + 0.12, [0.44, 0.44], chair, 4);
  item('chairB', 0.86, DZ - 0.02, -Math.PI / 2 - 0.1, [0.44, 0.44], chair, 4);
  item('fridge', 0.25, -D / 2 + 0.37, -Math.PI / 2, [0.5, 0.52], (g) => {   // v7.9: under the window
    const body = rbox(0.48, 0.85, 0.5, M.white, 0.02); body.position.y = 0.425; g.add(body);
    const seam = mesh(new THREE.BoxGeometry(0.004, 0.004, 0.46), M.cove); seam.position.set(0.241, 0.63, 0); g.add(seam);
    const handle = rbox(0.03, 0.22, 0.02, M.alu, 0.006); handle.position.set(0.26, 0.42, -0.19); g.add(handle);
    // v7.10 (dormscape, Dec 3): a proper microwave: a satin white case, a door with a framed dark window (left, as you face it) and a pull
    // handle, and a control strip (right) with a little display and buttons (the old flat panels read as loose boxes)
    const mwCase = new THREE.MeshStandardMaterial({ color: '#ecebe7', roughness: 0.5, metalness: 0.04 });
    const mwGlass = new THREE.MeshStandardMaterial({ color: '#141516', roughness: 0.32, metalness: 0 });
    const mwPanel = new THREE.MeshStandardMaterial({ color: '#d9d8d4', roughness: 0.45 });
    const mw = rbox(0.36, 0.27, 0.46, mwCase, 0.016); mw.position.set(0.04, 0.986, 0); g.add(mw);
    const door = rbox(0.012, 0.238, 0.33, mwCase, 0.008); door.position.set(0.226, 0.986, 0.058); g.add(door);
    const win = rbox(0.004, 0.15, 0.23, mwGlass, 0.004); win.position.set(0.233, 0.99, 0.07); g.add(win);
    const pullH = rbox(0.016, 0.15, 0.014, M.alu, 0.006); pullH.position.set(0.24, 0.99, -0.085); g.add(pullH);
    const strip = rbox(0.008, 0.238, 0.088, mwPanel, 0.005); strip.position.set(0.224, 0.986, -0.167); g.add(strip);
    const disp = rbox(0.004, 0.026, 0.06, mwGlass, 0.002); disp.position.set(0.229, 1.074, -0.167); g.add(disp);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const bt = rbox(0.004, 0.014, 0.016, M.metalDark, 0.002); bt.position.set(0.229, 1.035 - r * 0.026, -0.189 + c * 0.022); g.add(bt); }
    const dial = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 20), M.metalDark); dial.rotation.z = Math.PI / 2; dial.position.set(0.23, 0.9, -0.167); g.add(dial);
  }, 5);
  item('hamper', W / 2 - 0.36, 1.25, 0, null, (g) => {
    const h = mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.52, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#8a8478', map: knit, roughness: 0.95, side: THREE.DoubleSide })); h.position.y = 0.26; g.add(h);
    const cl = mesh(new THREE.SphereGeometry(0.2, 20, 12), V.duvetB); cl.scale.set(1, 0.45, 1); cl.position.y = 0.5; g.add(cl);
  }, 7);
  item('lamp', -W / 2 + 0.13, DZ + 0.36, 1.37, null, (g) => {
    const lb = mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.018, 32), M.metalDark); lb.position.y = 0.77; g.add(lb);
    const arm = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.4, 10), M.metalDark); arm.position.set(0.03, 0.96, 0.03); arm.rotation.z = -0.18; g.add(arm);
    const shadeM = mesh(new THREE.CylinderGeometry(0.03, 0.09, 0.12, 32, 1, true), M.lampShade); shadeM.position.set(0.09, 1.13, 0.06); shadeM.rotation.z = 0.5; g.add(shadeM);
    const bulb = mesh(new THREE.SphereGeometry(0.025, 16, 12), M.lampBulb, false, false); bulb.position.set(0.1, 1.11, 0.06); g.add(bulb);
  }, 9);
  item('laptop', W / 2 - 0.36, DZ - 0.02, -Math.PI / 2 + 0.06, null, (g) => { const base = rbox(0.32, 0.014, 0.22, M.alu, 0.006); base.position.y = 0.769; g.add(base); const lid = new THREE.Group(); lid.position.set(0, 0.776, -0.108); lid.rotation.x = -0.28; g.add(lid); const back = rbox(0.32, 0.21, 0.007, M.alu, 0.004); back.position.y = 0.105; lid.add(back); const scr = mesh(new THREE.PlaneGeometry(0.296, 0.19), M.screen, false, false); scr.position.set(0, 0.108, 0.0042); lid.add(scr); }, 10);
  item('books', -W / 2 + 0.14, DZ - 0.3, Math.PI / 2 + 0.15, null, (g) => { let y = 0.761; ['#6f7d64', '#c9b79a', '#8a5a44'].forEach((c, i) => { const h = 0.028 + i * 0.006, b = rbox(0.17 - i * 0.012, h, 0.23 - i * 0.01, new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }), 0.003); b.position.set(i * 0.006, y + h / 2, 0); b.rotation.y = (i - 1) * 0.08; g.add(b); y += h; }); const mug = mesh(new THREE.CylinderGeometry(0.038, 0.035, 0.09, 28), M.ceramic); mug.position.set(-0.12, 0.806, 0.18); g.add(mug); }, 11);
  item('plant', 0.68, -D / 2, 0, null, (g) => { const pot = mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.1, 24), M.terracotta); pot.position.y = WIN.sill + 0.05; g.add(pot); for (let i = 0; i < 8; i++) { const l = mesh(leafGeometry(rr(0.22, 0.36), rr(0.03, 0.045)), M.leaf); const a = (i / 8) * 6.28 + rr(-0.2, 0.2); l.position.set(Math.cos(a) * 0.02, WIN.sill + 0.09, Math.sin(a) * 0.02); l.rotation.set(Math.sin(a) * 0.18, a, Math.cos(a) * 0.18); g.add(l); } }, 12);
  const tapeBits = (g, w, h) => { for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const t = mesh(new THREE.BoxGeometry(0.05, 0.018, 0.002), M.tape, false, false); t.position.set(sx * (w / 2 - 0.01), sy * (h / 2 - 0.01), 0.002); t.rotation.z = sx * sy * 0.75; g.add(t); } };
  ctx.posters = [];
  // v27: framed prints in thin oak frames with a cream mat (Higgsfield art via opts.assets; drawn posters until they load)
  function poster(x, y, z, w, h, kind, ry, file) {
    const fw = 0.022, mw = Math.min(w, h) * 0.09, aw = w - 2 * (fw + mw), ah = h - 2 * (fw + mw);
    const c = cnv(Math.round(aw * 600), Math.round(ah * 600)), t = tex(c, true, false), m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }); const ps = { c, t, kind, loaded: false }; ctx.posters.push(ps);
    if (file) asset(file, (pt) => { ps.loaded = true; m.map = pt; m.needsUpdate = true; });
    return item('poster' + kind, x, z, ry, null, (g) => { const inner = new THREE.Group(); inner.position.set(0, y, 0.004); g.add(inner);
      for (const [px, py, bw, bh] of [[0, h / 2 - fw / 2, w, fw], [0, -h / 2 + fw / 2, w, fw], [-w / 2 + fw / 2, 0, fw, h - 2 * fw], [w / 2 - fw / 2, 0, fw, h - 2 * fw]]) { const f = rbox(bw, bh, 0.026, M.wood, 0.004, 2); f.position.set(px, py, 0.013); inner.add(f); }
      const mat = mesh(new THREE.PlaneGeometry(w - 2 * fw, h - 2 * fw), M.mat, false, true); mat.position.z = 0.006; inner.add(mat);
      const art = mesh(new THREE.PlaneGeometry(aw, ah), m, false, true); art.position.z = 0.0075; inner.add(art); }, 13 + kind); }
  M.mat = new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.85 });
  poster(W / 2 - 0.004, 1.6, -1.5, 0.5, 0.66, 0, -Math.PI / 2, 'art-hills.webp');
  poster(W / 2 - 0.004, 1.47, -0.85, 0.46, 0.36, 1, -Math.PI / 2, 'art-olive.webp');
  poster(-W / 2 + 0.004, 1.42, -0.86, 0.7, 0.5, 2, Math.PI / 2, 'art-lake.webp');
  item('cork', 1.43, -D / 2 + 0.012, 0, null, (g) => { const f = rbox(0.56, 0.42, 0.02, M.woodDark, 0.004); f.position.y = 1.55; g.add(f); const ck = mesh(new THREE.PlaneGeometry(0.5, 0.36), M.cork, false, true); ck.position.set(0, 1.55, 0.011); g.add(ck);
    const notes = ['#f2e2b3', '#e9ece6', '#d7e0cc', '#f0d8c6', '#f6f3ec'], pin = new THREE.MeshStandardMaterial({ color: '#b8714f', roughness: 0.4 });
    for (const [x, y, w, h, c, rz] of [[-0.16, 1.62, 0.09, 0.09, 0, -0.08], [-0.05, 1.47, 0.1, 0.07, 1, 0.06], [0.17, 1.64, 0.08, 0.1, 2, 0.1], [0.15, 1.46, 0.09, 0.09, 3, -0.12], [0.04, 1.63, 0.1, 0.075, 4, 0.03]]) { const n = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: notes[c], roughness: 0.85 }), false, true); n.position.set(x, y, 0.013 + c * 0.0006); n.rotation.z = rz; g.add(n); const pn = mesh(new THREE.SphereGeometry(0.007, 10, 8), pin, false, false); pn.position.set(x, y + h / 2 - 0.012, 0.02); g.add(pn); }
    ctx.corkG = g; }, 15);
  const bulbs = []; ctx.bulbs = bulbs;
  item('lights', 0, 0, 0, null, (g) => {
    const runs = [[[-0.35, 2.3, -D / 2 + 0.04], [0.75, 2.3, -D / 2 + 0.04], [W / 2 - 0.05, 2.3, -D / 2 + 0.04]], [[W / 2 - 0.04, 2.3, -D / 2 + 0.06], [W / 2 - 0.04, 2.3, -0.9], [W / 2 - 0.04, 2.3, 0.9]]];
    for (const run of runs) { const curve = stringCurve(run.map((a) => new THREE.Vector3(...a)), 0.15); g.add(mesh(new THREE.TubeGeometry(curve, 160, 0.0035, 6, false), M.wire, false, false)); const L = curve.getLength(), n = Math.floor(L / 0.15); for (let i = 1; i < n; i++) { const p = curve.getPointAt(i / n), b = mesh(new THREE.SphereGeometry(0.019, 14, 10), M.bulb, false, false); b.position.copy(p); b.position.y -= 0.022; g.add(b); bulbs.push(b); } }
  }, 16);

  // tape outlines
  const tapeGroup = new THREE.Group(); scene.add(tapeGroup); ctx.tapeStrips = []; let si = 0;
  for (const r of tapeRects) { const g = new THREE.Group(); g.position.set(r.x, 0.0035, r.z); g.rotation.y = r.ry; tapeGroup.add(g); for (const [x, z, len, rot] of [[0, -r.d / 2, r.w + 0.03, 0], [0, r.d / 2, r.w + 0.03, 0], [-r.w / 2, 0, r.d + 0.03, Math.PI / 2], [r.w / 2, 0, r.d + 0.03, Math.PI / 2]]) { const s = mesh(new THREE.BoxGeometry(len, 0.0012, 0.048), M.tape, false, true); s.position.set(x + rr(-0.006, 0.006), 0, z + rr(-0.006, 0.006)); s.rotation.y = rot + rr(-0.008, 0.008); g.add(s); ctx.tapeStrips.push({ m: s, i: si++ }); } }

  // ghosts
  ctx.ghostMat = new THREE.LineBasicMaterial({ color: '#3f8ad8', transparent: true, opacity: 0 });
  ctx.ghostFill = new THREE.MeshBasicMaterial({ color: '#3f8ad8', transparent: true, opacity: 0, depthWrite: false });
  const ghostRoot = new THREE.Group(); scene.add(ghostRoot);
  for (const it of items) { it.group.updateMatrixWorld(true); const gg = new THREE.Group(); ghostRoot.add(gg); it.ghost = gg; it.group.traverse((o) => { if (!o.isMesh || o.material === M.screen || o.material === M.bulb || o.material === M.wire) return; const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 28), ctx.ghostMat); e.matrixAutoUpdate = false; e.matrix.copy(o.matrixWorld); gg.add(e); const f = new THREE.Mesh(o.geometry, ctx.ghostFill); f.matrixAutoUpdate = false; f.matrix.copy(o.matrixWorld); gg.add(f); }); }

  // ----- lights -----
  RectAreaLightUniformsLib.init();
  const winLight = new THREE.RectAreaLight('#ffe4c2', 4, WIN.x1 - WIN.x0, WIN.top - WIN.sill);
  winLight.position.set((WIN.x0 + WIN.x1) / 2, (WIN.sill + WIN.top) / 2, -D / 2 + 0.02); winLight.lookAt(winLight.position.x, winLight.position.y, 5); scene.add(winLight); ctx.winLight = winLight;
  const sunDir = new THREE.Vector3(-0.3, 0.5, -1).normalize(); ctx.sunDir = sunDir;
  const sun = new THREE.DirectionalLight('#ffc58a', 6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 30 });
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2.5;
  sun.target.position.set(0.3, 0, -0.6); sun.position.copy(sun.target.position).addScaledVector(sunDir, 12); scene.add(sun, sun.target); ctx.sun = sun;
  const fill = new THREE.DirectionalLight('#f6efe4', 0.18); fill.position.set(-1, 2, 6); scene.add(fill); ctx.fill = fill;
  const lampLight = new THREE.SpotLight('#ffc98a', 0, 3, 0.95, 0.6, 2); lampLight.position.set(-W / 2 + 0.21, 1.11, DZ + 0.27); lampLight.target.position.set(-W / 2 + 0.42, 0.76, DZ); scene.add(lampLight, lampLight.target); ctx.lampLight = lampLight;
  const s1 = new THREE.PointLight('#ffb35f', 0, 6, 2); s1.position.set(0.6, 2.0, -D / 2 + 0.45);
  const s2 = new THREE.PointLight('#ffb35f', 0, 6, 2); s2.position.set(W / 2 - 0.45, 2.0, -0.4);
  const s3 = new THREE.PointLight('#ffb070', 0, 5, 2); s3.position.set(0, 1.4, 0.1);   // v7.9: warm fill in the middle of the room, between the two desks
  scene.add(s1, s2, s3); ctx.strLights = [s1, s2]; ctx.bounce = s3;

  // ----- light shafts + dust (window sunbeam) -----
  const ldir = sunDir.clone().negate();
  const shaftMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color('#ffd2a0') }, uOpacity: { value: 0.0 }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 uColor; uniform float uOpacity; uniform float uTime; varying vec2 vUv; void main(){ float e = smoothstep(0.0,0.2,vUv.x)*smoothstep(1.0,0.8,vUv.x); float f = smoothstep(0.0,0.06,vUv.y)*(1.0-smoothstep(0.3,1.0,vUv.y)); float s = 0.7+0.3*sin(vUv.x*31.0+uTime*0.25)*sin(vUv.x*11.0-uTime*0.1); gl_FragColor = vec4(uColor, uOpacity*e*f*s); }' });
  ctx.shaftMat = shaftMat;
  const shafts = new THREE.Group(); scene.add(shafts); ctx.shafts = shafts;
  const zw = -D / 2 + 0.02, Ls = 3.4, y0 = WIN.sill + 0.04, y1 = blindBottom - 0.01, xa = WIN.x0 + 0.06, xb = WIN.x1 - 0.06;
  const quad = (a, b) => { const c = b.clone().addScaledVector(ldir, Ls), d = a.clone().addScaledVector(ldir, Ls); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, d.x, d.y, d.z], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, shaftMat); m.frustumCulled = false; shafts.add(m); };
  for (let i = 0; i < 6; i++) { const y = lerp(y0, y1, (i + 0.5) / 6); quad(new THREE.Vector3(xa, y, zw), new THREE.Vector3(xb, y, zw)); }
  for (let i = 0; i < 6; i++) { const x = lerp(xa, xb, (i + 0.5) / 6); quad(new THREE.Vector3(x, y0, zw), new THREE.Vector3(x, y1, zw)); }
  const N = 520, dp = new Float32Array(N * 3), ds = new Float32Array(N), r3 = mulberry32(9);
  for (let i = 0; i < N; i++) { const p = new THREE.Vector3(lerp(xa, xb, r3()), lerp(y0, y1, r3()), zw).addScaledVector(ldir, 0.15 + r3() * 2.4); dp.set([p.x, p.y, p.z], i * 3); ds[i] = r3(); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('aSeed', new THREE.BufferAttribute(ds, 1));
  const dustMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPx: { value: 60 } },
    vertexShader: 'attribute float aSeed; uniform float uTime; uniform float uOpacity; uniform float uPx; varying float vA; void main(){ vec3 p=position; p.x+=sin(uTime*0.13+aSeed*31.0)*0.05; p.y+=sin(uTime*0.09+aSeed*17.0)*0.05; p.z+=cos(uTime*0.11+aSeed*23.0)*0.05; vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=uPx*(0.5+aSeed)/-mv.z; vA=uOpacity*(0.35+0.65*(0.5+0.5*sin(uTime*0.7+aSeed*40.0))); }',
    fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.05,d); gl_FragColor=vec4(1.0,0.88,0.7,a*vA); }' });
  const dust = new THREE.Points(dg, dustMat); dust.frustumCulled = false; scene.add(dust); ctx.dustMat = dustMat;
  homeDecor(ctx);
  if (ctx.holiday) holidayDecor(ctx, blindBottom);
}

// ---------- v27: the things that make it home ----------
// (dormscape, Dec 15: "dont change the room, just change the decorations, make it cozier and more gender neutral and add
// more things to make it feel like home"). Same layout; added: linen curtains on a rod, an oak shelf over the left bed
// (books, a trailing pothos, a candle), a line of instant photos on twine, a framed lake print, a fiddle-leaf fig in a
// woven basket by the window (the tree takes its place at the holidays), a candle, a photo and a succulent on the left
// desk, a mug and a pothos on the right one, and a knit pouf on the rug. None of it joins the tape / ghost intro.
function homeDecor(ctx) {
  const { scene, M, F, asset } = ctx, root = new THREE.Group(); scene.add(root); ctx.decor = root;
  const hr = mulberry32(77), hrr = (a, b) => a + (b - a) * hr();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6 }, o));
  const DT = 0.761, DZ = 0.42;
  // curtains: two gathered linen panels on a slim dark rod, ending just above the right bed's headboard
  { const zr = -D / 2 + 0.075, yr = 2.21, x0 = WIN.x0 - 0.28, x1 = WIN.x1 + 0.28;
    const rod = mesh(new THREE.CylinderGeometry(0.0095, 0.0095, x1 - x0, 16), M.metalDark); rod.rotation.z = Math.PI / 2; rod.position.set((x0 + x1) / 2, yr, zr); root.add(rod);
    for (const x of [x0, x1]) { const f = mesh(new THREE.SphereGeometry(0.019, 16, 12), M.metalDark); f.position.set(x, yr, zr); root.add(f); const br = rbox(0.014, 0.05, zr + D / 2 + 0.01, M.metalDark, 0.003); br.position.set(x + (x < 0 ? 0.04 : -0.04), yr + 0.01, (zr - D / 2) / 2); root.add(br); }
    const ringM = std('#2b2d30', { metalness: 0.6, roughness: 0.35 });
    for (const [cx, w, seed] of [[WIN.x0 - 0.13, 0.3, 4], [WIN.x1 + 0.13, 0.28, 8]]) {
      const len = yr - 0.02 - 1.025, pg = mesh(curtainGeometry(w, len, seed), F.curtain, true, true); pg.position.set(cx, yr - 0.02, zr - 0.012); root.add(pg);
      const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.016, 0.0028, 6, 18), ringM, 6), m4 = new THREE.Matrix4(); for (let i = 0; i < 6; i++) rings.setMatrixAt(i, m4.makeTranslation(cx - w / 2 + 0.02 + i * (w - 0.04) / 5, yr, zr)); root.add(rings);
    } }
  // the shelf over the left bed: oak plank on two dark brackets, books, a pothos letting its vines down, a candle
  const bookCols = ['#6f7d64', '#d8cdb8', '#8a5a44', '#3f4a57', '#c4b393', '#a2603f', '#55624d', '#e6ddcc', '#5d5148'];
  { const g = new THREE.Group(); g.position.set(-W / 2, 0, -1.83); g.rotation.y = Math.PI / 2; root.add(g); const Y = 1.76;
    const pl = rbox(0.72, 0.028, 0.2, M.wood, 0.004); pl.position.set(0, Y - 0.014, 0.1); g.add(pl);
    for (const x of [-0.25, 0.25]) { const v = rbox(0.016, 0.13, 0.012, M.metalDark, 0.003); v.position.set(x, Y - 0.09, 0.006); g.add(v); const h = rbox(0.016, 0.012, 0.16, M.metalDark, 0.003); h.position.set(x, Y - 0.034, 0.085); g.add(h); }
    let x = -0.14;
    for (let i = 0; i < 8; i++) { const t = hrr(0.022, 0.042), h = hrr(0.17, 0.235), d = hrr(0.135, 0.165); const b = rbox(t, h, d, std(bookCols[i % bookCols.length], { roughness: 0.78 }), 0.003); b.position.set(x + t / 2, Y + h / 2, 0.02 + d / 2); b.rotation.y = hrr(-0.03, 0.03); g.add(b); x += t + 0.002; }
    { const t = 0.03, h = 0.2, b = rbox(t, h, 0.15, std('#b9a27e', { roughness: 0.78 }), 0.003); b.position.set(x + 0.05, Y + h / 2 * Math.cos(0.32) + 0.01, 0.1); b.rotation.z = 0.32; g.add(b); }
    // candle jar + a small stack lying flat
    { const jar = mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.075, 24, 1, true), M.glassJar); jar.position.set(0.29, Y + 0.0375, 0.1); g.add(jar); const wax = mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.045, 24), std('#efe6d6', { roughness: 0.5 })); wax.position.set(0.29, Y + 0.023, 0.1); g.add(wax); ctx.flames = ctx.flames || []; const fl = mesh(new THREE.SphereGeometry(0.006, 10, 8), M.flame, false, false); fl.scale.set(1, 2.4, 1); fl.position.set(0.29, Y + 0.062, 0.1); g.add(fl); ctx.flames.push(fl); }
    pothos(g, -0.26, Y, 0.1, 4, 0.42); }
  // a line of instant photos on twine over the left bed (Higgsfield snapshots via polaroids.webp)
  { const z0 = -1.38, z1 = -0.3, y = 1.97, xw = -W / 2 + 0.012, curve = stringCurve([new THREE.Vector3(xw, y, z0), new THREE.Vector3(xw, y, z1)], 0.07);
    root.add(mesh(new THREE.TubeGeometry(curve, 60, 0.0014, 5, false), std('#a88f6c', { roughness: 0.9 }), false, false));
    for (const z of [z0, z1]) { const n = mesh(new THREE.SphereGeometry(0.006, 8, 6), M.metalDark, false, false); n.position.set(xw, y, z); root.add(n); }
    const clip = std('#c9a77b', { roughness: 0.7 }), cards = [];
    const fb = cnv(300, 360), fg = fb.getContext('2d'); fg.fillStyle = '#f7f5f0'; fg.fillRect(0, 0, 300, 360); fg.fillStyle = '#9fae95'; fg.fillRect(22, 22, 256, 256); const fbt = tex(fb, true, false);
    for (let i = 0; i < 5; i++) {
      const p = curve.getPointAt(0.1 + i * 0.2), mat = new THREE.MeshStandardMaterial({ map: fbt, roughness: 0.6 }); cards.push(mat);
      const g = new THREE.Group(); g.position.copy(p); g.rotation.set(0, Math.PI / 2, hrr(-0.09, 0.09)); root.add(g);
      const c = mesh(new THREE.PlaneGeometry(0.1, 0.12), mat, false, true); c.position.set(0, -0.068, 0.001); g.add(c);
      const cl = rbox(0.008, 0.032, 0.006, clip, 0.002); cl.position.set(0, -0.006, 0.004); g.add(cl); }
    ctx.photoMats = cards;
    asset('polaroids.webp', (t) => { const cell = (i) => { const c = t.clone(); c.repeat.set(1 / 3, 1 / 2); c.offset.set((i % 3) / 3, i < 3 ? 0.5 : 0); c.needsUpdate = true; return c; };
      cards.forEach((m, i) => { m.map = cell(i); m.needsUpdate = true; }); if (ctx.deskPhoto) { ctx.deskPhoto.map = cell(5); ctx.deskPhoto.color.set('#ffffff'); ctx.deskPhoto.needsUpdate = true; } }); }
  // the fiddle-leaf fig in a woven basket (the tree stands here at the holidays)
  const figLeaf = (() => { const c = cnv(128, 256), g = c.getContext('2d'); g.fillStyle = '#4a6b3a'; g.beginPath(); g.moveTo(64, 250); g.bezierCurveTo(-10, 200, 0, 40, 64, 6); g.bezierCurveTo(128, 40, 138, 200, 64, 250); g.fill(); g.strokeStyle = 'rgba(200,220,160,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 250); g.lineTo(64, 20); g.stroke(); const t = tex(c, true, false); return std('#ffffff', { map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5 }); })();
  asset('leaf-fig.webp', (t) => { figLeaf.map = t; figLeaf.needsUpdate = true; });
  if (!ctx.holiday) { const g = new THREE.Group(); g.position.set(-0.37, 0, -1.97); root.add(g);
    const bk = mesh(new THREE.CylinderGeometry(0.16, 0.135, 0.3, 32, 1, true), F.basket); bk.position.y = 0.15; g.add(bk);
    const rim = mesh(new THREE.TorusGeometry(0.158, 0.012, 8, 32), F.basket); rim.rotation.x = Math.PI / 2; rim.position.y = 0.3; g.add(rim);
    const soil = mesh(new THREE.CircleGeometry(0.15, 24), M.soil, false, true); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.27; g.add(soil);
    const pts = [new THREE.Vector3(0, 0.27, 0), new THREE.Vector3(0.015, 0.6, 0.01), new THREE.Vector3(-0.01, 0.95, 0.02), new THREE.Vector3(0.02, 1.28, 0)];
    const stem = new THREE.CatmullRomCurve3(pts); g.add(mesh(new THREE.TubeGeometry(stem, 30, 0.011, 8, false), std('#6b5843', { roughness: 0.9 })));
    const n = 30, im = new THREE.InstancedMesh(leafCard(0.165, 0.33, 0.06), figLeaf, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    for (let i = 0; i < n; i++) { const t = 0.26 + 0.74 * (i / (n - 1)), pt = stem.getPointAt(Math.min(1, t)), a = i * 2.4 + hrr(-0.3, 0.3), tilt = lerp(1.35, 0.3, t) + hrr(-0.15, 0.15), s = lerp(1.0, 0.68, t) * hrr(0.85, 1.12);
      e.set(0, a, 0, 'YXZ'); e.x = -tilt; q.setFromEuler(e); m4.compose(pt, q, new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, col.setRGB(hrr(0.78, 0.95), hrr(0.85, 1.0), hrr(0.78, 0.92))); }
    im.castShadow = true; im.receiveShadow = true; g.add(im); }
  // left desk: a candle, a framed snapshot, a succulent
  { const g = new THREE.Group(); root.add(g);
    const jar = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.09, 24, 1, true), M.glassJar); jar.position.set(-1.6, DT + 0.045, 0.52); g.add(jar);
    const wax = mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.06, 24), std('#ece2d0', { roughness: 0.5 })); wax.position.set(-1.6, DT + 0.03, 0.52); g.add(wax);
    const lid = mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.008, 24), M.wood); lid.position.set(-1.53, DT + 0.004, 0.6); g.add(lid);
    const fl = mesh(new THREE.SphereGeometry(0.007, 10, 8), M.flame, false, false); fl.scale.set(1, 2.4, 1); fl.position.set(-1.6, DT + 0.076, 0.52); g.add(fl); ctx.flames.push(fl);
    const fr = new THREE.Group(); fr.position.set(-1.69, DT, 0.3); fr.rotation.set(0, Math.PI / 2 + 0.35, 0); g.add(fr);
    const fb = rbox(0.11, 0.135, 0.012, M.woodDark, 0.003); fb.position.set(0, 0.068, 0); fb.rotation.x = -0.12; fr.add(fb);
    const ph = mesh(new THREE.PlaneGeometry(0.086, 0.103), new THREE.MeshStandardMaterial({ color: '#cfc6b5', roughness: 0.5 }), false, false); ph.position.set(0, 0.068 + 0.0008, 0.0068); ph.rotation.x = -0.12; fr.add(ph); ctx.deskPhoto = ph.material;
    const pot = mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.07, 20), std('#e8e1d4', { roughness: 0.35 })); pot.position.set(-1.27, DT + 0.035, 0.02); g.add(pot);
    const su = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 10, 8), std('#7f9a78', { roughness: 0.6 }), 14), o = new THREE.Object3D(); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = i < 5 ? 0.01 : 0.026; o.scale.set(0.8, 1.6, 0.45); o.position.set(-1.27 + Math.cos(a) * r, DT + 0.08 + (i < 5 ? 0.012 : 0), 0.02 + Math.sin(a) * r); o.rotation.set(Math.sin(a) * (i < 5 ? 0.3 : 0.9), -a, Math.cos(a) * (i < 5 ? 0.3 : 0.9)); o.updateMatrix(); su.setMatrixAt(i, o.matrix); } su.castShadow = true; g.add(su); }
  // right desk: a mug of tea and a pothos
  { const mug = mesh(new THREE.CylinderGeometry(0.04, 0.037, 0.095, 28), std('#9aa58c', { roughness: 0.3 })); mug.position.set(1.6, DT + 0.0475, 0.74); root.add(mug);
    const h = mesh(new THREE.TorusGeometry(0.024, 0.007, 8, 16, Math.PI), std('#9aa58c', { roughness: 0.3 })); h.position.set(1.6, DT + 0.05, 0.78); h.rotation.set(0, Math.PI / 2, -Math.PI / 2); root.add(h);
    const g = new THREE.Group(); g.position.set(1.6, 0, 0.02); root.add(g); const pot = mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.1, 22), std('#c98a68', { roughness: 0.85 })); pot.position.y = DT + 0.05; g.add(pot);
    pothos(g, 0, DT + 0.1, 0, 3, 0.3, true); }
  // a chunky knit pouf at the edge of the rug
  { const pf = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.28, 40, 6), F.pouf); const p = pf.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - Math.pow(Math.abs(y) / 0.14, 3) * 0.12; p.setX(i, p.getX(i) * (y > 0.13 || y < -0.13 ? 0.93 : k + 0.06)); p.setZ(i, p.getZ(i) * (y > 0.13 || y < -0.13 ? 0.93 : k + 0.06)); } pf.geometry.computeVertexNormals(); pf.position.set(0.4, 0.14, -0.64); root.add(pf); }
  // two woven seagrass plates on the window wall over the left bed
  { const c = cnv(512, 512), g = c.getContext('2d'), r5 = mulberry32(5); g.fillStyle = '#c4a57a'; g.fillRect(0, 0, 512, 512);
    for (let r = 4; r < 256; r += 7) { g.strokeStyle = r5() < 0.5 ? 'rgba(120,88,52,0.55)' : 'rgba(236,214,176,0.6)'; g.lineWidth = 4; g.beginPath(); g.arc(256, 256, r, 0, 6.283); g.stroke(); for (let k = 0; k < r / 3; k++) { const a = r5() * 6.283; g.strokeStyle = 'rgba(90,64,36,0.35)'; g.lineWidth = 1.2; g.beginPath(); g.arc(256, 256, r - 2, a, a + 0.05); g.stroke(); } }
    const t = tex(c, true, false), wm = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2.5, roughness: 0.95 }), em = new THREE.MeshStandardMaterial({ color: '#a88a62', roughness: 0.95 });
    for (const [x, y, r] of [[-1.27, 1.67, 0.17], [-0.96, 1.45, 0.11]]) { const d = mesh(new THREE.CylinderGeometry(r, r * 0.9, 0.025, 48), [em, wm, em]); d.rotation.x = Math.PI / 2; d.position.set(x, y, -D / 2 + 0.014); root.add(d); } }

  function pothos(g, x, y, z, vines, drop, upright) {
    const vm = std('#4e6b3c', { roughness: 0.7 }), leafG = heartShape(0.05), leaves = [];
    if (!upright) { const pot = mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.085, 22), std('#e9e3d8', { roughness: 0.35 })); pot.position.set(x, y + 0.0425, z); g.add(pot); }
    const top = upright ? y : y + 0.08;
    for (let v = 0; v < vines; v++) {
      const a = (v / vines) * 6.283 + 0.4, pts = upright
        ? [new THREE.Vector3(x, top, z), new THREE.Vector3(x + Math.cos(a) * 0.06, top + 0.08, z + Math.sin(a) * 0.06), new THREE.Vector3(x + Math.cos(a) * 0.14, top + 0.06, z + Math.sin(a) * 0.14), new THREE.Vector3(x + Math.cos(a) * 0.2, top - drop * (v === 0 ? 0.9 : 0.25), z + Math.sin(a) * 0.17)]
        : [new THREE.Vector3(x, top, z), new THREE.Vector3(x + 0.03 * Math.cos(a), top + 0.02, 0.17), new THREE.Vector3(x + 0.05 * Math.sin(a * 2), top - 0.06, 0.215), new THREE.Vector3(x + 0.08 * Math.sin(a), top - drop * (0.55 + 0.45 * (v % 2)), 0.225 + 0.015 * v)];
      const c = new THREE.CatmullRomCurve3(pts); g.add(mesh(new THREE.TubeGeometry(c, 40, 0.0022, 5, false), vm, false, false));
      const nl = upright ? 7 : 11; for (let i = 0; i < nl; i++) { const t = 0.08 + 0.92 * (i / (nl - 1)), p = c.getPointAt(t), tg = c.getTangentAt(t); leaves.push({ p, a: Math.atan2(tg.x, tg.z) + (i % 2 ? 1.2 : -1.2), s: lerp(1.15, 0.6, t) * hrr(0.85, 1.1) }); }
    }
    const im = new THREE.InstancedMesh(leafG, std('#ffffff', { side: THREE.DoubleSide, roughness: 0.45 }), leaves.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    leaves.forEach((l, i) => { e.set(-1.9 + hrr(-0.3, 0.3), l.a, hrr(-0.3, 0.3), 'YXZ'); q.setFromEuler(e); m4.compose(l.p, q, new THREE.Vector3(l.s, l.s, l.s)); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(['#4f7a3d', '#5d8a46', '#6c9850', '#8aa860'][i % 4])); });
    im.castShadow = true; g.add(im);
  }
}

// ---------- v24: the holidays ----------
function holidayDecor(ctx, blindBottom) {
  const { scene, M } = ctx, root = new THREE.Group(); scene.add(root);
  const hr = mulberry32(25), hrr = (a, b) => a + (b - a) * hr();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6 }, o));
  const needles = noiseTexture('#9a9a9a', 0.5, 256); needles.repeat.set(4, 2);
  const green = std('#21492c', { roughness: 0.86, bumpMap: needles, bumpScale: 3 });
  // the tree: five bushy tiers on a red stand, between the left bed and the fridge
  const TX = -0.37, TZ = -1.86, base = 0.2, tiers = [];
  const tree = new THREE.Group(); tree.position.set(TX, 0, TZ); root.add(tree);
  { const st = mesh(new THREE.CylinderGeometry(0.12, 0.1, base, 28), std('#9b1d22', { roughness: 0.45 })); st.position.y = base / 2; tree.add(st);
    const rim = mesh(new THREE.TorusGeometry(0.12, 0.008, 8, 40), std('#d8b25a', { metalness: 0.7, roughness: 0.3 })); rim.rotation.x = Math.PI / 2; rim.position.y = base; tree.add(rim);
    const trunk = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.2, 12), std('#5b3a24', { roughness: 0.9 })); trunk.position.y = base + 0.06; tree.add(trunk); }
  for (let k = 0; k < 5; k++) {
    const r = 0.36 - k * 0.062, h = 0.4 - k * 0.035, y = base + 0.1 + k * 0.205;
    const geo = new THREE.ConeGeometry(r, h, 30, 4, true); const pos = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {   // bushy: push each vertex in or out a little, and let the rim droop
      v.fromBufferAttribute(pos, i); const rad = Math.hypot(v.x, v.z); if (rad < 1e-4) continue;
      const a = Math.atan2(v.z, v.x), j = 1 + 0.09 * Math.sin(a * 9 + k * 1.7) + 0.05 * Math.sin(a * 23 + k) + hrr(-0.03, 0.03);
      v.x *= j; v.z *= j; if (v.y < -h / 2 + 0.01) v.y -= 0.025 * (0.5 + 0.5 * Math.sin(a * 9 + k * 1.7)); pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals(); const c = mesh(geo, green); c.position.y = y + h / 2; tree.add(c); tiers.push({ r, h, y });
  }
  const topY = tiers[4].y + tiers[4].h;
  const onTree = (k, f, a, out = 0.012) => { const t = tiers[k], rad = t.r * (1 - f) * 0.98 + out; return new THREE.Vector3(Math.cos(a) * rad, t.y + f * t.h, Math.sin(a) * rad); };
  // baubles: one instanced draw
  { const cols = ['#c0262d', '#d8a640', '#d9dde3', '#c0262d', '#2f4f8f', '#d8a640'], n = 46;
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 14, 10), std('#ffffff', { roughness: 0.22, metalness: 0.55 }), n);
    const m4 = new THREE.Matrix4(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const k = i % 5, p = onTree(k, hrr(0.08, 0.7), hrr(0, 6.283), 0.01), s = hrr(0.8, 1.25) * (k > 3 ? 0.8 : 1); m4.compose(p, new THREE.Quaternion(), new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(cols[i % cols.length])); }
    im.castShadow = true; tree.add(im); }
  // its lights: a warm spiral, one instanced draw, unlit so the bloom picks them up
  const lightMat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  { const n = 84, im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.009, 8, 6), lightMat, n), m4 = new THREE.Matrix4(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const s = i / n, k = Math.min(4, Math.floor(s * 5)), f = s * 5 - k, a = s * 6.283 * 5.5 + k * 0.6; m4.makeTranslation(onTree(k, 0.12 + f * 0.7, a, 0.016)); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(i % 5 === 2 ? '#ffe9c4' : '#ffc46a')); }
    tree.add(im); }
  // the star
  const starMat = std('#e9b949', { metalness: 0.6, roughness: 0.28, emissive: new THREE.Color('#ffc65a'), emissiveIntensity: 0.4 });
  { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.026 : 0.064; if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.center();
    const star = mesh(g, starMat); star.position.set(0, topY + 0.045, 0.01); star.rotation.y = 0.12; tree.add(star); }
  // presents under it
  const present = (x, z, w, h, d, ry, box, ribbon) => {
    const g = new THREE.Group(); g.position.set(TX + x, 0, TZ + z); g.rotation.y = ry; root.add(g);
    const b = rbox(w, h, d, std(box, { roughness: 0.55 }), 0.006); b.position.y = h / 2; g.add(b);
    const rm = std(ribbon, { roughness: 0.35, metalness: 0.25 });
    const r1 = mesh(new THREE.BoxGeometry(w + 0.004, h + 0.004, 0.028), rm); r1.position.y = h / 2; g.add(r1);
    const r2 = mesh(new THREE.BoxGeometry(0.028, h + 0.004, d + 0.004), rm); r2.position.y = h / 2; g.add(r2);
    for (const s of [-1, 1]) { const l = mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 20), rm); l.scale.set(1, 0.7, 1); l.position.set(s * 0.026, h + 0.022, 0); l.rotation.set(0, Math.PI / 2, s * 0.5); g.add(l); }
  };
  present(0.2, 0.32, 0.24, 0.15, 0.2, 0.32, '#b3242b', '#e3b65a');
  present(-0.2, 0.3, 0.17, 0.12, 0.17, -0.25, '#2e6a40', '#d33b3b');
  present(0.38, 0.12, 0.14, 0.1, 0.15, 0.6, '#efe7d6', '#c0262d');
  // a wreath hung in the window from the blinds on a red ribbon, between the blinds and the microwave
  { const wy = 1.36, g = new THREE.Group(); g.position.set((WIN.x0 + WIN.x1) / 2, wy, -D / 2 - 0.05); root.add(g);
    const tg = new THREE.TorusGeometry(0.13, 0.04, 14, 48), tp = tg.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < tp.count; i++) { v.fromBufferAttribute(tp, i); const a = Math.atan2(v.y, v.x), j = 1 + 0.06 * Math.sin(a * 17) + hrr(-0.02, 0.02); tp.setXYZ(i, v.x * j, v.y * j, v.z * (1 + hrr(-0.15, 0.15))); }
    tg.computeVertexNormals(); g.add(mesh(tg, green));
    const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 10, 8), std('#b3141c', { roughness: 0.3 }), 14), m4 = new THREE.Matrix4();
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + hrr(-0.15, 0.15), r = 0.13 + hrr(-0.025, 0.025); m4.makeTranslation(Math.cos(a) * r, Math.sin(a) * r, 0.035); bm.setMatrixAt(i, m4); } g.add(bm);
    const rib = std('#b3141c', { roughness: 0.45 });
    const hang = mesh(new THREE.BoxGeometry(0.022, blindBottom - wy - 0.13, 0.004), rib); hang.position.set(0, 0.13 + (blindBottom - wy - 0.13) / 2, 0.01); g.add(hang);
    for (const s of [-1, 1]) { const l = mesh(new THREE.TorusGeometry(0.034, 0.01, 8, 24), rib); l.scale.set(1.25, 0.75, 0.5); l.position.set(s * 0.038, 0.14, 0.045); l.rotation.z = s * 0.35; g.add(l);
      const t = mesh(new THREE.BoxGeometry(0.024, 0.07, 0.005), rib); t.position.set(s * 0.02, 0.1, 0.047); t.rotation.z = s * 0.3; g.add(t); }
    const knot = mesh(new THREE.SphereGeometry(0.017, 12, 8), rib); knot.position.set(0, 0.14, 0.052); g.add(knot); }
  // a Santa hat on the right bed's pillow
  { const g = new THREE.Group(); g.position.set(W / 2 - 0.42, 0.99, -D / 2 + 0.36); g.rotation.set(-0.25, 0.4, -0.55); root.add(g);
    const cg = new THREE.ConeGeometry(0.085, 0.22, 28, 6), cp = cg.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i); const t = (v.y + 0.11) / 0.22; v.x += Math.pow(t, 2.2) * 0.07; v.y -= Math.pow(t, 2.5) * 0.05; cp.setXYZ(i, v.x, v.y, v.z); }
    cg.computeVertexNormals(); const cone = mesh(cg, std('#b8222a', { roughness: 0.8 })); cone.position.y = 0.11; g.add(cone);
    const fur = std('#f3efe7', { roughness: 0.95, bumpMap: needles, bumpScale: 2 });
    const brim = mesh(new THREE.TorusGeometry(0.085, 0.024, 12, 36), fur); brim.rotation.x = Math.PI / 2; brim.position.y = 0.01; g.add(brim);
    const pom = mesh(new THREE.SphereGeometry(0.026, 14, 10), fur); pom.position.set(0.075, 0.17, 0); g.add(pom); }
  // the string lights in colour
  const bulbCols = ['#ff3b30', '#34c46a', '#ffb02e', '#3f7bff'];
  const bulbMats = bulbCols.map((c) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.55), emissive: new THREE.Color(c), emissiveIntensity: 0, roughness: 0.3 }));
  (ctx.bulbs || []).forEach((b, i) => { b.material = bulbMats[i % bulbMats.length]; });
  // v25 (user, Dec 8: "make it way more realistic"): the view is a photograph (opts.holiday.day / .night) set 9 m out and
  // sized to fill the window from wherever the camera goes, so it shifts against the frame like a real view. The snow
  // fills the 6 m between the glass and the view: 3,600 flakes of 3-13 mm, most small, falling at 0.5-1.1 m/s (big
  // flakes slower), all carried by the same slow gusts of wind and each fluttering on its own. Each flake is drawn at its
  // true size for its distance, softened a little by depth of field, lit warm by the room's light near the glass and
  // fading into a cold haze with distance.
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.6), new THREE.MeshBasicMaterial({ color: '#2d3a58', transparent: true, opacity: 0.16, depthWrite: false }));
  haze.position.set(1.85, 1.8, -8.6); root.add(haze);
  const N = 3600, Z0 = -D / 2 - T - 0.04, Z1 = -8.4, sp = new Float32Array(N * 3), ss = new Float32Array(N * 4), sr = mulberry32(31);
  for (let i = 0; i < N; i++) { sp.set([sr(), sr(), lerp(Z0, Z1, Math.pow(sr(), 0.85))], i * 3); ss.set([sr(), sr(), sr(), sr()], i * 4); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aSeed', new THREE.BufferAttribute(ss, 4));
  // the view through the window widens with distance: the band of x and y each depth needs, at the glass and at Z1
  const snowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uWind: { value: 0 }, uPx: { value: 1000 }, uZ: { value: new THREE.Vector2(Z0, Z1) },
      uXL: { value: new THREE.Vector2(-0.75, -0.15) }, uXR: { value: new THREE.Vector2(1.25, 3.7) }, uYB: { value: new THREE.Vector2(0.8, 0.2) }, uYT: { value: new THREE.Vector2(2.25, 3.4) },
      uNear: { value: new THREE.Color('#fff2df') }, uFar: { value: new THREE.Color('#9fb0cf') }, uWarm: { value: 0 }, uDay: { value: 0 } },
    vertexShader: [
      'attribute vec4 aSeed; uniform float uTime; uniform float uWind; uniform float uPx; uniform vec2 uZ; uniform vec2 uXL; uniform vec2 uXR; uniform vec2 uYB; uniform vec2 uYT;',
      'uniform vec3 uNear; uniform vec3 uFar; uniform float uWarm; uniform float uDay; varying vec3 vCol; varying float vA;',
      'void main(){',
      '  float zN = clamp((position.z - uZ.x) / (uZ.y - uZ.x), 0.0, 1.0);',
      '  float xl = mix(uXL.x, uXL.y, zN), xr = mix(uXR.x, uXR.y, zN), yb = mix(uYB.x, uYB.y, zN), yt = mix(uYT.x, uYT.y, zN);',
      '  float d = 0.003 + 0.010 * aSeed.x * aSeed.x;',                                   // diameter in metres: most flakes small
      '  float fall = 0.5 + 0.6 * aSeed.y - d * 18.0;',                                     // big, airy flakes fall slower
      '  float w1 = 0.5 + 1.3 * aSeed.z, ph = aSeed.w * 40.0;',
      '  float fx = sin(uTime * w1 + ph) * (0.03 + 0.05 * aSeed.x) + sin(uTime * w1 * 2.7 + ph * 1.3) * 0.012;',   // flutter
      '  float fz = cos(uTime * w1 * 0.8 + ph * 0.7) * 0.04;',
      '  float hy = yt - yb, hx = xr - xl;',
      '  float y = yt - mod(uTime * fall + position.y * hy, hy);',
      '  float x = xl + mod(position.x * hx + uWind * (0.75 + 0.5 * aSeed.z) + fx, hx);',
      '  vec4 mv = modelViewMatrix * vec4(x, y, position.z + fz, 1.0); float dist = max(0.1, -mv.z);',
      '  gl_Position = projectionMatrix * mv;',
      '  float sz = d * uPx / dist;',                                                      // true size in pixels
      '  float coc = abs(1.0 / 3.4 - 1.0 / dist) * uPx * 0.0032;',                          // a little depth of field
      '  float s = max(1.0, sz + coc);',
      '  gl_PointSize = s * 2.2;',
      '  float energy = min(1.0, (sz * sz) / (s * s) * 1.6 + 0.12);',
      '  float near = exp(-(uZ.x - position.z) / 1.1);',                                    // in the room light that spills out
      '  float tw = 0.78 + 0.22 * sin(uTime * (2.0 + 3.0 * aSeed.z) + ph);',               // a tumbling flake glints
      '  vec3 col = mix(uFar, uNear, near * uWarm + (1.0 - uWarm) * 0.6 + uDay * 0.4);',
      '  vCol = col * (0.55 + 0.45 * (1.0 - zN) + 0.5 * near * uWarm);',
      '  vA = energy * tw * mix(0.95, 0.45, zN) * mix(1.0, 0.8, uDay);',
      '}'].join('\n'),
    fragmentShader: 'varying vec3 vCol; varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float a = exp(-dot(c, c) * 18.0); gl_FragColor = vec4(vCol, a * vA); }' });
  const snow = new THREE.Points(sg, snowMat); snow.frustumCulled = false; root.add(snow);
  let wind = 0, lastNow = 0;
  { const c = cnv(1024, 96), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 96);
    for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 50 - 26 * Math.pow(Math.sin(x / 1024 * Math.PI), 0.6) - 7 * Math.sin(x / 55) - 4 * Math.sin(x / 19));
    g.lineTo(1024, 96); g.closePath(); g.fill();
    const drift = new THREE.Mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0 - 0.1, 0.075), new THREE.MeshStandardMaterial({ map: tex(c, true, false), transparent: true, roughness: 0.9, color: '#f4f7fb', depthWrite: false }));
    drift.position.set((WIN.x0 + WIN.x1) / 2, WIN.sill + 0.085, -D / 2 - T * 0.45 - 0.04); root.add(drift); }
  // frost in the corners of the glass
  { const c = cnv(512, 512), g = c.getContext('2d');
    for (const [x, y] of [[0, 512], [512, 512], [0, 0], [512, 0]]) { const rg = g.createRadialGradient(x, y, 0, x, y, y ? 220 : 120); rg.addColorStop(0, 'rgba(255,255,255,0.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 512, 512); }
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0 - 0.1, WIN.top - WIN.sill - 0.1), new THREE.MeshBasicMaterial({ map: tex(c, true, false), transparent: true, depthWrite: false, opacity: 0.6 }));
    fr.position.set((WIN.x0 + WIN.x1) / 2, (WIN.sill + WIN.top) / 2, -D / 2 - T * 0.45 + 0.004); root.add(fr); }
  // what the frame loop drives: the snow's clock and size, the tree lights, the star and the coloured bulbs
  ctx.holidayTick = (now, on, day, bulbI, reduced) => {
    const t = now / 1000, dt = lastNow ? Math.min(0.05, t - lastNow) : 0; lastNow = t;
    if (!reduced) wind += dt * (0.22 + 0.2 * Math.sin(t * 0.13) + 0.1 * Math.sin(t * 0.41 + 1.7));   // slow gusts, mostly to the right
    snowMat.uniforms.uTime.value = reduced ? 7 : t; snowMat.uniforms.uWind.value = wind;
    snowMat.uniforms.uPx.value = ctx.dustMat.uniforms.uPx.value * (880 / 7) * 1.07;   // drawing-buffer height / tan(fov/2) / 2
    snowMat.uniforms.uWarm.value = on; snowMat.uniforms.uDay.value = day;
    haze.material.color.set('#2d3a58').lerp(new THREE.Color('#e4e9f0'), day); haze.material.opacity = lerp(0.16, 0.1, day);
    lightMat.color.setScalar(lerp(1.0, 3.2, on));
    starMat.emissiveIntensity = lerp(0.35, 2.6, on);
    bulbMats.forEach((m) => { m.emissiveIntensity = bulbI * 0.85; });
  };
}

// ---------- mount ----------
function mount(canvas, opts = {}) {
  const reduced = !!opts.reducedMotion;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve });
  let dprMax = Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.6);
  renderer.setPixelRatio(dprMax);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1a1714');
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 40);
  const assets = opts.assets ? String(opts.assets).replace(/\/?$/, '/') : null;
  const ctx = { scene, camera, renderer, holiday: !!opts.holiday, holidayView: typeof opts.holiday === 'object' ? opts.holiday : null, vibe: opts.vibe || 'cozy', assets,
    view: opts.view || (assets ? { day: assets + 'view-day.webp', night: assets + 'view-night.webp' } : null) }; build(ctx);
  if (opts.onProgress) opts.onProgress(0.55);

  const size = new THREE.Vector2();
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 }));
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, 4, 4);
  gtao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.3, thickness: 1.4, scale: 1.3, samples: 8, distanceFallOff: 1 });
  const gRender = gtao.render.bind(gtao); gtao.render = (...a) => { ctx.shafts.visible = false; gRender(...a); ctx.shafts.visible = true; };
  gtao.enabled = false;   // v21: it drew the whole room a second time each frame
  composer.addPass(gtao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.42, 0.6, 1.0); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const finalPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, grade: { value: new THREE.Vector3(1, 1, 1) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float time; uniform vec2 res; uniform vec3 grade; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } void main(){ vec2 d=vUv-0.5; float r=dot(d,d); vec2 o=d*r*0.006; vec3 c=vec3(texture2D(tDiffuse,vUv+o).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-o).b); float v=smoothstep(0.95,0.2,length(d*vec2(1.0,1.2))); c*=grade; c*=mix(0.88,1.0,v); c+=(h(vUv*res+time)-0.5)*0.03; gl_FragColor=vec4(c,1.0); }' });
  composer.addPass(finalPass);

  // state
  // v7.9 (dormscape, Dec 3): two desks at the beds' feet, fridge + microwave under the window, no dresser, drawer bases.
// v7.8 (dormscape, Dec 3): the door opens straight onto the finished room: no tape, no blueprint, nothing drops in
  let p = 2, target = p, last = performance.now(), running = true, visible = true;
  let entrance = reduced ? 1 : 0, entranceOn = false, lights = 0, lightsT = opts.lights ? 1 : 0, walk = 0, walkT = 0;
  let yaw = 0, pitch = 0, yawT = 0, pitchT = 0, dragYaw = 0, dragPitch = 0, t0 = 0, ready = false;
  lights = lightsT;
  const tgtCol = {}, timers = [];
  const clearTimers = () => { while (timers.length) clearTimeout(timers.pop()); };
  const setTarget = (t, n = true) => { target = t; if (n && opts.onPhase) opts.onPhase(Math.max(0, Math.round(t))); };
  function sequence() { clearTimers(); p = 2; setTarget(2); }
  const V = ctx.V, M = ctx.M;
  function applyVibe(name, instant) {
    const v = VIBES[name] || VIBES.cozy;
    const t = { duvetA: v.duvet, duvetB: v.duvetB, pillow: v.pillow, throwA: v.throw, throwB: v.throwB, bag: v.bag, sheet: v.sheet };
    for (const k in t) { tgtCol[k] = new THREE.Color(t[k]); const mat = k === 'sheet' ? M.sheet : V[k]; if (instant) mat.color.copy(tgtCol[k]); }
    ctx.vibe = name in VIBES ? name : 'cozy';
    rugCanvasDraw(ctx.rugCanvas.getContext('2d'), 512, 768, v); ctx.rugTex.needsUpdate = true; ctx.rugSide.color.set(v.rugBorder);
    // v27: the cozy look uses the Higgsfield rug and plaid when they have loaded; the other vibes keep the drawn rug and knit
    const photo = ctx.vibe === 'cozy' && ctx.rugPhoto; ctx.rugTop.map = photo ? ctx.rugPhoto : ctx.rugTex; ctx.rugTop.bumpMap = photo ? ctx.rugPhoto : ctx.rugTop.bumpMap; ctx.rugTop.needsUpdate = true;
    if (ctx.texPlaid) ctx.useMap(V.throwA, ctx.vibe === 'cozy' ? ctx.texPlaid : ctx.knitProc, ctx.vibe === 'cozy' ? 0.4 : 1.6);
    for (const ps of ctx.posters) { if (ps.loaded) continue; posterDraw(ps.c.getContext('2d'), ps.c.width, ps.c.height, v.poster, ps.kind); ps.t.needsUpdate = true; }
    M.bulb.emissive.set(v.bulb).lerp(new THREE.Color('#fff1dc'), 0.25); ctx.strLights.forEach((l) => l.color.set(v.bulb));
  }
  applyVibe(opts.vibe || 'cozy', true);

  const planEls = new Set(); let aspect = 1;
  function resize() {
    const w = canvas.clientWidth || 2, h = canvas.clientHeight || 2;
    renderer.setSize(w, h, false); renderer.getDrawingBufferSize(size);
    composer.setSize(w, h); gtao.setSize(Math.max(2, size.x >> 1), Math.max(2, size.y >> 1)); bloom.setSize(size.x / 2, size.y / 2); finalPass.uniforms.res.value.set(size.x, size.y);
    ctx.dustMat.uniforms.uPx.value = 7 * size.y / 880;
    aspect = w / h; camera.aspect = aspect; camera.fov = aspect < 1 ? 64 : (aspect < 1.4 ? 56 : 50); camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }); io.observe(canvas);

  const base = new THREE.Vector3(-0.8, 1.36, 2.0), start = new THREE.Vector3(-0.86, 1.42, 3.45), look = new THREE.Vector3(-0.12, 1.27, -2.3);
  const camPos = new THREE.Vector3(), camDir = new THREE.Vector3(), tmp = new THREE.Vector3();
  function updateCamera() {
    const k = easeIO(clamp((entrance - 0.18) / 0.82));
    camPos.lerpVectors(start, base, k); camPos.z -= walk * 0.75; camPos.x += walk * 0.15;
    if (aspect < 1) camPos.z += 0.12;
    camPos.y += Math.sin(performance.now() / 2600) * 0.004;
    const yw = yaw + dragYaw + (1 - k) * -0.04, pt = pitch + dragPitch;
    tmp.copy(look).sub(camPos); const baseYaw = Math.atan2(tmp.x, -tmp.z), basePitch = Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z));
    const Y = baseYaw + yw, P = basePitch + pt;
    camDir.set(Math.sin(Y) * Math.cos(P), Math.sin(P), -Math.cos(Y) * Math.cos(P));
    camera.position.copy(camPos); camera.lookAt(tmp.copy(camPos).add(camDir));
    if (planEls.size) { const tr = `translate(${((camPos.x + W / 2) * 100).toFixed(1)} ${((camPos.z + D / 2) * 100).toFixed(1)}) rotate(${(Y * 180 / Math.PI).toFixed(1)})`; planEls.forEach((el) => el.setAttribute('transform', tr)); }
  }

  // frame-time watchdog: drop resolution, then AO, on slow devices
  let ftAcc = 0, ftN = 0, tier = 0;
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (now - last < 13) return;   // v21: at most ~60 renders a second (a 120 Hz screen draws every other frame)
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) return;
    if (ready && entrance >= 1) { ftAcc += dt; ftN++; if (ftN >= 50) { const avg = ftAcc / ftN; ftAcc = 0; ftN = 0; if (avg > 0.0185 && tier === 0) { tier = 1; renderer.setPixelRatio(1); resize(); } else if (avg > 0.0185 && tier === 1) { tier = 2; renderer.setPixelRatio(0.8); resize(); } } }
    if (entranceOn && entrance < 1) entrance = Math.min(1, entrance + dt / 3.6);
    if (Math.abs(target - p) > 0.0005) { const sp = target > p ? 0.8 : 2.2; p += Math.sign(target - p) * Math.min(Math.abs(target - p), sp * dt); }
    yaw += (yawT - yaw) * Math.min(1, dt * 3); pitch += (pitchT - pitch) * Math.min(1, dt * 3);
    lights += (lightsT - lights) * Math.min(1, dt * 2.6); walk += (walkT - walk) * Math.min(1, dt * 3);
    for (const k in tgtCol) { const c = k === 'sheet' ? M.sheet.color : V[k].color; c.lerp(tgtCol[k], Math.min(1, dt * 7)); }

    // door opens as the loader finishes, then we walk in
    ctx.doorPivot.rotation.y = lerp(0.04, 1.62, easeIO(clamp(entrance / 0.35)));
    // phases
    const tapeOut = 1 - smooth(1.35, 1.95, p);
    for (const s of ctx.tapeStrips) { const k = smooth(-0.62 + s.i * 0.012, -0.42 + s.i * 0.012, p); s.m.scale.x = Math.max(0.001, k); s.m.visible = k > 0.001 && tapeOut > 0.01; }
    M.tape.opacity = p > 1.9 ? 1 : tapeOut;
    ctx.ghostMat.opacity = smooth(0.15, 0.95, p) * (1 - smooth(1.55, 2.0, p)) * 0.85; ctx.ghostFill.opacity = ctx.ghostMat.opacity * 0.08;
    const n = ctx.items.length;
    for (const it of ctx.items) { const a = 1.12 + (it.order / n) * 0.55, k = clamp((p - a) / 0.34); it.group.visible = k > 0.001; it.group.position.y = (1 - easeLand(k)) * 0.7; it.ghost.visible = smooth(0.15 + it.order * 0.03, 0.75 + it.order * 0.03, p) * (1 - smooth(a + 0.1, a + 0.45, p)) > 0.01; }
    // light: day (golden hour) ↔ night (lights on)
    const day = 1 - lights, warm = smooth(1.4, 2.0, p);
    ctx.sun.intensity = 4.6 * day; ctx.sun.visible = day > 0.01;
    ctx.winLight.intensity = lerp(0.6, 3.4, day); ctx.winLight.color.set('#41558c').lerp(new THREE.Color('#ffd6a0'), day);
    ctx.skyNight.material.opacity = lights;
    scene.environmentIntensity = lerp(0.06, 0.24, day);
    ctx.fill.intensity = lerp(0.03, 0.22, day);
    ctx.shaftMat.uniforms.uOpacity.value = 0.05 * day; ctx.dustMat.uniforms.uOpacity.value = 0.55 * day;
    ctx.shaftMat.uniforms.uTime.value = now / 1000; ctx.dustMat.uniforms.uTime.value = now / 1000;
    const on = lights * warm;
    M.bulb.emissiveIntensity = on * 7 + day * warm * 0.4; M.lampBulb.emissiveIntensity = on * 7;
    ctx.lampLight.intensity = on * 1.7; ctx.strLights.forEach((l) => { l.intensity = on * 1.25; }); ctx.bounce.intensity = on * 0.3;
    if (ctx.holidayTick) ctx.holidayTick(now, on, day, M.bulb.emissiveIntensity, reduced);
    if (ctx.flames) { const fk = reduced ? 1 : 0.92 + 0.08 * Math.sin(now / 90) * Math.sin(now / 37); M.flame.color.set('#ffc673').multiplyScalar(lerp(0.0, 2.6, on) * fk); for (const f of ctx.flames) f.visible = on > 0.02; }
    renderer.toneMappingExposure = lerp(1.5, 1.0, lights); finalPass.uniforms.grade.value.set(1.035, 1.0, 0.955).lerp(new THREE.Vector3(1.0, 0.98, 1.02), lights);

    updateCamera();
    renderer.shadowMap.autoUpdate = !ready || entrance < 1 || Math.abs(target - p) > 5e-4 || Math.abs(lightsT - lights) > 0.002;   // v21
    finalPass.uniforms.time.value = (now % 10000) / 1000;
    composer.render();
    if (!ready) { ready = true; if (opts.onProgress) opts.onProgress(0.85); t0 = now; setTimeout(() => { if (opts.onProgress) opts.onProgress(1); if (opts.onReady) opts.onReady(); setTimeout(() => { entranceOn = true; if (opts.autoplay !== false && target < 2) sequence(); }, reduced ? 0 : 1000); }, reduced ? 0 : 450); }
  }
  requestAnimationFrame(frame);

  return {
    setPhase(i) { clearTimers(); setTarget(i, false); },
    replay() { if (!reduced) entrance = 0; entranceOn = true; sequence(); },
    jumpTo(v, e = 1) { clearTimers(); p = v; target = Math.max(0, Math.round(v)); entrance = e; entranceOn = true; },
    setVibe(name) { applyVibe(name, false); },
    setLights(on) { lightsT = on ? 1 : 0; },
    setWalk(t) { walkT = clamp(t); },
    pointer(nx, ny) { if (reduced) return; yawT = nx * 0.035; pitchT = -ny * 0.018; },
    dragBy(dx, dy = 0) { dragYaw = clamp(dragYaw + dx * 0.0022, -0.32, 0.32); dragPitch = clamp(dragPitch - dy * 0.0016, -0.12, 0.14); },
    bindPlan(el) { if (el) planEls.add(el); },
    unbindPlan(el) { planEls.delete(el); },
    dispose() { running = false; clearTimers(); ro.disconnect(); io.disconnect(); renderer.dispose(); },
  };
}

if (typeof window !== 'undefined') { window.DormscapeRoom = { mount, VIBES }; window.DormscapeScene2 = window.DormscapeRoom; }
export { mount, VIBES };
