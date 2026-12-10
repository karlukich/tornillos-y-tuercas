// Motor de El Taller de Tuerqui: reglas, bot y generador, sin DOM (se prueba con node test.js).
// Estado: plates = tablas por capas (índice mayor = más arriba), rectángulo de puntos [x0..x1]×[y0..y1], glass = cristal.
// screws = { x, y, c (color), p (tabla), lock (cajas llenas que necesita), hid (se ve «?»), out }.
// queue = cajas en orden ({ cols: [1 o 2 colores] }); active = cajas abiertas ({ cols, s: [colores dentro] } o null);
// tray = colores en la bandeja de espera; trayCap = huecos; filled = cajas llenadas; left[p] = tornillos que le quedan a la tabla p.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

const BOX = 3, GW = 6, GH = 7; // tornillos por caja, rejilla de puntos del tablero
const inPlate = (q, x, y) => q.x0 <= x && x <= q.x1 && q.y0 <= y && y <= q.y1;
// tapado = alguna tabla de encima (que no se haya caído) cubre su punto, aunque sea de cristal
function covered(st, i) { const s = st.screws[i];
  for (let q = s.p + 1; q < st.plates.length; q++) if (st.left[q] && inPlate(st.plates[q], s.x, s.y)) return true;
  return false }
const locked = (st, i) => st.screws[i].lock > st.filled;
const isFree = (st, i) => !st.screws[i].out && !covered(st, i) && !locked(st, i);
// caja abierta que lo acepta: la primera por la izquierda con su color y sitio (misma regla para la interfaz y el bot)
const boxFor = (st, c) => st.active.findIndex(b => b && b.cols.includes(c) && b.s.length < BOX);
const canTake = (st, i) => isFree(st, i) && (boxFor(st, st.screws[i].c) >= 0 || st.tray.length < st.trayCap);
const won = st => st.screws.every(s => s.out);
const stuck = st => !won(st) && !st.screws.some((_, i) => canTake(st, i));
const newBox = st => st.next < st.queue.length ? { cols: st.queue[st.next++].cols, s: [] } : null;
// caja llena: se va, se destapan los «?» libres, llega la siguiente y recoge de la bandeja lo que le sirva (en cadena)
function fill(st, k, ev) {
  st.filled++; ev.filled.push(k);
  st.screws.forEach((s, i) => { if (s.hid && !s.out && !covered(st, i)) s.hid = false });
  const b = st.active[k] = newBox(st); if (!b) return;
  for (let j = 0; j < st.tray.length && b.s.length < BOX; j++) if (b.cols.includes(st.tray[j])) { b.s.push(st.tray[j]); st.tray.splice(j--, 1); ev.absorbed++ }
  if (b.s.length === BOX) fill(st, k, ev);
}
// saca el tornillo i. Devuelve lo que ha pasado (para animar) o null si no se puede.
function take(st, i) {
  if (!canTake(st, i)) return null;
  const s = st.screws[i], k = boxFor(st, s.c), ev = { i, box: k, filled: [], absorbed: 0, fell: -1, hid: s.hid };
  s.out = true; s.hid = false; if (!--st.left[s.p]) ev.fell = s.p;
  if (k < 0) st.tray.push(s.c);
  else { st.active[k].s.push(s.c); if (st.active[k].s.length === BOX) fill(st, k, ev) }
  return ev;
}
const clone = st => ({ ...st, plates: st.plates, queue: st.queue, screws: st.screws.map(s => ({ ...s })), left: st.left.slice(), tray: st.tray.slice(),
  active: st.active.map(b => b && { cols: b.cols, s: b.s.slice() }) });

// Bot: primero lo que va directo a una caja (de la tabla más alta); si no, a la bandeja el color que antes se va a pedir.
function bot(st0) {
  const st = clone(st0), path = [];
  while (!won(st)) {
    const cand = st.screws.map((_, i) => i).filter(i => canTake(st, i)); if (!cand.length) return null;
    const direct = cand.filter(i => boxFor(st, st.screws[i].c) >= 0), need = c => { const q = st.queue.findIndex((b, j) => j >= st.next && b.cols.includes(c)); return q < 0 ? 1e9 : q };
    const pick = direct.length ? direct.sort((a, b) => st.screws[b].p - st.screws[a].p)[0]
      : cand.sort((a, b) => need(st.screws[a].c) - need(st.screws[b].c) || st.screws[b].p - st.screws[a].p)[0];
    take(st, pick); path.push(pick);
  }
  return path;
}
const replay = (st0, order) => { const st = clone(st0); for (const i of order) if (!take(st, i)) return false; return won(st) };

