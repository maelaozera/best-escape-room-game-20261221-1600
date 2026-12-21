// The Moonlens Observatory — a one-room escape game.
// You are the astronomer's apprentice, locked in at midnight by a door with
// three locks: a keypad, a set of constellation dials, and an iron keyhole.
// Every answer is already in the room, hiding in plain sight: gold numbers on
// book spines, a clock stopped at 11:47, a star chart, a folded rug corner.
//
// Mouse: click anything that catches your eye. Keyboard: Tab or arrow keys
// move between hotspots, Enter interacts, number keys work the keypads,
// H asks for a hint, M mutes, R restarts.

import { STAGE_W, STAGE_H, HOTSPOTS, drawRoom, drawItemIcon, rr } from './room.js';
import {
  ensureAudio, toggleMute, isMuted,
  sfxClick, sfxHover, sfxPaper, sfxPickup, sfxKeypadBeep, sfxDialTick,
  sfxDenied, sfxUnlock, sfxCreak, sfxClunk, sfxWin,
} from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const SAFE_CODE = '1147';   // the stopped clock: 11:47
const DOOR_CODE = '8264';   // gold numbers on the second shelf
const DIAL_CODE = [3, 5, 2]; // stars in the Belt, the Crown, the Twins

const ITEM_NAMES = {
  'brass-key': 'Brass key',
  'star-lens': 'Star lens',
  'journal': 'Journal page',
  'crank': 'Crank handle',
  'iron-key': 'Iron door key',
};

function freshState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    moves: 0,
    hintsUsed: 0,
    inventory: [],
    selected: null,
    rugLifted: false,
    drawerOpen: false,
    lensTaken: false,
    journalTaken: false,
    lensIn: false,
    telescopeSeen: false,
    paintingMoved: false,
    safeOpen: false,
    safeCode: '',
    crankIn: false,
    dials: [0, 0, 0],
    keypadOpen: false,
    dialOpen: false,
    keyOpen: false,
    doorOpenAmt: 0,
    escaped: false,
    overlay: null,      // { kind: 'examine'|'keypad'|'dials'|'journal'|'telescope'|'win', ... }
    toast: null,        // { text, until }
    hover: null,
    focusIndex: -1,
    shake: 0,
    sparkles: [],
  };
}

let state = freshState();
let mouse = { x: -99, y: -99 };

function say(text) {
  statusEl.textContent = text;
}

function toast(text, seconds = 3.4) {
  state.toast = { text, until: performance.now() + seconds * 1000 };
  say(text);
}

function examine(title, body, extra = {}) {
  state.overlay = { kind: 'examine', title, body, ...extra };
  say(`${title}. ${body}`);
}

function has(item) {
  return state.inventory.includes(item);
}

function give(item) {
  if (!has(item)) state.inventory.push(item);
  sfxPickup();
  toast(`Picked up: ${ITEM_NAMES[item]}`);
  burst(640, 640, '#f6d98a');
}

function burst(x, y, colour) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 150;
    state.sparkles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.9 + Math.random() * 0.5, colour,
    });
  }
}

function locksOpen() {
  return [state.keypadOpen, state.dialOpen, state.keyOpen].filter(Boolean).length;
}

function objective() {
  if (state.escaped) return 'You escaped into the dawn.';
  if (locksOpen() === 3) return 'All three locks are open — click the door!';
  if (!state.rugLifted) return 'Find a way out. Start by looking around the room.';
  if (!state.drawerOpen) return 'A brass key. What might it open?';
  if (!state.lensIn) return 'Fit the star lens into the telescope.';
  if (!state.paintingMoved) return 'The comet points at the painting. Look closer.';
  if (!state.safeOpen) return 'Open the wall safe. The journal hints at its code.';
  if (!state.keypadOpen || !state.dialOpen || !state.keyOpen) {
    return `Open the door's three locks (${locksOpen()} of 3 done).`;
  }
  return 'Escape!';
}

