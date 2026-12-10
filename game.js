// El Taller de Tuerqui: tablero, toques y animaciones. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const NS = 'http://www.w3.org/2000/svg';
// cada color lleva también un símbolo, para distinguirlos sin depender solo del color
const GLYPHS = ['M0 -.1a.1 .1 0 1 0 .001 0z', 'M-.1 -.1h.2v.2h-.2z', 'M0 -.12L.11 .09H-.11z', 'M0 -.13L.13 0 0 .13-.13 0z', 'M-.12 -.03h.24v.06h-.24zM-.03 -.12h.06v.24h-.06z',
  'M-.12 -.03h.24v.06h-.24z', 'M-.03 -.12h.06v.24h-.06z', 'M-.09 -.09L.09 .09M.09 -.09L-.09 .09'];
const OY = 2.45, CX = 2.5, HOLE = .85, TRAY = .75; // el tablero empieza en y = OY; cajas en y≈.5, bandeja en y≈1.6
let st, svgEl, main, fx, colors = [], extras = 0, usedExtra = 0, peak = 0;

const boxX = k => st.slots === 1 ? CX : k ? 4.05 : .95;
const holeAt = (k, j) => [boxX(k) + (j - 1) * HOLE, .52];
const trayAt = j => [CX + (j - (st.trayCap - 1) / 2) * TRAY, 1.6];
const head = (c, x, y, extra = '') => `<g class="head" ${extra}><circle cx="${x}" cy="${y}" r=".3" style="--c:${colors[c]}"/>` +
  `<path class="glyph${c === 7 ? ' st' : ''}" transform="translate(${x} ${y})" d="${GLYPHS[c]}"/></g>`;
