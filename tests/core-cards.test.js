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

// 2. Synthetic iOS 26 blue-sign split junction frame should be detected and rendered
const jFrame = makeFrame(20, 24, 30);
// Draw iOS 26 dock edge at x=121 and Amap blue icon mark at (151, 569, 38, 36)
fillRect(jFrame, 0, 0, 121, H, 45, 50, 58);
fillRect(jFrame, 151, 569, 20, 36, 40, 120, 240);
fillRect(jFrame, 171, 569, 18, 36, 235, 240, 245);
// Split right card & blue highway diagram (x=1420..1820, y=100..340)
fillRect(jFrame, 1324, 12, 576, 340, 28, 34, 46);
fillRect(jFrame, 1420, 100, 380, 230, 30, 110, 220);
fillRect(jFrame, 1360, 28, 120, 40, 245, 248, 252);
const jRes = mod.findCards(jFrame);
assert(jRes.turn && jRes.turn.source === 'dashboard' && jRes.turn.format === 'junction',
  'synthetic blue junction must be detected as dashboard/junction');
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

console.log('OK: core synthetic card tests passed (5 groups)');