const HINTS = [
  () => !state.rugLifted && 'One corner of the rug is folded back, and something glints beneath it.',
  () => !state.drawerOpen && 'The brass key fits the desk drawer lock.',
  () => !state.lensIn && 'Click the telescope to fit the star lens into its empty socket.',
  () => !state.telescopeSeen && 'Look through the telescope — follow where the comet points.',
  () => !state.paintingMoved && 'Click the painting. Astronomers hide things behind paintings.',
  () => !state.safeOpen && 'The journal says the safe remembers the hour the clock stopped. Read the clock face.',
  () => !state.keypadOpen && 'Four books on the second shelf carry gold numbers, left to right.',
  () => !state.crankIn && 'The dial mechanism needs the crank handle from the safe. Click the door.',
  () => !state.dialOpen && 'Count the stars: the Belt, then the Crown, then the Twins.',
  () => !state.keyOpen && 'Use the iron key from the safe on the door.',
  () => 'All three locks are open. Click the door and step into the dawn.',
];

function useHint() {
  for (const hint of HINTS) {
    const text = hint();
    if (text) {
      state.hintsUsed++;
      examine('A quiet hint', text);
      sfxPaper();
      return;
    }
  }
}

// ---- interactions: one handler per hotspot ----

function interact(id) {
  ensureAudio();
  state.moves++;
  if (state.escaped) return;
  switch (id) {
    case 'rug':
      if (!state.rugLifted) {
        state.rugLifted = true;
        sfxPaper();
        give('brass-key');
        examine('Under the rug',
          'The folded corner was no accident. Beneath it lies a small brass key, still warm from the floorboards. Someone wanted it found — but only by someone who looks.');
      } else {
        examine('The rug', 'Woven stars, a crescent at its heart. Nothing else hides beneath it now.');
      }
      break;

    case 'desk':
      if (!state.drawerOpen) {
        if (has('brass-key')) {
          state.drawerOpen = true;
          sfxUnlock();
          examine('The desk drawer',
            'The brass key turns with a soft click. Inside: a lens of blue glass in a gold ring, and a torn journal page. Click the drawer again to take them.');
        } else {
          sfxDenied();
          state.shake = 6;
          examine('The desk drawer', 'Locked. The keyhole is small and brass-rimmed — a little key would fit.');
        }
      } else if (!state.lensTaken || !state.journalTaken) {
        if (!state.lensTaken) { state.lensTaken = true; give('star-lens'); }
        if (!state.journalTaken) { state.journalTaken = true; state.inventory.push('journal'); }
        examine('From the drawer',
          'You take the star lens and the journal page. The page is worth reading — click it in your inventory.');
      } else {
        examine('The desk', 'Ink, quill, star charts half-finished. The astronomer left in a hurry — or was taken in one.');
      }
      break;

    case 'telescope':
      if (!state.lensIn) {
        if (has('star-lens')) {
          state.lensIn = true;
          state.inventory = state.inventory.filter((i) => i !== 'star-lens');
          sfxClunk();
          burst(760, 330, '#bfe0ff');
          examine('The telescope',
            'The star lens seats into the empty socket with a satisfying clunk. Moonlight gathers in the glass. Click again to look through it.');
        } else {
          examine('The telescope',
            'A magnificent brass telescope — but its great lens is missing. The empty socket is ringed in gold, waiting.');
        }
      } else {
        state.telescopeSeen = true;
        state.overlay = { kind: 'telescope' };
        sfxClick();
        say('Through the telescope: the comet hangs over the rooftops, its tail pointing down at the painting on the wall.');
      }
      break;

    case 'window':
      examine('The dome window',
        'A comet hangs over the sleeping town, exactly where it hung the night the clock stopped. The glass is thick, the frame is bolted — this is not the way out.');
      break;

    case 'clock':
      sfxClick();
      examine('The stopped clock',
        'The pendulum is frozen mid-swing. The hands stopped at eleven forty-seven — 11:47 — the moment the comet appeared. The astronomer never wound it again.');
      break;

    case 'shelf':
      sfxPaper();
      examine('The bookshelf',
        'Star atlases, tide tables, a cookbook with suspicious stains. On the second shelf, four volumes carry gold numbers on their spines, left to right: 8, 2, 6, 4. Curious shelving.');
      break;

    case 'chart':
      sfxPaper();
      examine('Chart of Three Watchers',
        'Three constellations are inked in gold. The Belt has 3 stars. The Crown has 5. The Twins have 2. Beneath them, in pencil: "the door remembers the sky."');
      break;

    case 'painting':
      if (!state.paintingMoved) {
        state.paintingMoved = true;
        sfxCreak();
        examine('Behind the painting',
          'The painting of the observatory swings aside on a hidden hinge. Behind it: a wall safe with a keypad and a heavy wheel. Of course.');
      } else if (!state.safeOpen) {
        state.overlay = { kind: 'keypad', target: 'safe', entry: '' };
        sfxClick();
        say('Wall safe keypad. Type four digits.');
      } else {
        examine('The wall safe', 'Open and empty. Its secrets are in your pockets now.');
      }
      break;

    case 'door':
      interactDoor();
      break;
  }
}

