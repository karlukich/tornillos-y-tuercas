// node uitest.js: el juego completo (armazón + juego) en un simulador de página: ganar, hueco extra, tapados, candados, perder, reloj.
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('tornillos'));
const tap = i => H.$('board').firstChild.dispatch('pointerup', { target: { closest: () => ({ dataset: { i } }) } });
const E = n => H.eval(n), st = () => H.GAME.dbg();
function win(level, daily) { H.play(level, daily); for (const i of st().solution.slice()) tap(i); return H.ended() && H.endTitle() }
for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301, 350]) { const t = win(l); chk((l % 30 ? /Perfecto|Impecable|De diez|Bordado|Fantástico/.test(t) : t === '¡Mundo superado!') && JSON.parse(H.store['tornillos.p.Ana.stars'])[l] === 3, `ganar con 3 estrellas nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['tornillos.p.Ana.max']) === 351, 'max avanza');
// hueco extra
H.play(5); { const cap = st().trayCap, before = +H.$('hints').textContent; H.click('bAction');
  chk(+H.$('hints').textContent === before - 1 && st().trayCap === cap + 1, 'hueco extra gasta uno y amplía la bandeja') }
// tornillo tapado y tornillo con candado: tocarlos no hace nada
H.play(40); { const s = st(), cov = s.screws.findIndex((_, i) => E('covered')(s, i)); chk(cov >= 0, 'hay tapados'); tap(cov); chk(!s.screws[cov].out, 'tapado no sale');
  const lk = s.screws.findIndex((x, i) => x.lock && !E('covered')(s, i)); if (lk >= 0) { tap(lk); chk(!s.screws[lk].out && /Candado/.test(H.$('tip').textContent), 'candado no sale') } }
// perder: llenar la bandeja con tornillos sin caja (gastando los huecos extra cuando lo pide)
H.play(215); for (let k = 0; k < 200 && !H.ended(); k++) { const s = st(), can = i => E('canTake')(s, i), noBox = i => E('boxFor')(s, s.screws[i].c) < 0;
  if (/hueco extra/.test(H.$('tip').textContent)) { H.click('bAction'); continue }
  const i = s.screws.findIndex((_, i) => can(i) && noBox(i)), j = i >= 0 ? i : s.screws.findIndex((_, i) => can(i)); tap(j) }
chk(H.endTitle() === '¡Bandeja llena!', 'perder por bandeja llena: ' + H.endTitle());
// perder por tiempo (mundo 7)
H.play(185); H.tick(2000); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle());
// reto diario y medallas
win(10, true); chk(JSON.parse(H.store['tornillos.p.Ana.days']).length === 1, 'racha diaria');
chk(JSON.parse(H.store['tornillos.p.Ana.medals']).includes('first'), 'medallas');
chk(JSON.parse(H.store['tornillos.p.Ana.stats']).screws > 0, 'estadísticas');
chk(!Object.keys(H.store).some(k => !(k.startsWith('tornillos.') || k === 'juegos.current')), 'no toca otros juegos');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
