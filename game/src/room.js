// The room itself: every plank, book spine and moonbeam of The Moonlens
// Observatory is painted here with canvas paths — no image files at all.
// Coordinates live in a fixed 1280x720 stage; main.js scales the canvas.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// Clickable rectangles, shared with main.js so art and input never drift apart.
export const HOTSPOTS = [
  { id: 'shelf', x: 104, y: 116, w: 232, h: 356, label: 'Bookshelf' },
  { id: 'clock', x: 352, y: 128, w: 104, h: 150, label: 'Stopped clock' },
  { id: 'window', x: 468, y: 76, w: 344, h: 238, label: 'Dome window' },
  { id: 'telescope', x: 540, y: 286, w: 220, h: 250, label: 'Telescope' },
  { id: 'chart', x: 842, y: 100, w: 196, h: 158, label: 'Star chart' },
  { id: 'painting', x: 852, y: 282, w: 156, h: 188, label: 'Painting' },
  { id: 'desk', x: 286, y: 398, w: 288, h: 150, label: 'Writing desk' },
  { id: 'rug', x: 470, y: 556, w: 340, h: 74, label: 'Rug' },
  { id: 'door', x: 1032, y: 246, w: 162, h: 392, label: 'Locked door' },
];

const INK = '#1b1409';
const GOLD = '#d6b26a';
const GOLD_DARK = '#9a7a3c';
const WOOD = '#5a3d22';
const WOOD_DARK = '#3d2812';
const WOOD_LIGHT = '#7a5636';

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Deterministic pseudo-random so the starfield and book colours are the same
// on every frame (a twinkle comes from time, never from reshuffling).
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const STARS = (() => {
  const rand = seeded(20261222);
  const stars = [];
  for (let i = 0; i < 190; i++) {
    stars.push({ x: 478 + rand() * 324, y: 84 + rand() * 222, r: 0.6 + rand() * 1.7, p: rand() * 6.28 });
  }
  return stars;
})();

const DUST = (() => {
  const rand = seeded(4711);
  const motes = [];
  for (let i = 0; i < 46; i++) {
    motes.push({ x: 120 + rand() * 1040, y: 110 + rand() * 480, r: 0.8 + rand() * 1.8, p: rand() * 6.28, s: 0.25 + rand() * 0.6 });
  }
  return motes;
})();

function drawWallsAndFloor(ctx, t) {
  // Back wall: deep teal plaster with panel moulding.
  const wall = ctx.createLinearGradient(0, 60, 0, 478);
  wall.addColorStop(0, '#274b52');
  wall.addColorStop(0.55, '#1d3a42');
  wall.addColorStop(1, '#152b33');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 60, STAGE_W, 420);

  ctx.strokeStyle = 'rgba(214,178,106,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const x = 36 + i * 212;
    rr(ctx, x, 92, 176, 356, 8);
    ctx.stroke();
    rr(ctx, x + 10, 102, 156, 336, 6);
    ctx.strokeStyle = 'rgba(214,178,106,0.08)';
    ctx.stroke();
    ctx.strokeStyle = 'rgba(214,178,106,0.16)';
  }

  // Side walls in shadow, giving the single frame its depth.
  const leftShade = ctx.createLinearGradient(0, 0, 150, 0);
  leftShade.addColorStop(0, 'rgba(4,8,14,0.55)');
  leftShade.addColorStop(1, 'rgba(4,8,14,0)');
  ctx.fillStyle = leftShade;
  ctx.fillRect(0, 60, 150, 576);
  const rightShade = ctx.createLinearGradient(STAGE_W, 0, STAGE_W - 150, 0);
  rightShade.addColorStop(0, 'rgba(4,8,14,0.55)');
  rightShade.addColorStop(1, 'rgba(4,8,14,0)');
  ctx.fillStyle = rightShade;
  ctx.fillRect(STAGE_W - 150, 60, 150, 576);

  // Skirting board.
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(0, 462, STAGE_W, 18);
  ctx.fillStyle = 'rgba(214,178,106,0.35)';
  ctx.fillRect(0, 462, STAGE_W, 2);

  // Floorboards running away from the viewer.
  const floor = ctx.createLinearGradient(0, 480, 0, 640);
  floor.addColorStop(0, '#4a3018');
  floor.addColorStop(1, '#6b4626');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 480, STAGE_W, 160);
  ctx.strokeStyle = 'rgba(20,10,2,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    const topX = 60 + i * 88;
    const botX = -160 + i * 118;
    line(ctx, topX, 480, botX, 640, 'rgba(20,10,2,0.45)', 2);
  }
  for (let i = 0; i < 5; i++) {
    const y = 492 + i * i * 4 + i * 18;
    line(ctx, 0, y, STAGE_W, y, 'rgba(20,10,2,0.35)', 2);
  }
  // Warm pool of lamplight on the boards.
  const pool = ctx.createRadialGradient(420, 560, 30, 420, 560, 430);
  pool.addColorStop(0, 'rgba(255,196,110,0.20)');
  pool.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 470, STAGE_W, 170);
}