function interactDoor() {
  if (locksOpen() === 3) {
    escape();
    return;
  }
  state.overlay = { kind: 'door' };
  sfxClick();
  say('The door has three locks: a keypad, constellation dials, and an iron keyhole. Choose one.');
}

function escape() {
  state.escaped = true;
  state.elapsed = (performance.now() - state.startedAt) / 1000;
  sfxCreak();
  setTimeout(() => sfxWin(), 450);
  burst(1110, 380, '#ffd97a');
  burst(1110, 520, '#f6d98a');
  say('The door swings open. You escaped into the dawn.');
}

function trySafeCode(entry) {
  if (entry === SAFE_CODE) {
    state.safeOpen = true;
    state.overlay = null;
    sfxUnlock();
    give('iron-key');
    state.inventory.push('crank');
    toast('Picked up: Crank handle', 3.4);
    examine('The safe opens',
      '11:47 — the hour the clock stopped. Inside the safe: a heavy iron door key and a crank handle with a square socket. Both are yours now.');
  } else {
    sfxDenied();
    state.shake = 8;
    toast('The safe buzzes. Wrong code.', 2.2);
  }
}

function tryDoorCode(entry) {
  if (entry === DOOR_CODE) {
    state.keypadOpen = true;
    state.overlay = null;
    sfxUnlock();
    burst(1090, 420, '#9fe8bb');
    toast('Keypad lock open — 8, 2, 6, 4, straight off the bookshelf.');
    checkAllLocks();
  } else {
    sfxDenied();
    state.shake = 8;
    toast('The keypad flashes red. Wrong code.', 2.2);
  }
}

function checkAllLocks() {
  if (locksOpen() === 3 && !state.escaped) {
    setTimeout(() => toast('All three locks are open. Click the door!', 4), 600);
  }
}

// ---- overlay actions (buttons are hit-tested from the same layout code) ----

function overlayButtons() {
  const o = state.overlay;
  if (!o) return [];
  const buttons = [];
  if (o.kind === 'examine' || o.kind === 'journal' || o.kind === 'telescope') {
    buttons.push({ id: 'close', x: 640 - 70, y: 512, w: 140, h: 42, label: 'Close' });
  } else if (o.kind === 'door') {
    buttons.push({ id: 'door-keypad', x: 430, y: 300, w: 420, h: 54, label: state.keypadOpen ? '✓ Keypad lock — open' : '⌨  Keypad lock' });
    buttons.push({ id: 'door-dials', x: 430, y: 366, w: 420, h: 54, label: state.dialOpen ? '✓ Constellation dials — open' : '✦  Constellation dials' });
    buttons.push({ id: 'door-key', x: 430, y: 432, w: 420, h: 54, label: state.keyOpen ? '✓ Iron key lock — open' : '⚿  Iron key lock' });
    buttons.push({ id: 'close', x: 640 - 70, y: 512, w: 140, h: 42, label: 'Step back' });
  } else if (o.kind === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      buttons.push({ id: `key-${k}`, x: 520 + col * 84, y: 300 + row * 62, w: 72, h: 52, label: k });
    });
    buttons.push({ id: 'close', x: 640 - 70, y: 562, w: 140, h: 40, label: 'Step back' });
  } else if (o.kind === 'dials') {
    for (let i = 0; i < 3; i++) {
      buttons.push({ id: `dial-up-${i}`, x: 452 + i * 140, y: 268, w: 104, h: 44, label: '▲' });
      buttons.push({ id: `dial-down-${i}`, x: 452 + i * 140, y: 428, w: 104, h: 44, label: '▼' });
    }
    buttons.push({ id: 'close', x: 640 - 70, y: 512, w: 140, h: 42, label: 'Step back' });
  } else if (o.kind === 'win') {
    buttons.push({ id: 'restart', x: 640 - 110, y: 500, w: 220, h: 48, label: 'Play again' });
  }
  return buttons;
}