function screwSVG(s, i, anim) {
  const x = s.x, y = s.y + OY, free = !covered(st, i), lk = locked(st, i);
  return `<g class="screw${free ? '' : ' under'}" data-i="${i}"><circle class="hit" cx="${x}" cy="${y}" r=".5"/>` +
    (s.hid ? `<g class="head hid"><circle cx="${x}" cy="${y}" r=".3"/><text x="${x}" y="${y + .12}">?</text></g>` : head(s.c, x, y, anim)) +
    (lk ? `<g class="lock"><rect x="${x + .02}" y="${y - .4}" width=".38" height=".3" rx=".06"/><path d="M${x + .09} ${y - .4}v-.07a.12 .12 0 0 1 .24 0v.07"/>` +
      `<text x="${x + .21}" y="${y - .18}">${s.lock - st.filled}</text></g>` : '') + '</g>';
}
function plateSVG(p) {
  const q = st.plates[p], mine = st.screws.map((s, i) => [s, i]).filter(([s]) => s.p === p), rest = mine.filter(([s]) => !s.out);
  let rot = '';
  if (rest.length === 1 && mine.length > 1) { const [s] = rest[0], a = ((q.x0 + q.x1) / 2 - s.x || 1) > 0 ? 4 : -4;
    rot = ` style="transform-origin:${s.x}px ${s.y + OY}px;transform:rotate(${a}deg)"` }
  return `<g class="plate t${q.tint}${q.glass ? ' glass' : ''}"${rot}><rect x="${q.x0 - .45}" y="${q.y0 + OY - .45}" width="${q.x1 - q.x0 + .9}" height="${q.y1 - q.y0 + .9}" rx=".32"/>` +
    (q.glass ? `<path class="shine" d="M${q.x0 - .2} ${q.y1 + OY + .1}L${q.x0 + .2} ${q.y0 + OY - .2}"/>` : '') +
    mine.map(([s]) => `<circle class="hole" cx="${s.x}" cy="${s.y + OY}" r=".2"/>`).join('') + '</g>';
}
function boxSVG(b, k, cls = '', anim = '') {
  const x = boxX(k), w = 2.7;
  if (!b) return `<rect class="box empty" x="${x - w / 2}" y=".05" width="${w}" height=".95" rx=".25"/>`;
  const fill = b.cols.length > 1 ? `<rect x="${x - w / 2}" y=".05" width="${w / 2}" height=".95" rx=".25" style="--c:${colors[b.cols[0]]}"/><rect x="${x}" y=".05" width="${w / 2}" height=".95" rx=".25" style="--c:${colors[b.cols[1]]}"/>`
    : `<rect x="${x - w / 2}" y=".05" width="${w}" height=".95" rx=".25" style="--c:${colors[b.cols[0]]}"/>`;
  return `<g class="box ${cls}">${fill}` + [0, 1, 2].map(j => { const [hx, hy] = holeAt(k, j);
    return `<circle class="slot" cx="${hx}" cy="${hy}" r=".33"/>` + (j < b.s.length ? head(b.s[j], hx, hy, j === b.s.length - 1 ? anim : '') : '') }).join('') + '</g>';
}
const fly = (from, to) => `style="--dx:${(from[0] - to[0]).toFixed(2)};--dy:${(from[1] - to[1]).toFixed(2)}" data-fly="1"`;
// ev = lo que acaba de pasar (para animar solo eso)
function draw(ev) {
  const from = ev && [st.screws[ev.i].x, st.screws[ev.i].y + OY];
  let boxes = '';
  for (let k = 0; k < st.slots; k++) boxes += boxSVG(st.active[k], k, ev && ev.filled.includes(k) ? 'arrive' : '', ev && ev.box === k && !ev.filled.length ? fly(from, holeAt(k, st.active[k].s.length - 1)) : '');
  let tray = '';
  for (let j = 0; j < st.trayCap; j++) { const [x, y] = trayAt(j);
    tray += `<circle class="traySlot${j >= st.trayCap - usedExtra ? ' extra' : ''}" cx="${x}" cy="${y}" r=".33"/>` + (j < st.tray.length ? head(st.tray[j], x, y, ev && ev.box < 0 && j === st.tray.length - 1 ? fly(from, [x, y]) : '') : '') }
  let board = '';
  st.plates.forEach((_, p) => { if (!st.left[p]) return; board += plateSVG(p) + st.screws.map((s, i) => s.p === p && !s.out ? screwSVG(s, i) : '').join('') });
  main.innerHTML = `<g class="boxes">${boxes}</g><rect class="trayBg" x="${trayAt(0)[0] - .45}" y="1.15" width="${(st.trayCap - 1) * TRAY + .9}" height=".9" rx=".45"/>${tray}${board}`;
}
function ghost(html, cls, ms) { if (S.reduce) return; const g = document.createElementNS(NS, 'g'); g.setAttribute('class', cls); g.innerHTML = html; fx.appendChild(g); setTimeout(() => g.remove(), ms) }
function hud() {
  const n = st.screws.length, out = st.screws.filter(s => s.out).length;
  S.hud({ progress: out / n, count: `${out}/${n}`, badge: extras, actionOff: !extras, low: st.tray.length >= st.trayCap - 1,
    meter: `<span aria-label="Cajas que faltan"><svg viewBox="0 0 24 24"><path d="M4 8h16v12H4zM4 8l3-4h10l3 4"/></svg>${st.queue.length - st.filled}</span>` });
}
function lose(why) {
  const t = { full: ['¡Bandeja llena!', 'No queda sitio para más tornillos. Saca primero los que tengan caja.'], lock: ['¡Todo cerrado!', 'Lo que queda tiene candado o está tapado, y ya no se puede llenar otra caja. Llena cajas antes de usar la bandeja.'] }[why];
  S.end(false, { why, title: t[0], sub: t[1] });
}
function tapScrew(i) {
  if (S.done) return;
  const s = st.screws[i]; if (!s || s.out) return;
  if (covered(st, i)) { S.sfx('soft'); S.buzz(15); return S.tip(st.plates.some((q, p) => p > s.p && q.glass && st.left[p] && inPlate(q, s.x, s.y)) ? 'Ese tornillo está bajo una tabla: el cristal deja verlo, pero no tocarlo.' : 'Ese tornillo está tapado por otra tabla.') }
  if (locked(st, i)) { const k = s.lock - st.filled; S.sfx('bump'); S.buzz(30); return S.tip(`Candado: llena ${k} ${k === 1 ? 'caja' : 'cajas'} más para abrirlo.`) }
  if (!canTake(st, i)) { S.sfx('bump'); S.buzz([20, 30, 20]); S.shake(); return S.tip('La bandeja está llena: saca un tornillo que tenga caja.') }
  const plate = plateSVG(s.p), full = st.active.map((b, k) => b && boxSVG({ cols: b.cols, s: [...b.s, s.c] }, k)), ev = take(st, i);
  S.stat('screws'); S.sfx(ev.box < 0 ? 'soft' : 'pick'); S.buzz(6); peak = Math.max(peak, st.tray.length);
  draw(ev); hud(); S.tip('');
  if (ev.fell >= 0) { S.stat('plates'); S.sfx('drop'); ghost(plate, 'fall', 900) }
  if (ev.filled.length) { S.stat('boxes', ev.filled.length); S.sfx('clear'); if (full[ev.box]) ghost(full[ev.box], 'leave', 700) }
  if (won(st)) { const stars = Math.max(1, 3 - usedExtra - (peak > st.peak + 1 ? 1 : 0)); return S.end(true, { stars, sub: `${st.screws.length} tornillos, ${st.plates.length} tablas.` }) }
  if (stuck(st)) {
    const anyFree = st.screws.some((_, j) => isFree(st, j));
    if (anyFree && extras) return S.tip('¡La bandeja está llena! Usa un hueco extra.');
    lose(anyFree ? 'full' : 'lock');
  }
}
function extra() {
  if (!extras || S.done) return;
  extras--; usedExtra++; st.trayCap++; S.sfx('pop'); S.tip('Un hueco más en la bandeja.'); draw(); hud();
}

