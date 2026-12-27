// SPDX-License-Identifier: GPL-3.0-or-later
// Project: BMW-iD7-CarPlay-Cards-Pro | Author: Benn
// Node 8+ compatible synthetic frame unit tests (runs in GitHub CI without private real-car screenshots).
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const mod = require(path.join(ROOT, 'components', 'dashboard_cards.js'));

const W = 1920;
const H = 720;
const BYTES = W * H * 4;

function makeFrame(r, g, b) {
  const buf = Buffer.allocUnsafe(BYTES);
  for (let i = 0; i < BYTES; i += 4) {
    buf[i] = b; buf[i + 1] = g; buf[i + 2] = r; buf[i + 3] = 255;
  }
  return buf;
}

function fillRect(buf, x0, y0, w, h, r, g, b) {
  const x1 = Math.min(W, x0 + w);
  const y1 = Math.min(H, y0 + h);
  for (let y = Math.max(0, y0); y < y1; y++) {
    const row = y * W;
    for (let x = Math.max(0, x0); x < x1; x++) {
      const o = (row + x) * 4;
      buf[o] = b; buf[o + 1] = g; buf[o + 2] = r; buf[o + 3] = 255;
    }
  }
}

// 1. Empty / invalid frames must return null cards safely
assert.strictEqual(mod.findCards(Buffer.alloc(100)).turn, null, 'short frame must return null turn');
const blank = makeFrame(20, 24, 30);
const blankRes = mod.findCards(blank);
assert.strictEqual(blankRes.turn, null, 'blank dark frame must not detect turn');
assert.strictEqual(blankRes.eta, null, 'blank dark frame must not detect eta');

// 2. Synthetic iOS 26 blue-sign split junction frame (with physical split gutter & ETA capsule) should be detected and rendered
const jFrame = makeFrame(10, 12, 16);
// Draw iOS 26 dock (x=0..121), left map panel (x=125..1308), right card stack (x=1319..1905)
fillRect(jFrame, 0, 0, 121, H, 45, 50, 58);
fillRect(jFrame, 125, 12, 1183, 696, 36, 44, 56);
fillRect(jFrame, 151, 569, 20, 36, 40, 120, 240);
fillRect(jFrame, 171, 569, 18, 36, 235, 240, 245);
// Split ETA capsule at bottom of left map tile (y=620..692) with crisp top border & three bright text groups
fillRect(jFrame, 145, 620, 1140, 72, 18, 22, 28);
fillRect(jFrame, 490, 646, 120, 24, 240, 242, 246);
fillRect(jFrame, 655, 646, 80, 24, 240, 242, 246);
fillRect(jFrame, 780, 646, 120, 24, 240, 242, 246);
// Split right card stack & blue highway diagram (x=1420..1800, y=100..330)
fillRect(jFrame, 1319, 12, 586, 340, 28, 34, 46);
fillRect(jFrame, 1319, 366, 586, 340, 28, 34, 46);
fillRect(jFrame, 1420, 100, 380, 230, 30, 110, 220);
fillRect(jFrame, 1360, 28, 120, 40, 245, 248, 252);
assert.strictEqual(mod.classifyCarPlayLayout(jFrame).isSplit, true, 'synthetic split frame must be classified as split');
const jRes = mod.findCards(jFrame);
assert(jRes.turn && jRes.turn.source === 'dashboard' && jRes.turn.format === 'junction',
  'synthetic blue junction must be detected as dashboard/junction');
assert(jRes.eta && jRes.eta.source === 'dashboard', 'synthetic split junction must also detect dashboard ETA');
const jPx = mod.renderCard(jFrame, jRes.turn, 'map');
assert(jPx && jPx.length === mod.appearance.turn.width * mod.appearance.turn.height * 4,
  'junction renderCard must return valid RGBA buffer');