function pressButton(id) {
  ensureAudio();
  const o = state.overlay;
  if (id === 'close') {
    state.overlay = null;
    sfxClick();
    return;
  }
  if (id === 'restart') {
    state = freshState();
    sfxClick();
    toast('Locked in again. The comet is waiting.');
    return;
  }
  if (!o) return;
  if (o.kind === 'door') {
    if (id === 'door-keypad') {
      if (state.keypadOpen) { toast('The keypad lock is already open.'); return; }
      state.overlay = { kind: 'keypad', target: 'door', entry: '' };
      sfxClick();
    } else if (id === 'door-dials') {
      if (state.dialOpen) { toast('The dials already show the sky. That lock is open.'); return; }
      if (!state.crankIn) {
        if (has('crank')) {
          state.crankIn = true;
          state.inventory = state.inventory.filter((i) => i !== 'crank');
          sfxClunk();
          toast('The crank handle seats into the dial mechanism. Now it can turn.');
          state.overlay = { kind: 'dials' };
        } else {
          sfxDenied();
          state.shake = 6;
          examine('The constellation dials',
            'Three brass dials, each numbered 0 to 9 — but the mechanism has no handle. A square socket waits for a crank.');
        }
      } else {
        state.overlay = { kind: 'dials' };
        sfxClick();
      }
    } else if (id === 'door-key') {
      if (state.keyOpen) { toast('The iron key already turned. That lock is open.'); return; }
      if (has('iron-key')) {
        state.keyOpen = true;
        state.inventory = state.inventory.filter((i) => i !== 'iron-key');
        state.overlay = null;
        sfxUnlock();
        burst(1090, 545, '#9fe8bb');
        toast('The iron key turns like it was made for this door. Because it was.');
        checkAllLocks();
      } else {
        sfxDenied();
        state.shake = 6;
        examine('The iron keyhole', 'A heavy old keyhole. Whatever key fits it is iron, long, and somewhere in this room.');
      }
    }
    return;
  }
  if (o.kind === 'keypad' && id.startsWith('key-')) {
    const k = id.slice(4);
    if (k === 'C') {
      o.entry = '';
      sfxClick();
    } else if (k === '⌫') {
      o.entry = o.entry.slice(0, -1);
      sfxClick();
    } else if (o.entry.length < 4) {
      o.entry += k;
      sfxKeypadBeep(Number(k));
      if (o.entry.length === 4) {
        const entry = o.entry;
        setTimeout(() => {
          if (o.target === 'safe') trySafeCode(entry);
          else tryDoorCode(entry);
          if (state.overlay && state.overlay.kind === 'keypad') state.overlay.entry = '';
        }, 260);
      }
    }
    return;
  }
  if (o.kind === 'dials' && id.startsWith('dial-')) {
    const [, dir, idx] = id.split('-');
    const i = Number(idx);
    state.dials[i] = (state.dials[i] + (dir === 'up' ? 1 : 9)) % 10;
    sfxDialTick();
    if (state.dials.every((d, j) => d === DIAL_CODE[j])) {
      state.dialOpen = true;
      setTimeout(() => {
        state.overlay = null;
        sfxUnlock();
        burst(1090, 482, '#9fe8bb');
        toast('3 — 5 — 2. The Belt, the Crown, the Twins. The dial lock springs open.');
        checkAllLocks();
      }, 350);
    }
  }
}

// ---- drawing the interface over the room ----

function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(' ');
  const lines = [];
  let lineText = '';
  for (const word of words) {
    const trial = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && lineText) {
      lines.push(lineText);
      lineText = word;
    } else {
      lineText = trial;
    }
  }
  if (lineText) lines.push(lineText);
  return lines;
}

function drawButton(b) {
  const hovered = mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
  ctx.fillStyle = hovered ? '#3d5a73' : '#24384a';
  rr(ctx, b.x, b.y, b.w, b.h, 9);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#f6d98a' : '#9a7a3c';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 9);
  ctx.stroke();
  ctx.fillStyle = '#f3e8cf';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function panel(x, y, w, h) {
  ctx.fillStyle = 'rgba(5,8,16,0.62)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 8, y + 12, w, h, 16);
  ctx.fill();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#2c2438');
  grad.addColorStop(1, '#1c1626');
  ctx.fillStyle = grad;
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#d6b26a';
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(214,178,106,0.35)';
  ctx.lineWidth = 1.4;
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 12);
  ctx.stroke();
}