// Construye un tablero. p: { boxes, colors, tray, slots, swaps, dist, locks, glass, hidden, duo }
const SHAPES = [[2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [1, 3], [1, 4], [2, 2], [3, 2], [2, 3], [3, 3], [4, 2]];
function build(p, r) {
  const n = p.boxes * BOX, ri = k => Math.floor(r() * k), plates = [], screws = [], used = new Set();
  for (let tries = 0; screws.length < n && tries < 2000; tries++) {
    const [w, h] = SHAPES[ri(SHAPES.length)], x0 = ri(GW - w + 1), y0 = ri(GH - h + 1), q = { x0, y0, x1: x0 + w - 1, y1: y0 + h - 1, glass: false, tint: ri(6) };
    const pts = []; for (let y = q.y0; y <= q.y1; y++) for (let x = q.x0; x <= q.x1; x++) if (!used.has(x + ',' + y)) pts.push([x, y, (x === q.x0 || x === q.x1) && (y === q.y0 || y === q.y1) ? r() : 1 + r()]);
    if (!pts.length) continue;
    pts.sort((a, b) => a[2] - b[2]); // esquinas primero
    const k = Math.min(pts.length, n - screws.length, 1 + ri(3));
    for (const [x, y] of pts.slice(0, k)) { used.add(x + ',' + y); screws.push({ x, y, c: 0, p: plates.length, lock: 0, hid: false, out: false }) }
    plates.push(q);
  }
  if (screws.length < n) return null;
  if (p.glass) { const g = plates.slice(1).map((_, i) => i + 1).filter(i => r() < .3); g.push(1 + ri(plates.length - 1)); g.forEach(i => plates[i].glass = true) }
  const st = { plates, screws, left: plates.map((_, q) => screws.filter(s => s.p === q).length), queue: [], next: 0, active: [], tray: [], trayCap: p.tray, filled: 0, slots: p.slots };
  // orden de retirada sin colores (solo capas): de él salen las cajas, para que haya siempre al menos una forma de ganar
  const R = [], tmp = clone(st); tmp.trayCap = 1e9; tmp.active = [{ cols: [0], s: [] }];
  while (R.length < n) { const f = tmp.screws.map((_, i) => i).filter(i => !tmp.screws[i].out && !covered(tmp, i)), i = f[ri(f.length)];
    tmp.screws[i].out = true; tmp.left[tmp.screws[i].p]--; R.push(i) }
  for (let j = 0; j < p.boxes; j++) {
    const recent = st.queue.slice(-2).flatMap(b => b.cols), pool = Array.from({ length: p.colors }, (_, c) => c).filter(c => !recent.includes(c));
    const a = pool.splice(ri(pool.length), 1)[0], duo = p.duo && pool.length && (j === 1 || r() < .3), cols = duo ? [a, pool[ri(pool.length)]] : [a];
    st.queue.push({ cols }); for (let k = 0; k < BOX; k++) screws[R[j * BOX + k]].c = cols[duo ? (k === 2 ? 1 : ri(2)) : 0];
  }
  // desordenar: cambiar colores entre tornillos cercanos en el orden de retirada (obliga a usar la bandeja)
  for (let k = 0; k < p.swaps; k++) { const a = ri(n), b = Math.min(n - 1, a + 1 + ri(p.dist)); [screws[R[a]].c, screws[R[b]].c] = [screws[R[b]].c, screws[R[a]].c] }
  // candados: se abren al llenar tantas cajas como dice su número
  const seen = R.map((i, at) => at).filter(at => at >= 9 && !covered(st, R[at])); // el primero, a la vista desde el principio
  for (let k = 0; k < p.locks && n > 9; k++) { const at = k === 0 && seen.length ? seen[ri(seen.length)] : 9 + ri(n - 9), s = screws[R[at]]; s.lock = Math.max(1, Math.floor(at / BOX) - p.slots) }
  if (p.hidden) { screws.forEach(s => { if (r() < p.hidden) s.hid = true }); screws[R[ri(Math.min(n, 6))]].hid = true }
  for (let k = 0; k < p.slots; k++) st.active.push(newBox(st));
  st.order = R; return st;
}
// el bot o, si no, el orden de construcción. Si nada sale, se reduce el desorden; el último intento (sin desorden,
// sin candados ni cajas dobles, colores sin repetir en tres cajas seguidas) se gana siempre siguiendo el orden de construcción.
// De los K primeros que salen, el que más bandeja exige al bot (más enredado).
function generate(p, seed) {
  let best = null, found = 0;
  for (let tries = 0; tries < 40 && found < (p.K || 1); tries++) {
    const last = tries === 39, q = last ? { ...p, swaps: 0, locks: 0, duo: false } : { ...p, swaps: Math.floor(p.swaps * (1 - tries / 40)) };
    const st = build(q, rng(seed * 31 + tries * 7919)); if (!st) continue;
    let sol = bot(st); if (!sol && replay(st, st.order)) sol = st.order;
    if (!sol) continue;
    const c = clone(st); let peak = 0; for (const i of sol) { take(c, i); peak = Math.max(peak, c.tray.length) }
    found++; if (!best || peak > best.peak) best = { st, sol, peak };
  }
  if (!best) throw new Error('sin nivel ' + JSON.stringify(p));
  best.st.solution = best.sol; best.st.peak = best.peak; return best.st;
}

// Curva de dificultad: el mundo decide qué reglas hay; el modo desplaza la dificultad y fija ayudas y márgenes.
const WORLD_LEN = 30;
const MECH_AT = { lock: 1, glass: 2, hidden: 3, duo: 4, small: 5, timer: 6, single: 7 };
const MODE_TUNE = { facil: { off: 0, extras: 3, tray: 5, sec: 5 }, medio: { off: 20, extras: 2, tray: 5, sec: 3.5 }, dificil: { off: 45, extras: 1, tray: 4, sec: 2.6 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.floor((l - 1) / WORLD_LEN), boss = (l - 1) % WORLD_LEN === WORLD_LEN - 1, d = l + M.off, has = m => w >= MECH_AT[m];
  const boxes = Math.min(12, 4 + Math.floor(d / 35) + (boss ? 2 : 0) + (w >= 8 ? 1 : 0));
  return { boxes, colors: Math.min(8, 3 + Math.floor(d / 50) + (boss ? 1 : 0)), tray: M.tray - (has('small') ? 1 : 0),
    slots: has('single') && (w === MECH_AT.single || l % 3 === 0) ? 1 : 2,
    swaps: Math.round(boxes * BOX * Math.min(.8, .15 + d / 300)), dist: Math.min(9, 3 + Math.floor(d / 50)), K: 1 + Math.min(5, Math.floor(d / 40)),
    locks: has('lock') ? Math.min(3, 1 + Math.floor(d / 120)) : 0, glass: has('glass'), hidden: has('hidden') ? .3 : 0, duo: has('duo'),
    timer: has('timer'), extras: M.extras, sec: M.sec, world: w, boss };
}
// colores del nivel: una ventana de la paleta (en orden salteado) que avanza 3 puestos por nivel o por día,
// para no ver siempre rojo, naranja y amarillo ni repetir los mismos colores en niveles seguidos
const HUES = [0, 4, 2, 6, 1, 5, 3, 7];
function paint(st, seed) { const o = (seed * 3) % 8, m = c => HUES[(o + c) % 8];
  st.queue.forEach(b => b.cols.forEach((c, i, a) => a[i] = m(c))); // las cajas abiertas comparten estas listas
  st.screws.forEach(s => s.c = m(s.c)) }
function makeLevel(l, mode, seed) {
  const p = levelSpec(l, mode), st = generate(p, seed); paint(st, seed);
  st.spec = p; st.seconds = p.timer ? Math.ceil(st.solution.length * p.sec) + 20 : 0;
  return st;
}
if (typeof module !== 'undefined') module.exports = { rng, covered, locked, isFree, boxFor, canTake, take, won, stuck, bot, replay, build, generate, clone, levelSpec, makeLevel, WORLD_LEN, MECH_AT, MODE_TUNE, BOX, GW, GH };
