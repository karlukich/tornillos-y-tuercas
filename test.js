// node test.js: todos los niveles muestreados se pueden ganar con las reglas reales (take) y cada regla de mundo existe.
const E = require('./engine.js');
let fails = 0, worst = 0, worstAt = ''; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
for (const mode of ['facil', 'medio', 'dificil'])
  for (const l of [...Array.from({ length: 45 }, (_, i) => 1 + i * 7), 30, 60, 150, 270, 300, 301, 450]) {
    const t = Date.now(), st = E.makeLevel(l, mode, l * 7919), ms = Date.now() - t;
    if (ms > worst) { worst = ms; worstAt = `${mode} nivel ${l}` }
    chk(E.replay(st, st.solution), `ganable ${mode} ${l}`);                        // la solución, jugada con take()
    chk(st.screws.length === st.queue.length * E.BOX, `tornillos = cajas × 3 ${mode} ${l}`);
    chk(new Set(st.screws.map(s => s.x + ',' + s.y)).size === st.screws.length, `puntos únicos ${mode} ${l}`);
    if (st.seconds) chk(st.seconds > st.solution.length * 2, `reloj con margen ${mode} ${l}`);
  }
// cada mundo trae su regla desde el nivel 1 del mundo (los 3 primeros niveles muestran su consejo)
for (const mode of ['facil', 'dificil']) for (let k = 0; k < 3; k++) {
  const L = w => E.makeLevel(w * 30 + 1 + k, mode, (w * 30 + 1 + k) * 7919);
  chk(L(1).screws.some(s => s.lock), 'mundo 2: candados ' + mode + k);
  chk(L(2).plates.some(q => q.glass), 'mundo 3: cristal ' + mode + k);
  chk(L(3).screws.some(s => s.hid), 'mundo 4: ocultos ' + mode + k);
  chk(L(4).queue.some(b => b.cols.length === 2), 'mundo 5: cajas dobles ' + mode + k);
  chk(L(5).trayCap === E.levelSpec(1, mode).tray - 1, 'mundo 6: bandeja menor ' + mode + k);
  chk(L(6).seconds > 0 && !L(5).seconds, 'mundo 7: reloj ' + mode + k);
  chk(L(7).slots === 1 && L(6).slots === 2, 'mundo 8: una caja ' + mode + k);
  chk(!L(0).screws.some(s => s.lock || s.hid) && !L(0).plates.some(q => q.glass), 'mundo 1 sin reglas ' + mode + k);
}
chk(E.levelSpec(30).boxes > E.levelSpec(29).boxes, 'jefe más grande');
chk(E.levelSpec(100, 'dificil').boxes >= E.levelSpec(100, 'facil').boxes && E.levelSpec(100, 'dificil').extras < E.levelSpec(100, 'facil').extras, 'modos distintos');
// reglas sueltas sobre un tablero hecho a mano: dos tablas, la de arriba (cristal) tapa un tornillo de la de abajo
const mk = () => ({ plates: [{ x0: 0, y0: 0, x1: 2, y1: 0 }, { x0: 2, y0: 0, x1: 2, y1: 1, glass: true }],
  screws: [{ x: 0, y: 0, c: 0, p: 0, lock: 0 }, { x: 2, y: 0, c: 1, p: 0, lock: 1, hid: true }, { x: 2, y: 1, c: 1, p: 1, lock: 0 }].map(s => ({ hid: false, out: false, ...s })),
  left: [2, 1], queue: [{ cols: [0, 1] }, { cols: [1] }], next: 1, active: [{ cols: [0, 1], s: [1, 1] }], tray: [], trayCap: 1, filled: 0, slots: 1 });
{ const s = mk();
  chk(E.covered(s, 1) && !E.isFree(s, 1), 'el cristal tapa'); chk(E.locked(s, 1), 'candado cerrado');
  const ev = E.take(s, 2); chk(ev && ev.fell === 1 && ev.box === 0, 'cae la tabla de arriba y entra en la caja doble');
  chk(ev.filled.length === 1 && s.filled === 1 && !E.locked(s, 1), 'caja llena abre el candado');
  chk(!s.screws[1].hid, 'caja llena destapa los «?» a la vista'); chk(s.active[0].cols[0] === 1 && s.next === 2, 'llega la caja siguiente');
  chk(E.take(s, 0).box === -1 && s.tray.length === 1, 'sin caja va a la bandeja');
  chk(E.stuck(s) === false && E.take(s, 1).box === 0, 'el último va a su caja'); chk(E.won(s), 'gana al vaciar'); }
{ const s = mk(); s.trayCap = 0; s.screws[0].c = 2; s.screws[2].c = 2; chk(E.stuck(s), 'bandeja llena = sin jugada'); }
{ const s = mk(); s.tray = [1, 0, 1, 1]; s.trayCap = 5; const ev = E.take(s, 2);
  chk(s.filled === 2 && ev.absorbed === 3 && s.tray.join() === '0' && s.active[0] === null, 'la caja nueva recoge de la bandeja y se llena en cadena') }
// tamaño de toque en 375×667 (shell.css): alto = 667 − 18 relleno − 36 cabecera − 24 estado − 55 consejo de 2 líneas − 54 barra
// − 4×8 huecos − 18 margen − 10 relleno del tablero ≈ 420 px; ancho = 375 − 20 − 10 = 345. viewBox 6,2×9; un toque = 1 unidad.
chk(Math.min(345 / 6.2, (667 - 18 - 36 - 24 - 55 - 54 - 32 - 18 - 10) / 9) >= 44, 'toques ≥ 44 px en 375×667');
for (let w = 0; w < 10; w++) { const p = E.levelSpec(w * 30 + 1); console.log(`mundo ${w + 1}: ${p.boxes} cajas, ${p.colors} colores, bandeja ${p.tray}, cajas abiertas ${p.slots}`, p.locks ? 'candados' : '', p.glass ? 'cristal' : '', p.hidden ? 'ocultos' : '', p.duo ? 'dobles' : '', p.timer ? 'reloj' : '') }
console.log(`fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