function drawOverlay(t) {
  const o = state.overlay;
  if (!o) return;
  if (o.kind === 'examine') {
    panel(340, 196, 600, 386);
    ctx.fillStyle = '#f6d98a';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.title, 640, 248);
    ctx.fillStyle = 'rgba(214,178,106,0.6)';
    ctx.fillRect(520, 272, 240, 2);
    ctx.fillStyle = '#efe3c8';
    const lines = wrapText(o.body, 500, '20px Georgia, serif');
    ctx.font = '20px Georgia, serif';
    lines.forEach((ln, i) => ctx.fillText(ln, 640, 316 + i * 30));
  } else if (o.kind === 'journal') {
    panel(360, 176, 560, 406);
    ctx.save();
    ctx.translate(640, 372);
    ctx.rotate(-0.012);
    ctx.fillStyle = '#efe3c8';
    rr(ctx, -230, -168, 460, 330, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(154,138,98,0.5)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(-200, -96 + i * 30);
      ctx.lineTo(200, -96 + i * 30);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a3a26';
    ctx.font = 'italic bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Journal — the night of the comet', 0, -128);
    ctx.font = 'italic 20px Georgia, serif';
    const lines = [
      '"It came at eleven forty-seven, and',
      'the clock has refused to move since.',
      'I have locked the door three ways,',
      'as the old astronomers taught:',
      'by numbers, by stars, by iron.',
      'The safe remembers the hour.',
      'The shelf remembers the numbers.',
      'The chart remembers the sky.',
      'Forgive me. — E."',
    ];
    lines.forEach((ln, i) => ctx.fillText(ln, 0, -82 + i * 30));
    ctx.restore();
  } else if (o.kind === 'telescope') {
    panel(300, 150, 680, 432);
    ctx.save();
    ctx.beginPath();
    ctx.arc(640, 356, 168, 0, 6.29);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 190, 0, 524);
    sky.addColorStop(0, '#060b26');
    sky.addColorStop(1, '#24356e');
    ctx.fillStyle = sky;
    ctx.fillRect(460, 180, 360, 360);
    for (let i = 0; i < 90; i++) {
      const sx = 480 + ((i * 137) % 320);
      const sy = 200 + ((i * 89) % 300);
      ctx.fillStyle = `rgba(240,244,255,${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1 + (i % 3) * 0.6, 0, 6.29);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(190,230,255,0.9)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(724, 268);
    ctx.quadraticCurveTo(640, 330, 540, 430);
    ctx.stroke();
    ctx.fillStyle = '#eaf6ff';
    ctx.beginPath();
    ctx.arc(728, 264, 11, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = '#e9eef7';
    ctx.beginPath();
    ctx.arc(548, 256, 30, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = 'rgba(160,172,196,0.55)';
    ctx.beginPath();
    ctx.arc(538, 248, 7, 0, 6.29);
    ctx.arc(558, 266, 5, 0, 6.29);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#d6b26a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(640, 356, 168, 0, 6.29);
    ctx.stroke();
    ctx.fillStyle = '#f6d98a';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Through the star lens', 640, 196);
    ctx.fillStyle = '#efe3c8';
    ctx.font = '19px Georgia, serif';
    ctx.fillText('The comet\u2019s tail points down — straight at the painting.', 640, 552 - 8);
  } else if (o.kind === 'door') {
    panel(380, 196, 520, 386);
    ctx.fillStyle = '#f6d98a';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The locked door', 640, 248);
    ctx.fillStyle = '#efe3c8';
    ctx.font = '19px Georgia, serif';
    ctx.fillText(`Three locks, ${locksOpen()} open. Choose one to work on.`, 640, 282);
  } else if (o.kind === 'keypad') {
    panel(430, 176, 420, 442);
    ctx.fillStyle = '#f6d98a';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(o.target === 'safe' ? 'Wall safe keypad' : 'Door keypad lock', 640, 222);
    ctx.fillStyle = '#10151d';
    rr(ctx, 520, 240, 240, 46, 8);
    ctx.fill();
    ctx.strokeStyle = '#9a7a3c';
    ctx.lineWidth = 2;
    rr(ctx, 520, 240, 240, 46, 8);
    ctx.stroke();
    ctx.font = 'bold 32px Georgia, serif';
    for (let i = 0; i < 4; i++) {
      const ch = o.entry[i] || '·';
      ctx.fillStyle = o.entry[i] ? '#ffd97a' : '#46525f';
      ctx.fillText(ch, 572 + i * 46, 264);
    }
  } else if (o.kind === 'dials') {
    panel(380, 196, 520, 386);
    ctx.fillStyle = '#f6d98a';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Constellation dials', 640, 244);
    const names = ['THE BELT', 'THE CROWN', 'THE TWINS'];
    for (let i = 0; i < 3; i++) {
      const cx = 504 + i * 140;
      const cy = 370;
      const wheel = ctx.createRadialGradient(cx - 10, cy - 14, 6, cx, cy, 52);
      wheel.addColorStop(0, '#e8c87e');
      wheel.addColorStop(0.6, '#b08a42');
      wheel.addColorStop(1, '#7a5c26');
      ctx.fillStyle = wheel;
      ctx.beginPath();
      ctx.arc(cx, cy, 50, 0, 6.29);
      ctx.fill();
      ctx.strokeStyle = '#5e471c';
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        ctx.strokeStyle = 'rgba(94,71,28,0.7)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42);
        ctx.lineTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
        ctx.stroke();
      }
      ctx.fillStyle = '#241708';
      ctx.font = 'bold 46px Georgia, serif';
      ctx.fillText(String(state.dials[i]), cx, cy + 2);
      ctx.fillStyle = '#efe3c8';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(names[i], cx, 494);
    }
  } else if (o.kind === 'win') {
    panel(330, 170, 620, 412);
    ctx.fillStyle = '#f6d98a';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ You escaped! ✦', 640, 252);
    ctx.fillStyle = '#efe3c8';
    ctx.font = '21px Georgia, serif';
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.fillText('The door swings wide and dawn pours in.', 640, 304);
    ctx.fillText('Behind you, the clock ticks once — and starts again.', 640, 336);
    ctx.font = 'bold 23px Georgia, serif';
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(`Time ${mins}:${String(secs).padStart(2, '0')}   ·   Moves ${state.moves}   ·   Hints ${state.hintsUsed}`, 640, 396);
    const stars = state.hintsUsed === 0 ? '★★★  No hints — a true astronomer.' : state.hintsUsed <= 2 ? '★★☆  Sharp eyes.' : '★☆☆  Out is out!';
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#efe3c8';
    ctx.fillText(stars, 640, 440);
  }
  for (const b of overlayButtons()) drawButton(b);
}

function drawHud(t) {
  // Top bar: title, objective, timer, lock pips.
  const bar = ctx.createLinearGradient(0, 0, 0, 62);
  bar.addColorStop(0, '#1c1626');
  bar.addColorStop(1, '#14101e');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, STAGE_W, 62);
  ctx.fillStyle = 'rgba(214,178,106,0.55)';
  ctx.fillRect(0, 62, STAGE_W, 2);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f6d98a';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('✦ The Moonlens Observatory', 22, 32);
  ctx.fillStyle = '#efe3c8';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(objective(), 668, 32);
  const elapsed = state.escaped ? state.elapsed : (performance.now() - state.startedAt) / 1000;
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#efe3c8';
  ctx.fillText(`⏱ ${mm}:${ss}`, 1136, 32);
  // Lock pips.
  const pips = [state.keypadOpen, state.dialOpen, state.keyOpen];
  pips.forEach((open, i) => {
    ctx.fillStyle = open ? '#57c785' : '#5e4a52';
    ctx.beginPath();
    ctx.arc(1166 + i * 30, 32, 10, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = '#14101e';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(open ? '✓' : '🔒'.slice(0, 1), 1166 + i * 30, 33);
  });

  // Bottom bar: inventory slots, hint and mute buttons.
  const invBar = ctx.createLinearGradient(0, 640, 0, STAGE_H);
  invBar.addColorStop(0, '#1c1626');
  invBar.addColorStop(1, '#100c18');
  ctx.fillStyle = invBar;
  ctx.fillRect(0, 640, STAGE_W, 80);
  ctx.fillStyle = 'rgba(214,178,106,0.55)';
  ctx.fillRect(0, 640, STAGE_W, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9a8a62';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('INVENTORY', 22, 680);
  for (let i = 0; i < 5; i++) {
    const sx = 138 + i * 92;
    const item = state.inventory[i];
    const hovered = mouse.x >= sx && mouse.x <= sx + 80 && mouse.y >= 650 && mouse.y <= 712;
    ctx.fillStyle = item ? (hovered ? '#3d3450' : '#2c2438') : 'rgba(44,36,56,0.45)';
    rr(ctx, sx, 650, 80, 62, 9);
    ctx.fill();
    ctx.strokeStyle = item ? '#d6b26a' : 'rgba(154,122,60,0.4)';
    ctx.lineWidth = item ? 2.2 : 1.4;
    rr(ctx, sx, 650, 80, 62, 9);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, sx + 40, 674, 0.92);
      ctx.fillStyle = '#efe3c8';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[item], sx + 40, 704);
    }
  }
  drawButton({ id: 'hint', x: 1036, y: 652, w: 104, h: 46, label: '💡 Hint' });
  drawButton({ id: 'mute', x: 1152, y: 652, w: 104, h: 46, label: isMuted() ? '🔇 Muted' : '🔊 Sound' });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#6e6250';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click objects · Tab + Enter · H hint · R restart', 640, 680);
}

function drawHotspotHints(t) {
  if (state.overlay || state.escaped) return;
  HOTSPOTS.forEach((h, i) => {
    const active = state.hover === h.id || state.focusIndex === i;
    if (!active) return;
    const pulse = 0.55 + 0.3 * Math.sin(t * 5);
    ctx.strokeStyle = `rgba(246,217,138,${pulse})`;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([9, 7]);
    rr(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // Floating label.
    ctx.font = 'bold 17px Georgia, serif';
    const w = ctx.measureText(h.label).width + 26;
    const lx = Math.min(Math.max(h.x + h.w / 2 - w / 2, 8), STAGE_W - w - 8);
    const ly = Math.max(h.y - 42, 70);
    ctx.fillStyle = 'rgba(20,16,30,0.92)';
    rr(ctx, lx, ly, w, 32, 8);
    ctx.fill();
    ctx.strokeStyle = '#d6b26a';
    ctx.lineWidth = 1.6;
    rr(ctx, lx, ly, w, 32, 8);
    ctx.stroke();
    ctx.fillStyle = '#f6d98a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, lx + w / 2, ly + 17);
  });
}

function drawToast() {
  if (!state.toast) return;
  if (performance.now() > state.toast.until) {
    state.toast = null;
    return;
  }
  ctx.font = 'bold 19px Georgia, serif';
  const w = Math.min(ctx.measureText(state.toast.text).width + 44, 1120);
  const x = 640 - w / 2;
  ctx.fillStyle = 'rgba(20,16,30,0.94)';
  rr(ctx, x, 76, w, 44, 10);
  ctx.fill();
  ctx.strokeStyle = '#d6b26a';
  ctx.lineWidth = 2;
  rr(ctx, x, 76, w, 44, 10);
  ctx.stroke();
  ctx.fillStyle = '#f3e8cf';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, 640, 99);
}

function drawSparkles(dt) {
  state.sparkles = state.sparkles.filter((s) => s.life > 0);
  for (const s of state.sparkles) {
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 190 * dt;
    ctx.fillStyle = s.colour;
    ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
    ctx.beginPath();
    ctx.arc(s.x, s.y, 3, 0, 6.29);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---- input ----

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function hotspotAt(x, y) {
  // Later hotspots win ties (the telescope stands in front of the window).
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  mouse = toStage(event);
  const h = state.overlay ? null : hotspotAt(mouse.x, mouse.y);
  const id = h ? h.id : null;
  if (id !== state.hover) {
    state.hover = id;
    if (id) sfxHover();
  }
  canvas.style.cursor = id || state.overlay ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  ensureAudio();
  const p = toStage(event);
  mouse = p;
  // HUD buttons first.
  if (p.x >= 1036 && p.x <= 1140 && p.y >= 652 && p.y <= 698) { useHint(); return; }
  if (p.x >= 1152 && p.x <= 1256 && p.y >= 652 && p.y <= 698) {
    toast(toggleMute() ? 'Sound off.' : 'Sound on.', 1.6);
    return;
  }
  // Inventory: the journal page can be re-read any time.
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = 138 + i * 92;
    if (p.x >= sx && p.x <= sx + 80 && p.y >= 650 && p.y <= 712) {
      const item = state.inventory[i];
      if (item === 'journal') {
        state.overlay = { kind: 'journal' };
        sfxPaper();
      } else {
        toast(`${ITEM_NAMES[item]} — use it on the right object.`, 2.4);
        sfxClick();
      }
      return;
    }
  }
  if (state.overlay) {
    for (const b of overlayButtons()) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        pressButton(b.id);
        return;
      }
    }
    return;
  }
  const h = hotspotAt(p.x, p.y);
  if (h) interact(h.id);
});

canvas.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key;
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowUp') {
    event.preventDefault();
    const dir = key === 'ArrowLeft' || key === 'ArrowUp' || (key === 'Tab' && event.shiftKey) ? -1 : 1;
    state.focusIndex = (state.focusIndex + dir + HOTSPOTS.length) % HOTSPOTS.length;
    state.hover = HOTSPOTS[state.focusIndex].id;
    say(HOTSPOTS[state.focusIndex].label);
    sfxHover();
    return;
  }
  if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (state.overlay) pressButton('close');
    else if (state.focusIndex >= 0) interact(HOTSPOTS[state.focusIndex].id);
    return;
  }
  if (key === 'Escape' && state.overlay) {
    state.overlay = null;
    return;
  }
  if ((key === 'h' || key === 'H') && !state.overlay) { useHint(); return; }
  if (key === 'm' || key === 'M') { toast(toggleMute() ? 'Sound off.' : 'Sound on.', 1.6); return; }
  if (key === 'r' || key === 'R') {
    state = freshState();
    toast('Locked in again. The comet is waiting.');
    return;
  }
  const o = state.overlay;
  if (o && o.kind === 'keypad') {
    if (/^[0-9]$/.test(key)) pressButton(`key-${key}`);
    else if (key === 'Backspace') pressButton('key-⌫');
    else if (key === 'Delete') pressButton('key-C');
  }
  if (o && o.kind === 'dials' && /^[1-9]$/.test(key)) {
    // Number keys nudge dials: 1/2, 4/5, 7/8 for down/up on each dial.
    const map = { 1: 'dial-down-0', 2: 'dial-up-0', 4: 'dial-down-1', 5: 'dial-up-1', 7: 'dial-down-2', 8: 'dial-up-2' };
    if (map[key]) pressButton(map[key]);
  }
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  canvas.style.width = `${Math.floor(STAGE_W * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ---- screenshot staging: ?shot=start|keypad|inventory|win ----
// Deterministic states so the maker's screenshots show real gameplay moments.

function stageShot(name) {
  if (name === 'start') {
    state.hover = 'rug';
    toast('Locked in. Three locks on the door — and every clue in plain sight.', 60);
  } else if (name === 'keypad') {
    state.rugLifted = true;
    state.drawerOpen = true;
    state.lensTaken = true;
    state.journalTaken = true;
    state.lensIn = true;
    state.telescopeSeen = true;
    state.paintingMoved = true;
    state.inventory = ['brass-key', 'journal'];
    state.overlay = { kind: 'keypad', target: 'safe', entry: '11' };
  } else if (name === 'inventory') {
    state.rugLifted = true;
    state.drawerOpen = true;
    state.lensTaken = true;
    state.journalTaken = true;
    state.lensIn = true;
    state.paintingMoved = true;
    state.safeOpen = true;
    state.keypadOpen = true;
    state.inventory = ['brass-key', 'journal', 'crank', 'iron-key'];
    state.hover = 'door';
    toast('Safe open, keypad lock beaten. Two locks to go.', 60);
  } else if (name === 'win') {
    state.rugLifted = true;
    state.drawerOpen = true;
    state.lensTaken = true;
    state.journalTaken = true;
    state.lensIn = true;
    state.paintingMoved = true;
    state.safeOpen = true;
    state.crankIn = true;
    state.dials = [...DIAL_CODE];
    state.keypadOpen = true;
    state.dialOpen = true;
    state.keyOpen = true;
    state.inventory = ['brass-key', 'journal'];
    state.escaped = true;
    state.elapsed = 214;
    state.moves = 23;
    state.doorOpenAmt = 1;
    state.overlay = { kind: 'win' };
  }
}

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) stageShot(shotParam);

// ---- main loop ----

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;

  if (state.escaped && state.doorOpenAmt < 1) {
    state.doorOpenAmt = Math.min(1, state.doorOpenAmt + dt * 0.55);
    if (state.doorOpenAmt >= 1 && !state.overlay) {
      state.overlay = { kind: 'win' };
    }
  }

  ctx.save();
  if (state.shake > 0) {
    state.shake = Math.max(0, state.shake - dt * 26);
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawRoom(ctx, state, t);
  ctx.restore();

  drawHotspotHints(t);
  drawSparkles(dt);
  drawHud(t);
  drawOverlay(t);
  drawToast();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

say('The Moonlens Observatory. You are locked in. Click objects to examine them; press H for a hint.');