function drawWindow(ctx, t, state) {
  const x = 478, y = 84, w = 324, h = 222;
  // Arched dome window: night sky clipped to the arch.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#060b26');
  sky.addColorStop(0.6, '#101c44');
  sky.addColorStop(1, '#1c2c5e');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  for (const s of STARS) {
    const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + s.p);
    ctx.fillStyle = `rgba(240,244,255,${0.35 + 0.6 * tw})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.29);
    ctx.fill();
  }
  // The comet that stopped the clock, tail sweeping the arch.
  const cometX = x + 238, cometY = y + 52;
  const tail = ctx.createLinearGradient(cometX, cometY, cometX - 150, cometY + 74);
  tail.addColorStop(0, 'rgba(190,230,255,0.85)');
  tail.addColorStop(1, 'rgba(190,230,255,0)');
  ctx.strokeStyle = tail;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cometX, cometY);
  ctx.quadraticCurveTo(cometX - 80, cometY + 30, cometX - 152, cometY + 76);
  ctx.stroke();
  ctx.fillStyle = '#eaf6ff';
  ctx.beginPath();
  ctx.arc(cometX, cometY, 5, 0, 6.29);
  ctx.fill();
  // Moon with craters.
  const mx = x + 66, my = y + 62;
  const moonGlow = ctx.createRadialGradient(mx, my, 8, mx, my, 74);
  moonGlow.addColorStop(0, 'rgba(220,232,255,0.5)');
  moonGlow.addColorStop(1, 'rgba(220,232,255,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(mx - 80, my - 80, 160, 160);
  ctx.fillStyle = '#e9eef7';
  ctx.beginPath();
  ctx.arc(mx, my, 27, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,172,196,0.55)';
  for (const [cx, cy, cr] of [[-9, -6, 6], [8, 4, 4.5], [-2, 13, 3.6], [13, -11, 3]]) {
    ctx.beginPath();
    ctx.arc(mx + cx, my + cy, cr, 0, 6.29);
    ctx.fill();
  }
  // Distant rooftops and a water tower along the sill.
  ctx.fillStyle = '#0a1226';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 26);
  ctx.lineTo(x + 52, y + h - 44);
  ctx.lineTo(x + 104, y + h - 24);
  ctx.lineTo(x + 150, y + h - 38);
  ctx.lineTo(x + 196, y + h - 20);
  ctx.lineTo(x + 252, y + h - 34);
  ctx.lineTo(x + w, y + h - 18);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,205,120,0.9)';
  for (const [wx, wy] of [[40, -16], [128, -14], [224, -18], [286, -12]]) {
    ctx.fillRect(x + wx, y + h + wy, 5, 7);
  }
  ctx.restore();

  // Frame, mullions and sill.
  ctx.strokeStyle = WOOD_DARK;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + h);
  ctx.lineTo(x - 4, y + 90);
  ctx.quadraticCurveTo(x - 4, y - 6, x + w / 2, y - 6);
  ctx.quadraticCurveTo(x + w + 4, y - 6, x + w + 4, y + 90);
  ctx.lineTo(x + w + 4, y + h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(214,178,106,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + h);
  ctx.lineTo(x + 4, y + 92);
  ctx.quadraticCurveTo(x + 4, y + 4, x + w / 2, y + 4);
  ctx.quadraticCurveTo(x + w - 4, y + 4, x + w - 4, y + 92);
  ctx.lineTo(x + w - 4, y + h);
  ctx.stroke();
  line(ctx, x + w / 2, y + 2, x + w / 2, y + h, WOOD_DARK, 7);
  line(ctx, x, y + 128, x + w, y + 128, WOOD_DARK, 7);
  ctx.fillStyle = WOOD;
  rr(ctx, x - 16, y + h, w + 32, 14, 4);
  ctx.fill();
  ctx.fillStyle = WOOD_LIGHT;
  ctx.fillRect(x - 16, y + h, w + 32, 4);

  // Moonbeam spilling onto the floor once the lens is fitted.
  if (state.lensIn) {
    const beam = ctx.createLinearGradient(560, 300, 720, 620);
    beam.addColorStop(0, 'rgba(190,215,255,0.16)');
    beam.addColorStop(1, 'rgba(190,215,255,0.02)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(528, 300);
    ctx.lineTo(712, 300);
    ctx.lineTo(836, 628);
    ctx.lineTo(596, 628);
    ctx.closePath();
    ctx.fill();
  }
}

function drawClock(ctx, t) {
  const cx = 404, cy = 190, r = 46;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx + 5, cy + 8, r + 6, r + 10, 0, 0, 6.29);
  ctx.fill();
  // Case with a pendulum window below the dial.
  ctx.fillStyle = WOOD_DARK;
  rr(ctx, cx - r - 8, cy - r - 8, (r + 8) * 2, 150, 14);
  ctx.fill();
  ctx.fillStyle = WOOD;
  rr(ctx, cx - r - 2, cy - r - 2, (r + 2) * 2, 138, 11);
  ctx.fill();
  ctx.fillStyle = '#f3e8cf';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = GOLD_DARK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
  });
  // Stopped at 11:47 — the night the comet came.
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, cx, cy, cx + Math.cos(hourA) * 24, cy + Math.sin(hourA) * 24, INK, 5);
  line(ctx, cx, cy, cx + Math.cos(minA) * 36, cy + Math.sin(minA) * 36, INK, 3.5);
  ctx.fillStyle = GOLD_DARK;
  ctx.beginPath();
  ctx.arc(cx, cy, 4.5, 0, 6.29);
  ctx.fill();
  // Pendulum, frozen mid-swing behind glass.
  ctx.fillStyle = 'rgba(10,16,26,0.75)';
  rr(ctx, cx - 26, cy + r + 8, 52, 44, 8);
  ctx.fill();
  const swing = 0.32;
  const px = cx + Math.sin(swing) * 34;
  const py = cy + r + 8 + Math.cos(swing) * 34;
  line(ctx, cx, cy + r + 6, px, py, GOLD, 2.5);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(px, py, 8, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy + r + 50);
  ctx.lineTo(cx + 2, cy + r + 10);
  ctx.lineTo(cx + 16, cy + r + 10);
  ctx.lineTo(cx - 6, cy + r + 50);
  ctx.closePath();
  ctx.fill();
}

const BOOK_COLOURS = ['#7c2d2d', '#27536b', '#2e5d3a', '#6b4a1f', '#4a2d63', '#8a5a24', '#33565e', '#71324a'];

function drawShelf(ctx, state) {
  const x = 104, y = 116, w = 232, h = 356;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, x + 8, y + 10, w, h, 8);
  ctx.fill();
  ctx.fillStyle = WOOD_DARK;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#241708';
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 5);
  ctx.fill();
  const rand = seeded(8264);
  const shelfRows = [y + 96, y + 182, y + 268, y + h - 14];
  // Four gold-numbered volumes on the second shelf spell the door keypad code.
  const goldDigits = ['8', '2', '6', '4'];
  shelfRows.forEach((baseY, row) => {
    let bx = x + 20;
    let goldIndex = 0;
    while (bx < x + w - 38) {
      const bw = 13 + rand() * 12;
      const bh = 58 + rand() * 18;
      const colour = BOOK_COLOURS[Math.floor(rand() * BOOK_COLOURS.length)];
      const lean = rand() > 0.92 ? 0.1 : 0;
      ctx.save();
      ctx.translate(bx + bw / 2, baseY);
      ctx.rotate(lean);
      ctx.fillStyle = colour;
      rr(ctx, -bw / 2, -bh, bw, bh, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,235,190,0.28)';
      ctx.fillRect(-bw / 2 + 2, -bh + 7, bw - 4, 2);
      ctx.fillRect(-bw / 2 + 2, -16, bw - 4, 2);
      if (row === 1 && goldIndex < 4 && bx > x + 62 && bx < x + 196 && bw > 17) {
        ctx.fillStyle = '#f6d98a';
        ctx.font = 'bold 17px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(goldDigits[goldIndex], 0, -bh / 2 - 2);
        goldIndex++;
      }
      ctx.restore();
      bx += bw + 2.5;
    }
    ctx.fillStyle = WOOD;
    ctx.fillRect(x + 10, baseY, w - 20, 9);
    ctx.fillStyle = WOOD_LIGHT;
    ctx.fillRect(x + 10, baseY, w - 20, 3);
  });
  // A brass armillary sphere and a potted fern share the top.
  const ax = x + 52, ay = y - 2;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.4;
  for (const rot of [0, 0.9, 1.8]) {
    ctx.save();
    ctx.translate(ax, ay - 26);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 10, 0, 0, 6.29);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(ax, ay - 26, 6, 0, 6.29);
  ctx.fill();
  line(ctx, ax, ay - 4, ax, ay + 2, GOLD_DARK, 4);
  const potX = x + w - 46;
  ctx.fillStyle = '#8a4a2a';
  ctx.beginPath();
  ctx.moveTo(potX - 17, y - 24);
  ctx.lineTo(potX + 17, y - 24);
  ctx.lineTo(potX + 12, y + 2);
  ctx.lineTo(potX - 12, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3f7a45';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    ctx.beginPath();
    ctx.moveTo(potX, y - 24);
    ctx.quadraticCurveTo(potX + Math.cos(a) * 26, y - 24 + Math.sin(a) * 30, potX + Math.cos(a) * 40, y - 18 + Math.sin(a) * 34);
    ctx.stroke();
  }
}

function drawChart(ctx) {
  const x = 836, y = 100, w = 188, h = 158;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 6, y + 8, w, h, 6);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = GOLD_DARK;
  ctx.lineWidth = 3;
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 4);
  ctx.stroke();
  ctx.fillStyle = '#31456e';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHART OF THREE WATCHERS', x + w / 2, y + 24);
  // Three constellations whose star counts are the dial combination: 3-5-2.
  const groups = [
    { name: 'THE BELT', pts: [[36, 78], [58, 66], [80, 54]] },
    { name: 'THE CROWN', pts: [[112, 84], [126, 58], [146, 50], [164, 60], [172, 84]] },
    { name: 'THE TWINS', pts: [[52, 128], [82, 118]] },
  ];
  ctx.font = '11px Georgia, serif';
  for (const g of groups) {
    ctx.strokeStyle = 'rgba(49,69,110,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    g.pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(x + px, y + py);
      else ctx.lineTo(x + px, y + py);
    });
    ctx.stroke();
    for (const [px, py] of g.pts) {
      ctx.fillStyle = '#31456e';
      ctx.beginPath();
      ctx.arc(x + px, y + py, 4.2, 0, 6.29);
      ctx.fill();
      ctx.fillStyle = '#f6d98a';
      ctx.beginPath();
      ctx.arc(x + px, y + py, 2, 0, 6.29);
      ctx.fill();
    }
    const midX = g.pts.reduce((s, p) => s + p[0], 0) / g.pts.length;
    const maxY = Math.max(...g.pts.map((p) => p[1]));
    ctx.fillStyle = '#5a4a26';
    ctx.fillText(g.name, x + midX, y + maxY + 20);
  }
  // Pins in the corners.
  ctx.fillStyle = '#a33b3b';
  for (const [px, py] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) {
    ctx.beginPath();
    ctx.arc(x + px, y + py, 4, 0, 6.29);
    ctx.fill();
  }
}

function drawPaintingAndSafe(ctx, state) {
  const x = 852, y = 282, w = 156, h = 188;
  // The wall safe waits behind the painting.
  if (state.paintingMoved) {
    ctx.fillStyle = '#10151d';
    rr(ctx, x + 14, y + 22, w - 28, h - 56, 8);
    ctx.fill();
    ctx.fillStyle = '#2a323d';
    rr(ctx, x + 22, y + 30, w - 44, h - 72, 6);
    ctx.fill();
    ctx.strokeStyle = '#4b5766';
    ctx.lineWidth = 3;
    rr(ctx, x + 22, y + 30, w - 44, h - 72, 6);
    ctx.stroke();
    if (state.safeOpen) {
      ctx.fillStyle = '#0a0d12';
      rr(ctx, x + 34, y + 42, w - 68, h - 96, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(246,217,138,0.16)';
      rr(ctx, x + 34, y + 42, w - 68, 26, 5);
      ctx.fill();
      // The safe door swung wide.
      ctx.fillStyle = '#39434f';
      ctx.beginPath();
      ctx.moveTo(x + 22, y + 30);
      ctx.lineTo(x - 26, y + 52);
      ctx.lineTo(x - 26, y + h - 62);
      ctx.lineTo(x + 22, y + h - 42);
      ctx.closePath();
      ctx.fill();
    } else {
      // Keypad grid and a heavy handle wheel.
      ctx.fillStyle = '#161c24';
      rr(ctx, x + 44, y + 48, 52, 66, 5);
      ctx.fill();
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillStyle = '#46525f';
          rr(ctx, x + 50 + c * 15, y + 54 + r * 15, 11, 11, 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = state.safeCode.length ? '#ffd97a' : '#33404d';
      rr(ctx, x + 44, y + 38, 52, 8, 3);
      ctx.fill();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x + w - 44, y + 92, 19, 0, 6.29);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = i * 2.09 + 0.5;
        line(ctx, x + w - 44, y + 92, x + w - 44 + Math.cos(a) * 19, y + 92 + Math.sin(a) * 19, GOLD, 4);
      }
    }
    ctx.fillStyle = '#c8d2dd';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.safeOpen ? 'SAFE — OPEN' : 'WALL SAFE', x + w / 2, y + h - 30);
  }
  // The painting itself swings open on its hinge when clicked, foreshortened
  // against the wall so the safe behind it is fully revealed.
  ctx.save();
  if (state.paintingMoved) {
    ctx.translate(x - 6, 0);
    ctx.scale(0.3, 1);
    ctx.translate(-x, 0);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, x + 7, y + 9, w, h, 6);
  ctx.fill();
  const frame = ctx.createLinearGradient(x, y, x + w, y + h);
  frame.addColorStop(0, '#a8823f');
  frame.addColorStop(0.5, '#d6b26a');
  frame.addColorStop(1, '#8a6a2e');
  ctx.fillStyle = frame;
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  const art = ctx.createLinearGradient(0, y, 0, y + h);
  art.addColorStop(0, '#1c2c5e');
  art.addColorStop(0.62, '#3a4a7a');
  art.addColorStop(1, '#141c30');
  ctx.fillStyle = art;
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 3);
  ctx.fill();
  // A tiny painted observatory under a painted comet.
  ctx.fillStyle = '#e9eef7';
  ctx.beginPath();
  ctx.arc(x + w - 42, y + 44, 13, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,230,255,0.8)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x + 104, y + 38);
  ctx.quadraticCurveTo(x + 66, y + 58, x + 34, y + 84);
  ctx.stroke();
  ctx.fillStyle = '#0d1526';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h - 12);
  ctx.lineTo(x + 12, y + h - 52);
  ctx.quadraticCurveTo(x + w / 2, y + h - 86, x + w - 12, y + h - 52);
  ctx.lineTo(x + w - 12, y + h - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#233252';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h - 66, 30, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(x + w / 2 - 5, y + h - 48, 10, 14);
  ctx.fillRect(x + 38, y + h - 40, 7, 10);
  ctx.fillRect(x + w - 46, y + h - 40, 7, 10);
  ctx.restore();
}

function drawDesk(ctx, t, state) {
  const x = 286, y = 398, w = 288, h = 150;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 6, w / 2 + 16, 18, 0, 0, 6.29);
  ctx.fill();
  // Legs and body.
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(x + 14, y + 62, 16, h - 62);
  ctx.fillRect(x + w - 30, y + 62, 16, h - 62);
  const body = ctx.createLinearGradient(0, y, 0, y + 96);
  body.addColorStop(0, '#6b4626');
  body.addColorStop(1, '#4a3018');
  ctx.fillStyle = body;
  rr(ctx, x, y + 34, w, 66, 6);
  ctx.fill();
  // The drawer: locked, then open with its treasures gone once taken.
  const drawerY = y + 44;
  ctx.fillStyle = '#3d2812';
  rr(ctx, x + 86, drawerY, 150, 46, 5);
  ctx.fill();
  if (state.drawerOpen) {
    ctx.fillStyle = '#180f04';
    rr(ctx, x + 92, drawerY + 6, 138, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#5a3d22';
    rr(ctx, x + 86, drawerY + 38, 150, 12, 4);
    ctx.fill();
    if (!state.lensTaken) {
      ctx.strokeStyle = '#bfe0ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + 140, drawerY + 23, 12, 0, 6.29);
      ctx.stroke();
      ctx.fillStyle = 'rgba(160,205,255,0.35)';
      ctx.beginPath();
      ctx.arc(x + 140, drawerY + 23, 11, 0, 6.29);
      ctx.fill();
    }
    if (!state.journalTaken) {
      ctx.fillStyle = '#e8dcc0';
      rr(ctx, x + 172, drawerY + 12, 44, 26, 3);
      ctx.fill();
      ctx.strokeStyle = '#8a7a52';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) line(ctx, x + 178, drawerY + 19 + i * 7, x + 210, drawerY + 19 + i * 7, '#8a7a52', 1.6);
    }
  } else {
    ctx.strokeStyle = 'rgba(214,178,106,0.4)';
    ctx.lineWidth = 2;
    rr(ctx, x + 92, drawerY + 5, 138, 36, 4);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(x + 161, drawerY + 20, 6, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillRect(x + 159.5, drawerY + 20, 3, 8);
  }
  // Side cupboards with brass knobs.
  for (const cx of [x + 16, x + w - 72]) {
    ctx.strokeStyle = 'rgba(214,178,106,0.3)';
    ctx.lineWidth = 2;
    rr(ctx, cx, drawerY, 56, 46, 4);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(cx + (cx < x + 100 ? 46 : 10), drawerY + 23, 4, 0, 6.29);
    ctx.fill();
  }
  // Desktop: leather inlay, papers, inkwell, quill, stacked books.
  ctx.fillStyle = WOOD_LIGHT;
  rr(ctx, x - 8, y + 22, w + 16, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#2e4a3a';
  rr(ctx, x + 66, y + 24, 150, 11, 3);
  ctx.fill();
  ctx.save();
  ctx.translate(x + 128, y + 16);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#efe3c8';
  rr(ctx, -42, -12, 84, 24, 2);
  ctx.fill();
  ctx.strokeStyle = '#9a8a62';
  for (let i = 0; i < 3; i++) line(ctx, -34, -5 + i * 6, 30 - i * 9, -5 + i * 6, '#9a8a62', 1.5);
  ctx.restore();
  ctx.fillStyle = '#141c26';
  rr(ctx, x + 224, y + 8, 20, 16, 3);
  ctx.fill();
  ctx.strokeStyle = '#e8e2d2';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 234, y + 10);
  ctx.quadraticCurveTo(x + 252, y - 14, x + 266, y - 18);
  ctx.stroke();
  const stack = [['#7c2d2d', 64], ['#27536b', 56], ['#2e5d3a', 48]];
  stack.forEach(([colour, bw], i) => {
    ctx.fillStyle = colour;
    rr(ctx, x + 18 + i * 4, y + 12 - i * 13, bw, 13, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(246,217,138,0.8)';
    ctx.fillRect(x + 24 + i * 4, y + 17 - i * 13, bw - 18, 2);
  });
  // The oil lamp: flame flicker and the room's warm heart.
  const lx = x + w - 34, ly = y + 22;
  const flicker = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23 + 1) * 0.05;
  const glow = ctx.createRadialGradient(lx, ly - 34, 6, lx, ly - 34, 190 * flicker);
  glow.addColorStop(0, 'rgba(255,205,120,0.42)');
  glow.addColorStop(0.5, 'rgba(255,180,90,0.14)');
  glow.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 200, ly - 240, 400, 400);
  ctx.fillStyle = GOLD_DARK;
  ctx.beginPath();
  ctx.ellipse(lx, ly, 20, 6, 0, 0, 6.29);
  ctx.fill();
  ctx.fillRect(lx - 4, ly - 22, 8, 22);
  ctx.fillStyle = 'rgba(255,226,170,0.28)';
  ctx.beginPath();
  ctx.moveTo(lx - 11, ly - 20);
  ctx.quadraticCurveTo(lx - 13, ly - 52, lx, ly - 60);
  ctx.quadraticCurveTo(lx + 13, ly - 52, lx + 11, ly - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.ellipse(lx, ly - 36, 5.5 * flicker, 11 * flicker, Math.sin(t * 9) * 0.08, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#fff3d0';
  ctx.beginPath();
  ctx.ellipse(lx, ly - 32, 2.6, 5.5, 0, 0, 6.29);
  ctx.fill();
}

function drawTelescope(ctx, t, state) {
  const bx = 648, by = 536;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(bx, by + 4, 104, 15, 0, 0, 6.29);
  ctx.fill();
  // Tripod.
  ctx.strokeStyle = WOOD_DARK;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  line(ctx, bx, by - 118, bx - 78, by, WOOD_DARK, 9);
  line(ctx, bx, by - 118, bx + 82, by, WOOD_DARK, 9);
  line(ctx, bx, by - 118, bx + 6, by + 2, '#2c1c0a', 9);
  ctx.strokeStyle = GOLD_DARK;
  ctx.lineWidth = 3;
  line(ctx, bx - 46, by - 58, bx + 48, by - 58, GOLD_DARK, 3);
  // Mount.
  ctx.fillStyle = '#2c3440';
  ctx.beginPath();
  ctx.arc(bx, by - 126, 17, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(bx, by - 126, 6, 0, 6.29);
  ctx.fill();
  // Brass tube aimed through the dome window at the comet.
  ctx.save();
  ctx.translate(bx, by - 126);
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -17, 0, 17);
  tube.addColorStop(0, '#e8c87e');
  tube.addColorStop(0.45, '#b08a42');
  tube.addColorStop(1, '#7a5c26');
  ctx.fillStyle = tube;
  rr(ctx, -118, -16, 226, 32, 9);
  ctx.fill();
  ctx.fillStyle = '#8a6a2e';
  rr(ctx, 74, -20, 40, 40, 7);
  ctx.fill();
  ctx.fillStyle = '#5e471c';
  rr(ctx, -132, -11, 20, 22, 5);
  ctx.fill();
  for (const ringX of [-70, -6, 58]) {
    ctx.fillStyle = '#6e5322';
    ctx.fillRect(ringX, -17, 7, 34);
  }
  // The great lens: empty socket until the star lens is fitted.
  if (state.lensIn) {
    const lens = ctx.createRadialGradient(112, -5, 2, 112, 0, 17);
    lens.addColorStop(0, 'rgba(230,246,255,0.95)');
    lens.addColorStop(0.6, 'rgba(140,195,255,0.75)');
    lens.addColorStop(1, 'rgba(70,120,200,0.9)');
    ctx.fillStyle = lens;
    ctx.beginPath();
    ctx.ellipse(112, 0, 7, 16, 0, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.ellipse(110, -7, 2.4, 5, 0.4, 0, 6.29);
    ctx.fill();
  } else {
    ctx.fillStyle = '#10151d';
    ctx.beginPath();
    ctx.ellipse(112, 0, 7, 16, 0, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,217,138,0.75)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(112, 0, 9.5, 18.5, 0, 0, 6.29);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Finder scope riding on top.
  ctx.fillStyle = '#8a6a2e';
  rr(ctx, -34, -30, 96, 11, 5);
  ctx.fill();
  ctx.restore();
  // A stool and a sleeping cat keep the astronomer company.
  ctx.fillStyle = WOOD;
  rr(ctx, bx - 150, by - 42, 62, 12, 5);
  ctx.fill();
  ctx.fillRect(bx - 142, by - 30, 9, 30);
  ctx.fillRect(bx - 102, by - 30, 9, 30);
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.ellipse(bx + 262, by + 62, 34, 14, 0, 0, 6.29);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(bx + 236, by + 54, 13, 0, 6.29);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bx + 228, by + 44);
  ctx.lineTo(bx + 231, by + 34);
  ctx.lineTo(bx + 237, by + 43);
  ctx.moveTo(bx + 240, by + 43);
  ctx.lineTo(bx + 246, by + 35);
  ctx.lineTo(bx + 248, by + 46);
  ctx.fill();
  const breath = Math.sin(t * 1.6) * 1.6;
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(bx + 292, by + 64);
  ctx.quadraticCurveTo(bx + 316, by + 54 + breath, bx + 310, by + 40 + breath);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220,232,255,0.75)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('z', bx + 222, by + 30 - (t * 9) % 16);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('z', bx + 214, by + 14 - (t * 9) % 16);
}

function drawRug(ctx, state) {
  const cx = 640, cy = 592;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx + 6, cy + 8, 196, 42, 0, 0, 6.29);
  ctx.fill();
  const rug = ctx.createRadialGradient(cx, cy, 30, cx, cy, 200);
  rug.addColorStop(0, '#7c2d3a');
  rug.addColorStop(0.75, '#64222e');
  rug.addColorStop(1, '#4c1822');
  ctx.fillStyle = rug;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 196, 42, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 182, 36, 0, 0, 6.29);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246,217,138,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 150, 27, 0, 0, 6.29);
  ctx.stroke();
  // Woven stars around the border.
  ctx.fillStyle = 'rgba(246,217,138,0.85)';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const sx = cx + Math.cos(a) * 166;
    const sy = cy + Math.sin(a) * 31.5;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.4, 0, 6.29);
    ctx.fill();
  }
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(246,217,138,0.9)';
  ctx.fillText('✦', cx, cy + 1);
  // One corner folded back — something glints beneath it.
  if (!state.rugLifted) {
    ctx.fillStyle = '#8a3547';
    ctx.beginPath();
    ctx.moveTo(cx + 128, cy + 26);
    ctx.lineTo(cx + 188, cy + 16);
    ctx.lineTo(cx + 150, cy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,217,138,0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#f6d98a';
    ctx.beginPath();
    ctx.arc(cx + 172, cy + 22, 3.4, 0, 6.29);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5e1f2a';
    ctx.beginPath();
    ctx.moveTo(cx + 118, cy + 30);
    ctx.lineTo(cx + 196, cy + 8);
    ctx.lineTo(cx + 132, cy - 14);
    ctx.closePath();
    ctx.fill();
  }
}

function lockPlate(ctx, x, y, label, open, drawGlyph) {
  ctx.fillStyle = open ? '#1e4632' : '#2a2f38';
  rr(ctx, x, y, 104, 52, 8);
  ctx.fill();
  ctx.strokeStyle = open ? '#57c785' : GOLD_DARK;
  ctx.lineWidth = 2.4;
  rr(ctx, x, y, 104, 52, 8);
  ctx.stroke();
  drawGlyph(x + 24, y + 26, open);
  ctx.fillStyle = open ? '#9fe8bb' : '#e8dcc0';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 44, y + 19);
  ctx.font = '10.5px Georgia, serif';
  ctx.fillStyle = open ? '#57c785' : '#c86a5a';
  ctx.fillText(open ? '● OPEN' : '● LOCKED', x + 44, y + 37);
}

function drawDoor(ctx, t, state) {
  const x = 1032, y = 246, w = 162, h = 392;
  const openAmt = state.doorOpenAmt;
  // Frame and the dawn waiting beyond.
  ctx.fillStyle = WOOD_DARK;
  rr(ctx, x - 10, y - 12, w + 20, h + 12, 10);
  ctx.fill();
  if (openAmt > 0) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#f7c873');
    dawn.addColorStop(0.55, '#e8906a');
    dawn.addColorStop(1, '#7a4a63');
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 150, 34, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = 'rgba(90,50,70,0.85)';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h - 70);
    ctx.quadraticCurveTo(x + w / 2, y + h - 130, x + w, y + h - 64);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    const spill = ctx.createLinearGradient(x, 0, x - 260, 0);
    spill.addColorStop(0, `rgba(255,205,130,${0.34 * openAmt})`);
    spill.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x - 280, y + h);
    ctx.lineTo(x, y + 120);
    ctx.closePath();
    ctx.fill();
  }
  // The door leaf swings on its left hinge (foreshortened as it opens).
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(1 - openAmt * 0.82, 1);
  const leaf = ctx.createLinearGradient(0, y, 0, y + h);
  leaf.addColorStop(0, '#4c3a5e');
  leaf.addColorStop(1, '#372a47');
  ctx.fillStyle = leaf;
  rr(ctx, 0, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(214,178,106,0.5)';
  ctx.lineWidth = 2.4;
  rr(ctx, 14, y + 16, w - 28, 118, 8);
  ctx.stroke();
  rr(ctx, 14, y + h - 96, w - 28, 80, 8);
  ctx.stroke();
  // A crescent window in the top panel.
  ctx.fillStyle = '#101c44';
  ctx.beginPath();
  ctx.arc(w / 2, y + 66, 30, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#e9eef7';
  ctx.beginPath();
  ctx.arc(w / 2 - 6, y + 62, 15, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#101c44';
  ctx.beginPath();
  ctx.arc(w / 2 + 3, y + 57, 13, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#f6d98a';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦', w / 2 + 20, y + 84);
  // Handle.
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(w - 26, y + 196, 13, 0, 6.29);
  ctx.stroke();
  ctx.fillStyle = GOLD_DARK;
  ctx.beginPath();
  ctx.arc(w - 26, y + 178, 7, 0, 6.29);
  ctx.fill();
  ctx.restore();

  if (openAmt < 0.5) {
    // The three locks, stacked beside the handle where no one can miss them.
    const lx = x + 16;
    lockPlate(ctx, lx, y + 150, 'KEYPAD', state.keypadOpen, (gx, gy, open) => {
      ctx.fillStyle = open ? '#9fe8bb' : GOLD;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          rr(ctx, gx - 13 + c * 10, gy - 13 + r * 10, 7, 7, 2);
          ctx.fill();
        }
      }
    });
    lockPlate(ctx, lx, y + 212, 'DIALS', state.dialOpen, (gx, gy, open) => {
      ctx.strokeStyle = open ? '#9fe8bb' : GOLD;
      ctx.lineWidth = 2.6;
      for (const off of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.arc(gx + off, gy, 5.5, 0, 6.29);
        ctx.stroke();
        ctx.fillStyle = open ? '#9fe8bb' : GOLD;
        ctx.beginPath();
        ctx.arc(gx + off, gy, 1.8, 0, 6.29);
        ctx.fill();
      }
    });
    lockPlate(ctx, lx, y + 274, 'IRON KEY', state.keyOpen, (gx, gy, open) => {
      ctx.strokeStyle = open ? '#9fe8bb' : GOLD;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(gx - 8, gy, 7, 0, 6.29);
      ctx.stroke();
      line(ctx, gx - 1, gy, gx + 16, gy, open ? '#9fe8bb' : GOLD, 3.4);
      line(ctx, gx + 10, gy, gx + 10, gy + 7, open ? '#9fe8bb' : GOLD, 3.4);
      line(ctx, gx + 16, gy, gx + 16, gy + 9, open ? '#9fe8bb' : GOLD, 3.4);
    });
    // Chains that fall away as each lock opens.
    ctx.strokeStyle = 'rgba(160,170,185,0.85)';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 5]);
    const chains = [
      [state.keypadOpen, y + 140],
      [state.dialOpen, y + 202],
      [state.keyOpen, y + 264],
    ];
    for (const [open, cy] of chains) {
      if (open) continue;
      ctx.beginPath();
      ctx.moveTo(x + 2, cy);
      ctx.quadraticCurveTo(x + w / 2, cy + 16, x + w - 2, cy);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
}

// A globe and a stack of atlases fill the gap between desk and telescope.
function drawGlobe(ctx, t) {
  const cx = 812, cy = 486;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 66, 52, 10, 0, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(cx - 5, cy + 34, 10, 30);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 66, 34, 7, 0, 0, 6.29);
  ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.41);
  const sphere = ctx.createRadialGradient(-14, -16, 6, 0, 0, 48);
  sphere.addColorStop(0, '#7fb2c9');
  sphere.addColorStop(0.6, '#3d7291');
  sphere.addColorStop(1, '#24485e');
  ctx.fillStyle = sphere;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, 6.29);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, 6.29);
  ctx.clip();
  ctx.fillStyle = '#c9a86a';
  const blobs = [[-22, -18, 17, 11], [6, -26, 13, 9], [-8, 4, 15, 19], [24, 10, 12, 15], [-30, 22, 10, 8], [16, 30, 14, 8]];
  for (const [bx, by, bw, bh] of blobs) {
    ctx.beginPath();
    ctx.ellipse(bx, by, bw, bh, bx * 0.05, 0, 6.29);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(240,244,255,0.35)';
  ctx.lineWidth = 1.4;
  for (const off of [-28, -14, 0, 14, 28]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, Math.abs(46 - Math.abs(off) * 1.1), 0, 0, 6.29);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(off, 0, Math.max(4, 46 - Math.abs(off)), 46, 0, 0, 6.29);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 52, 0, Math.PI * 0.15, Math.PI * 1.25);
  ctx.stroke();
  ctx.restore();
}

// Item icons for the inventory bar and pickup toasts.
export function drawItemIcon(ctx, id, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (id === 'brass-key' || id === 'iron-key') {
    const metal = id === 'brass-key' ? '#e8c87e' : '#aeb9c6';
    const dark = id === 'brass-key' ? '#9a7a3c' : '#5e6a78';
    ctx.strokeStyle = metal;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-13, 0, 10, 0, 6.29);
    ctx.stroke();
    line(ctx, -3, 0, 22, 0, metal, 5);
    line(ctx, 14, 0, 14, 9, metal, 5);
    line(ctx, 22, 0, 22, 12, metal, 5);
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-13, 0, 10, 0.4, 2.4);
    ctx.stroke();
  } else if (id === 'star-lens') {
    const lens = ctx.createRadialGradient(-5, -6, 2, 0, 0, 19);
    lens.addColorStop(0, 'rgba(235,248,255,0.98)');
    lens.addColorStop(0.55, 'rgba(140,195,255,0.8)');
    lens.addColorStop(1, 'rgba(70,120,200,0.95)');
    ctx.fillStyle = lens;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', 0, 1);
  } else if (id === 'journal') {
    ctx.fillStyle = '#5e3a5e';
    rr(ctx, -15, -19, 30, 38, 3);
    ctx.fill();
    ctx.fillStyle = '#efe3c8';
    rr(ctx, -11, -15, 23, 30, 2);
    ctx.fill();
    ctx.strokeStyle = '#9a8a62';
    for (let i = 0; i < 4; i++) line(ctx, -7, -8 + i * 7, 8 - (i % 2) * 5, -8 + i * 7, '#9a8a62', 1.8);
    ctx.fillStyle = '#a33b3b';
    ctx.fillRect(6, -19, 5, 16);
  } else if (id === 'crank') {
    ctx.strokeStyle = '#c8a24e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.lineTo(-2, 12);
    ctx.lineTo(-2, -8);
    ctx.lineTo(14, -8);
    ctx.stroke();
    ctx.fillStyle = WOOD;
    rr(ctx, 10, -14, 16, 12, 5);
    ctx.fill();
    ctx.fillStyle = '#2c3440';
    ctx.beginPath();
    ctx.arc(-18, 12, 7, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(-18, 12, 3, 0, 6.29);
    ctx.fill();
  }
  ctx.restore();
}

export function drawRoom(ctx, state, t) {
  drawWallsAndFloor(ctx, t);
  drawWindow(ctx, t, state);
  drawShelf(ctx, state);
  drawClock(ctx, t);
  drawChart(ctx);
  drawPaintingAndSafe(ctx, state);
  drawRug(ctx, state);
  drawDesk(ctx, t, state);
  drawGlobe(ctx, t);
  drawTelescope(ctx, t, state);
  drawDoor(ctx, t, state);

  // Dust drifting through the lamplight and moonbeam.
  for (const m of DUST) {
    const dx = Math.sin(t * m.s + m.p) * 14;
    const dy = Math.cos(t * m.s * 0.7 + m.p) * 9;
    ctx.fillStyle = `rgba(255,236,200,${0.10 + 0.10 * Math.sin(t + m.p)})`;
    ctx.beginPath();
    ctx.arc(m.x + dx, m.y + dy, m.r, 0, 6.29);
    ctx.fill();
  }

  // Gentle vignette to keep the eye inside the room.
  const vig = ctx.createRadialGradient(640, 350, 380, 640, 350, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2,4,10,0.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}