// 3. computeRoiHash must cover both iOS 26 and <=iOS 18 classic zoom zones
const roiBase = makeFrame(40, 44, 52);
const hBase = mod.computeRoiHash(roiBase);
const roiClassicSplit = Buffer.from(roiBase);
fillRect(roiClassicSplit, 1170, 90, 110, 60, 240, 240, 240);
assert.notStrictEqual(mod.computeRoiHash(roiClassicSplit), hBase,
  'ROI hash must react to classic split left-shifted card zone (x=1152..1310)');
const roiClassicFull = Buffer.from(roiBase);
fillRect(roiClassicFull, 705, 55, 85, 80, 240, 240, 240);
assert.notStrictEqual(mod.computeRoiHash(roiClassicFull), hBase,
  'ROI hash must react to classic fullscreen wide card zone (x=700..795)');

// 4. Green park bleeding through light ETA bar must never produce green pixels
const gFrame = makeFrame(230, 235, 240);
fillRect(gFrame, 345, 637, 760, 42, 100, 195, 110); // strong green park backing
fillRect(gFrame, 490, 646, 120, 22, 20, 24, 30);
fillRect(gFrame, 650, 646, 90, 22, 20, 24, 30);
fillRect(gFrame, 780, 646, 120, 22, 20, 24, 30);
const etaPx = mod.renderCard(gFrame, { name: 'eta', source: 'dashboard', x: 345, y: 637, width: 760, height: 42, darkInk: true }, 'map');
assert(etaPx, 'synthetic light ETA must render');
let greenCount = 0;
for (let i = 0; i < etaPx.length; i += 4) {
  if (etaPx[i + 1] > etaPx[i] + 25 && etaPx[i + 1] > etaPx[i + 2] + 20) greenCount++;
}
assert.strictEqual(greenCount, 0, 'rendered ETA must contain zero green badge pixels, got ' + greenCount);

// 5. Static safety check: no unexpected external require dependencies and SIGTERM handler present
const dcSrc = fs.readFileSync(path.join(ROOT, 'components', 'dashboard_cards.js'), 'utf8');
const shSrc = fs.readFileSync(path.join(ROOT, 'components', 'speed_hud.js'), 'utf8');
assert(dcSrc.indexOf("process.on('SIGTERM'") >= 0 && shSrc.indexOf("process.on('SIGTERM'") >= 0,
  'both components must register SIGTERM graceful shutdown');
assert(dcSrc.indexOf('memory watchdog') >= 0, 'dashboard_cards must retain 200MB memory watchdog');

// 6. V42 4-layer guard: iOS 26 fullscreen 3D daytime cruise (blue sky + bottom road pill + blue POI at 151,569) must never false-trigger
const cruiseFrame = makeFrame(180, 210, 245); // bright daytime 3D sky/buildings
fillRect(cruiseFrame, 0, 0, 121, H, 60, 64, 72); // iOS 26 Dock
fillRect(cruiseFrame, 1320, 12, 580, 520, 40, 130, 225); // blue sky/buildings on right
fillRect(cruiseFrame, 420, 600, 620, 120, 18, 20, 24); // dark 3D asphalt road at bottom
fillRect(cruiseFrame, 490, 648, 120, 24, 245, 245, 245); // lane lines & road pill
fillRect(cruiseFrame, 655, 648, 80, 24, 245, 245, 245);
fillRect(cruiseFrame, 780, 648, 120, 24, 245, 245, 245);
fillRect(cruiseFrame, 151, 569, 20, 36, 40, 120, 240); // transient blue+white map POI
fillRect(cruiseFrame, 171, 569, 18, 36, 240, 240, 245);
assert.strictEqual(mod.classifyCarPlayLayout(cruiseFrame).isSplit, false, 'fullscreen 3D cruise must not be classified as split');
const cruiseRes = mod.findCards(cruiseFrame);
assert.strictEqual(cruiseRes.turn, null, 'fullscreen 3D cruise must not false-trigger turn card');
assert.strictEqual(cruiseRes.eta, null, 'fullscreen 3D cruise must not false-trigger ETA');

console.log('OK: core synthetic card tests passed (6 groups)');