return {
  key: 'tornillos', title: 'El Taller de Tuerqui', logo: 'El Taller<br>de Tuerqui', tagline: 'Desmonta tabla a tabla, color a color',
  worldLen: WORLD_LEN, dailyLevel: 140, firstTip: 'Toca un tornillo que no esté tapado: va a la caja de su color o, si no hay, a la bandeja.',
  modeInfo: { facil: '3 huecos extra', medio: '2 huecos extra', dificil: '1 hueco extra' },
  actionLabel: 'Hueco extra', actionIcon: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>',
  stats: [{ key: 'screws', label: 'tornillos sacados' }, { key: 'plates', label: 'tablas caídas' }, { key: 'boxes', label: 'cajas llenas' }],
  medals: [
    { id: 's1k', name: 'Mil vueltas', desc: 'Saca 1.000 tornillos', ok: s => s.screws >= 1000 },
    { id: 's10k', name: 'Destornillador de oro', desc: 'Saca 10.000 tornillos', ok: s => s.screws >= 10000 },
    { id: 'p300', name: 'Leñadora', desc: 'Haz caer 300 tablas', ok: s => s.plates >= 300 },
    { id: 'b1k', name: 'Almacén lleno', desc: 'Llena 1.000 cajas', ok: s => s.boxes >= 1000 },
  ],
  skins: [
    { id: 'taller', name: 'Taller', colors: ['#FF6B6B', '#FFA94D', '#FCC419', '#51CF66', '#22B8CF', '#4C8DFF', '#845EF7', '#F06595'], need: null },
    { id: 'pastel', name: 'Pastel', colors: ['#F28C8C', '#F7B27A', '#E9C46A', '#8FD19E', '#7CCAD6', '#8FB3F0', '#B39DDB', '#EE9AC6'], need: { stars: 30 } },
    { id: 'neon', name: 'Neón', colors: ['#FF2E63', '#FF7A00', '#F5D000', '#00D68F', '#00C2E0', '#3D7BFF', '#B026FF', '#FF4FD8'], need: { stars: 100 } },
    { id: 'laton', name: 'Latón', colors: ['#C0583B', '#D98E32', '#C9A227', '#6B8E3D', '#3F8A8A', '#4F6D9A', '#7D5BA6', '#A64B6E'], need: { medal: 'd7' } },
    { id: 'caramelo', name: 'Caramelo', colors: ['#FF5C8A', '#FFB347', '#FFE14D', '#7BE495', '#5CE1E6', '#7C9CFF', '#C77DFF', '#FF85C0'], need: { medal: 'w5' } },
    { id: 'joyas', name: 'Joyas', colors: ['#E03131', '#E8590C', '#F08C00', '#2B8A3E', '#0B7285', '#1971C2', '#6741D9', '#C2255C'], need: { medal: 'w10' } },
  ],
  introSprite: c => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="${c}" stroke="#5C4A3A" stroke-width="2.5"/><path d="M13 13 L27 27 M13 27 L27 13" stroke="#5C4A3A" stroke-width="3.5" stroke-linecap="round"/><circle cx="15" cy="14" r="3" fill="#fff" opacity=".5"/></svg>`,
  build(ctx) {
    st = makeLevel(ctx.level, ctx.mode, ctx.seed); extras = st.spec.extras; usedExtra = 0; peak = 0;
    ctx.el.innerHTML = '<svg viewBox="-.6 -.05 6.2 9" role="img" aria-label="Tablas sujetas con tornillos de colores"></svg>'; svgEl = ctx.el.firstChild;
    main = document.createElementNS(NS, 'g'); fx = document.createElementNS(NS, 'g'); svgEl.append(main, fx);
    svgEl.addEventListener('pointerup', e => { const g = e.target.closest('.screw'); if (g) tapScrew(+g.dataset.i) });
    colors = S.skin().colors; draw(); hud();
    const tip = st.slots === 1 && st.spec.world > MECH_AT.single ? 'Solo hay una caja abierta en este nivel.' : '';
    return { seconds: st.seconds, tip };
  },
  action: extra, dbg: () => st,
  skin(k) { colors = k.colors; if (st && main) draw() },
  leave() {},
};
})();
