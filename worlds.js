// Historia de El Taller de Tuerqui: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (existe en engine.js: MECH_AT), tip = cómo se juega esa regla.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const HEX = r => range(6, i => `${i ? 'L' : 'M'}${(r * Math.cos(i * Math.PI / 3)).toFixed(1)} ${(r * Math.sin(i * Math.PI / 3)).toFixed(1)}`) + 'Z';
const NUT = c => `<path d="${HEX(10)}" fill="${c}" stroke="#5C4A3A" stroke-width="1.5"/><circle r="4" fill="var(--t3)" stroke="#5C4A3A" stroke-width="1.5"/>`;
const SCREW = c => `<circle r="9" fill="${c}" stroke="#5C4A3A" stroke-width="1.5"/><path d="M-5 -5 L5 5 M-5 5 L5 -5" stroke="#5C4A3A" stroke-width="2" stroke-linecap="round"/>`;
const PLANK = c => `<rect x="-16" y="-6" width="32" height="12" rx="3" fill="${c}" stroke="#7A4E2D" stroke-width="1.2"/><circle cx="-11" r="2" fill="#5C4A3A"/><circle cx="11" r="2" fill="#5C4A3A"/>`;
const GEAR = c => `<circle r="9" fill="${c}"/>${range(8, i => `<rect x="-2.5" y="-13" width="5" height="6" rx="1" fill="${c}" transform="rotate(${i * 45})"/>`)}<circle r="3.5" fill="var(--t3)"/>`;
const BOXD = c => `<rect x="-12" y="-8" width="24" height="18" rx="3" fill="${c}"/><rect x="-12" y="-8" width="24" height="5" rx="2" fill="#fff" opacity=".35"/>`;
const floor = (a, b) => `<path d="M0 128 H400 V160 H0Z" fill="${a}"/><path d="M0 128 H400" stroke="${b}" stroke-width="3"/>`;
const hills = (a, b) => `<path d="M0 118 Q100 84 200 110 T400 100 V160 H0Z" fill="${a}"/><path d="M0 138 Q120 112 260 134 T400 128 V160 H0Z" fill="${b}"/>`;
const shelf = y => `<rect x="20" y="${y}" width="360" height="6" rx="2" fill="#A0703C"/>`;

const WORLD_DATA = [
  { name: 'El Taller del Abuelo', c: '#C9772E', theme: ['#E8A65A', '#4C8DFF', '#FFF3E0'], news: 'lo básico',
    intro: 'El abuelo Matías cierra su viejo taller y quiere convertir los muebles en un tiovivo para la feria del pueblo. Tuerqui, su tuerca más charlatana, te pide ayuda. Toca un tornillo que se vea entero para sacarlo: irá a la caja de su color. Si no hay caja, espera en la bandeja. Si la bandeja se llena y no puedes sacar nada más, pierdes.',
    mid: 'El abuelo silba mientras ordena: «Las tablas de arriba primero, que si no, no hay quien llegue a las de abajo».',
    outro: 'El taller queda despejado. Ahora toca el cobertizo del jardín, donde el abuelo guardaba cosas bajo llave.',
    scene: () => floor('color-mix(in srgb, var(--t1) 60%, #6B4430)', '#7A4E2D') + shelf(40) + shelf(84) + range(5, i => `<g transform="translate(${50 + i * 75} ${28}) scale(.9)">${BOXD(['#FF6B6B', '#4C8DFF', '#FCC419', '#51CF66', '#845EF7'][i])}</g>`) + range(4, i => `<g transform="translate(${70 + i * 85} 74)">${PLANK('var(--t1)')}</g>`),
    decos: [SCREW('#FF6B6B'), NUT('#C0C6CF'), PLANK('var(--t1)'), GEAR('#ADB5BD')],
    landmark: ['El banco de trabajo', `<rect x="-22" y="-4" width="44" height="8" rx="2" fill="#A0703C"/><path d="M-18 4 V18 M18 4 V18" stroke="#7A4E2D" stroke-width="4"/><g transform="translate(-6 -10) scale(.6)">${SCREW('#4C8DFF')}</g><g transform="translate(10 -10) scale(.6)">${NUT('#C0C6CF')}</g>`] },
  { name: 'El Cobertizo', c: '#2F9E44', theme: ['#69DB7C', '#FFD43B', '#6B4430'], news: 'tornillos con candado',
    intro: 'En el cobertizo hay tornillos con candado. El número del candado dice cuántas cajas tienes que llenar antes de poder sacarlo.',
    mid: 'Tuerqui encuentra una llave oxidada: «¡Las cajas llenas abren los candados! El abuelo era muy ordenado».',
    outro: 'Detrás de las herramientas aparece una puerta de cristal que da al invernadero.',
    tip: 'Los candados se abren al llenar tantas cajas como marca su número.',
    scene: () => hills('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #1b4d1b)') + `<rect x="130" y="40" width="140" height="90" fill="#A0703C"/><path d="M120 44 L200 8 L280 44Z" fill="#7A4E2D"/><rect x="180" y="80" width="40" height="50" fill="#6B4430"/><rect x="196" y="98" width="8" height="10" rx="2" fill="var(--t2)"/>`,
    decos: [`<rect x="-8" y="-2" width="16" height="13" rx="3" fill="var(--t2)"/><path d="M-5 -2 V-6 a5 5 0 0 1 10 0 V-2" fill="none" stroke="var(--t2)" stroke-width="3"/>`, SCREW('#51CF66'), `<path d="M-14 6 L10 -10 L14 -6 L-10 10Z" fill="#ADB5BD"/><circle cx="12" cy="-8" r="5" fill="none" stroke="#ADB5BD" stroke-width="3"/>`, NUT('#C0C6CF')],
    landmark: ['La caja de herramientas', `<rect x="-20" y="-6" width="40" height="22" rx="3" fill="#E03131"/><path d="M-8 -6 V-12 H8 V-6" fill="none" stroke="#495057" stroke-width="3"/><rect x="-4" y="2" width="8" height="6" fill="var(--t2)"/>`] },
  { name: 'El Invernadero', c: '#15AABF', theme: ['#99E9F2', '#15AABF', '#FFFFFF'], news: 'tablas de cristal',
    intro: 'Aquí hay tablas de cristal. Dejan ver los tornillos de debajo, pero no se pueden tocar hasta que saques los tornillos del cristal y se caiga.',
    mid: 'Entre macetas, Tuerqui se mira en un cristal: «¡Qué guapa estoy! Pero ese tornillo de ahí debajo sigue tapado».',
    outro: 'Los cristales quedan apilados con cuidado. Una escalera sube al desván, donde todo está a oscuras.',
    tip: 'Las tablas de cristal dejan ver lo de abajo, pero lo tapan igual.',
    scene: () => floor('color-mix(in srgb, var(--t1) 50%, #2B8A3E)', '#2B8A3E') + `<path d="M60 128 V50 L200 14 L340 50 V128" fill="#fff" opacity=".45" stroke="#fff" stroke-width="3"/>` + range(4, i => `<path d="M${95 + i * 70} 128 V${40 - (i % 2) * 6}" stroke="#fff" stroke-width="2"/>`) + range(6, i => `<g transform="translate(${80 + i * 48} 114)"><path d="M-8 0 h16 l-3 14 h-10z" fill="#C0583B"/><circle cy="-6" r="8" fill="#51CF66"/></g>`),
    decos: [`<rect x="-10" y="-14" width="20" height="28" rx="2" fill="#fff" opacity=".6" stroke="#fff"/><path d="M-6 -8 L2 -12" stroke="#fff" stroke-width="2"/>`, SCREW('#22B8CF'), `<path d="M-8 4 h16 l-3 10 h-10z" fill="#C0583B"/><circle cy="-2" r="7" fill="#51CF66"/>`, NUT('#C0C6CF')],
    landmark: ['La gran maceta', `<path d="M-16 0 h32 l-5 18 h-22z" fill="#C0583B"/><circle cy="-10" r="12" fill="#2F9E44"/><circle cx="-4" cy="-14" r="3" fill="#FF8FAB"/>`] },
  { name: 'El Desván', c: '#7950F2', theme: ['#B197FC', '#FFD43B', '#3B2A55'], news: 'tornillos ocultos',
    intro: 'En el desván hay poca luz: algunos tornillos solo enseñan un interrogante. Muestran su color al llenar una caja, si no están tapados. También puedes sacarlos a ciegas.',
    mid: 'Tuerqui estornuda por el polvo: «¡Achís! Si no sabes de qué color es, saca primero los que sí conoces».',
    outro: 'En un baúl del desván aparece un cartel antiguo: «Gran Feria del Pueblo». ¡Hay que ir allí!',
    tip: 'Los «?» muestran su color al llenar una caja. También puedes sacarlos a ciegas.',
    scene: () => `<path d="M0 128 L200 20 L400 128Z" fill="color-mix(in srgb, var(--t1) 40%, #3B2A55)"/>` + floor('#6B4430', '#4A2E1E') + `<circle cx="200" cy="70" r="16" fill="var(--t2)" opacity=".8"/><path d="M200 54 V86 M184 70 H216" stroke="#3B2A55" stroke-width="3"/><rect x="60" y="100" width="60" height="28" rx="4" fill="#8B5A2B"/><rect x="280" y="96" width="50" height="32" rx="4" fill="#A0703C"/>`,
    decos: [`<text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="var(--t2)">?</text>`, SCREW('#845EF7'), `<rect x="-14" y="-8" width="28" height="18" rx="3" fill="#8B5A2B"/><path d="M-14 -2 H14" stroke="#6B4430" stroke-width="2"/>`, NUT('#C0C6CF')],
    landmark: ['El baúl', `<rect x="-20" y="-6" width="40" height="24" rx="3" fill="#8B5A2B"/><path d="M-20 -6 a20 10 0 0 1 40 0" fill="#A0703C"/><rect x="-3" y="0" width="6" height="7" fill="var(--t2)"/>`] },
  { name: 'La Feria', c: '#F06595', theme: ['#FF8FAB', '#FCC419', '#FFFFFF'], news: 'cajas de dos colores',
    intro: 'En la feria hay cajas partidas en dos colores: aceptan tornillos de cualquiera de los dos. Un tornillo va siempre a la primera caja abierta, por la izquierda, donde quepa.',
    mid: 'El feriante saluda: «¡Con esas tablas haremos los caballitos del tiovivo!». Tuerqui da vueltas de alegría.',
    outro: 'Los caballitos están listos, pero el mástil del tiovivo se quedó en el barco del puerto.',
    tip: 'Las cajas de dos colores aceptan tornillos de cualquiera de los dos.',
    scene: () => hills('color-mix(in srgb, var(--t1) 40%, #51CF66)', 'color-mix(in srgb, var(--t1) 30%, #2B8A3E)') + range(3, i => `<g transform="translate(${80 + i * 120} 60)"><path d="M-30 20 L0 -26 L30 20Z" fill="${['var(--t1)', 'var(--t2)', '#4C8DFF'][i]}"/><path d="M-30 20 L0 -26 L30 20" fill="none" stroke="#fff" stroke-width="3"/><rect x="-26" y="20" width="52" height="40" fill="#fff"/></g>`) + range(10, i => `<circle cx="${20 + i * 40}" cy="${18 + (i % 2) * 8}" r="4" fill="${['#FF6B6B', '#FCC419', '#4C8DFF'][i % 3]}"/>`),
    decos: [`<path d="M-12 -8 H0 V10 H-12Z" fill="var(--t1)"/><path d="M0 -8 H12 V10 H0Z" fill="var(--t2)"/>`, `<circle r="9" fill="#FF6B6B"/><path d="M0 9 v10" stroke="#333"/>`, SCREW('#F06595'), NUT('#C0C6CF')],
    landmark: ['La noria', `<circle r="18" fill="none" stroke="var(--t1)" stroke-width="3"/>${range(6, i => `<path d="M0 0 L${(18 * Math.cos(i * 1.05)).toFixed(1)} ${(18 * Math.sin(i * 1.05)).toFixed(1)}" stroke="var(--t1)" stroke-width="2"/>`)}<path d="M-10 22 L0 0 L10 22" fill="none" stroke="#7A4E2D" stroke-width="3"/>`] },
  { name: 'El Barco del Puerto', c: '#1971C2', theme: ['#4C8DFF', '#FFFFFF', '#E8A65A'], news: 'bandeja más pequeña',
    intro: 'En el barco no sobra sitio: la bandeja de espera tiene un hueco menos. Piensa qué tornillo sacas antes de tocarlo.',
    mid: 'Un marinero con gorra te guiña un ojo: «En un barco, cada hueco cuenta. Como en tu bandeja».',
    outro: 'El mástil viaja en un tren de mercancías. ¡Corre a la estación antes de que salga!',
    tip: 'La bandeja tiene un hueco menos: úsala con cabeza.',
    scene: () => `<path d="M0 120 Q50 112 100 120 T200 120 T300 120 T400 120 V160 H0Z" fill="var(--t1)"/><path d="M110 112 H300 L280 136 H130Z" fill="var(--t3)"/><path d="M200 112 V30" stroke="#7A4E2D" stroke-width="4"/><path d="M204 36 L260 100 H204Z" fill="#fff"/><path d="M196 44 L150 100 H196Z" fill="#fff" opacity=".85"/>`,
    decos: [`<path d="M0 -12 V10 M-10 4 a10 10 0 0 0 20 0 M-6 -6 H6" fill="none" stroke="var(--t1)" stroke-width="3" stroke-linecap="round"/><circle cy="-14" r="3" fill="none" stroke="var(--t1)" stroke-width="2.5"/>`, SCREW('#4C8DFF'), `<circle r="10" fill="none" stroke="#E03131" stroke-width="5"/><circle r="10" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="7.85 7.85"/>`, NUT('#C0C6CF')],
    landmark: ['El faro del muelle', `<path d="M-8 18 L-5 -14 H5 L8 18Z" fill="#fff"/><path d="M-7 2 H7 M-6 -8 H6" stroke="#E03131" stroke-width="4"/><rect x="-6" y="-20" width="12" height="7" fill="#FCC419"/>`] },
  { name: 'La Estación', c: '#E8590C', theme: ['#FFA94D', '#495057', '#FFF3BF'], news: 'reloj',
    intro: 'El tren sale enseguida: cada nivel tiene una cuenta atrás. Saca todos los tornillos antes de que llegue a cero.',
    mid: 'El jefe de estación mira su reloj de bolsillo: «El tren no espera a nadie». Tuerqui se pone nerviosa.',
    outro: 'Con el mástil a bordo, el tren te deja junto a un faro muy alto en lo alto de un acantilado.',
    tip: 'Hay cuenta atrás: termina antes de que llegue a cero.',
    scene: () => floor('color-mix(in srgb, var(--t2) 60%, #868E96)', '#343A40') + `<path d="M0 132 H400 M0 144 H400" stroke="#868E96" stroke-width="3"/><rect x="60" y="70" width="200" height="50" rx="8" fill="var(--t1)"/><rect x="250" y="56" width="70" height="64" rx="8" fill="var(--t1)"/>` + range(4, i => `<circle cx="${90 + i * 60}" cy="124" r="10" fill="#343A40"/>`) + range(3, i => `<rect x="${80 + i * 60}" y="80" width="34" height="20" rx="3" fill="var(--t3)"/>`) + `<circle cx="350" cy="40" r="18" fill="#fff" stroke="var(--t2)" stroke-width="3"/><path d="M350 40 V28 M350 40 L358 46" stroke="var(--t2)" stroke-width="3" stroke-linecap="round"/>`,
    decos: [`<circle r="10" fill="#fff" stroke="var(--t2)" stroke-width="2.5"/><path d="M0 0 V-6 M0 0 L5 3" stroke="var(--t2)" stroke-width="2" stroke-linecap="round"/>`, SCREW('#FF922B'), `<rect x="-14" y="-6" width="28" height="14" rx="3" fill="var(--t1)"/><circle cx="-8" cy="9" r="4" fill="#343A40"/><circle cx="8" cy="9" r="4" fill="#343A40"/>`, NUT('#C0C6CF')],
    landmark: ['El reloj de la estación', `<path d="M0 18 V6" stroke="var(--t2)" stroke-width="3"/><circle cy="-6" r="13" fill="#fff" stroke="var(--t2)" stroke-width="3"/><path d="M0 -6 V-14 M0 -6 L6 -2" stroke="var(--t2)" stroke-width="2.5" stroke-linecap="round"/>`] },
  { name: 'El Faro', c: '#E03131', theme: ['#FF8787', '#74C0FC', '#FFFFFF'], news: 'una sola caja abierta',
    intro: 'En el faro solo cabe una caja abierta cada vez. Hasta que no la llenes, no llega la siguiente. La cuenta atrás sigue.',
    mid: 'El farero sube la escalera de caracol contigo: «Aquí arriba se va de uno en uno, como los barcos en la niebla».',
    outro: 'Desde lo alto del faro ves la fábrica de juguetes, donde se montará el tiovivo.',
    tip: 'Solo hay una caja abierta: llénala para que llegue otra.',
    scene: () => `<path d="M0 120 Q100 100 200 116 T400 110 V160 H0Z" fill="var(--t2)"/><path d="M180 120 L190 30 H230 L240 120Z" fill="#fff"/><path d="M183 90 H237 M187 60 H233" stroke="var(--t1)" stroke-width="10"/><rect x="186" y="14" width="48" height="18" fill="#FCC419"/><path d="M234 22 L400 0 V44Z" fill="#FFF3BF" opacity=".5"/>`,
    decos: [`<path d="M-6 14 L-4 -10 H4 L6 14Z" fill="#fff"/><path d="M-5 2 H5" stroke="var(--t1)" stroke-width="4"/><rect x="-5" y="-16" width="10" height="6" fill="#FCC419"/>`, SCREW('#E03131'), `<path d="M-14 0 q7 -8 14 0 t14 0" fill="none" stroke="var(--t2)" stroke-width="3"/>`, NUT('#C0C6CF')],
    landmark: ['La linterna', `<rect x="-10" y="-8" width="20" height="20" rx="3" fill="#FCC419"/><path d="M-12 -8 L0 -18 L12 -8Z" fill="var(--t1)"/><circle cy="2" r="5" fill="#fff"/>`] },
  { name: 'La Fábrica de Juguetes', c: '#5F3DC4', theme: ['#9775FA', '#FFD43B', '#FFFFFF'], news: 'todo junto',
    intro: 'En la fábrica se juntan todas las reglas: candados, cristal, interrogantes, cajas dobles, bandeja corta, reloj y, a veces, una sola caja. Y los tableros son más grandes.',
    mid: 'La directora de la fábrica aplaude: «¡Con este ritmo, el tiovivo girará en la feria de mañana!».',
    outro: 'Todas las piezas están listas. Solo falta montar el tiovivo en la plaza para la gran inauguración.',
    scene: () => floor('color-mix(in srgb, var(--t1) 40%, #495057)', '#343A40') + `<rect x="40" y="50" width="320" height="78" fill="color-mix(in srgb, var(--t1) 50%, #fff)"/><path d="M40 50 L100 24 V50 L160 24 V50 L220 24 V50 L280 24 V50 L340 24 V50Z" fill="var(--t1)"/><rect x="300" y="6" width="20" height="44" fill="#868E96"/>` + range(4, i => `<g transform="translate(${80 + i * 80} 96)">${GEAR(i % 2 ? 'var(--t2)' : '#ADB5BD')}</g>`),
    decos: [GEAR('var(--t2)'), SCREW('#7950F2'), BOXD('var(--t1)'), NUT('#C0C6CF')],
    landmark: ['La cinta', `<rect x="-22" y="4" width="44" height="8" rx="4" fill="#495057"/><circle cx="-16" cy="8" r="3" fill="#ADB5BD"/><circle cx="16" cy="8" r="3" fill="#ADB5BD"/><g transform="translate(0 -6)">${BOXD('var(--t2)')}</g>`] },
  { name: 'La Gran Inauguración', c: '#D6336C', theme: ['#FF6B6B', '#FCC419', '#4C8DFF'], news: 'el gran final',
    intro: 'La plaza está llena de gente. Los últimos tableros son los más difíciles, pero Tuerqui confía en ti. ¡A por ellos!',
    mid: 'El abuelo Matías se emociona: «Nunca pensé que mis muebles viejos harían tan feliz a tanta gente».',
    outro: 'Tuerqui aprieta el último tornillo y el tiovivo empieza a girar entre música y confeti. El abuelo te da las gracias con un abrazo. ¡Fin de la historia!',
    scene: () => hills('var(--t1)', 'var(--t3)') + `<path d="M120 60 L200 20 L280 60Z" fill="var(--t2)"/><rect x="120" y="60" width="160" height="8" fill="#fff"/><path d="M200 60 V128" stroke="#A0703C" stroke-width="5"/>` + range(4, i => `<g transform="translate(${140 + i * 40} ${92 + (i % 2) * 10})"><path d="M0 -30 V-8" stroke="#ADB5BD" stroke-width="2"/><ellipse rx="12" ry="7" fill="${['#FF6B6B', '#FCC419', '#4C8DFF', '#51CF66'][i]}"/></g>`) + range(12, i => `<rect x="${(i * 37) % 400}" y="${(i * 23) % 50 + 6}" width="6" height="10" rx="2" fill="${['#FF6B6B', '#FCC419', '#4C8DFF', '#51CF66'][i % 4]}" transform="rotate(${i * 30} ${(i * 37) % 400} ${(i * 23) % 50 + 6})"/>`),
    decos: [`<circle r="9" fill="var(--t1)"/><path d="M0 9 v10" stroke="#333"/>`, `<circle r="9" fill="var(--t3)"/><path d="M0 9 v10" stroke="#333"/>`, SCREW('var(--t2)'), NUT('#C0C6CF')],
    landmark: ['El tiovivo', `<path d="M-20 -6 L0 -20 L20 -6Z" fill="var(--t1)"/><rect x="-20" y="-6" width="40" height="4" fill="#fff"/><path d="M0 -2 V18" stroke="#A0703C" stroke-width="3"/><ellipse cx="-10" cy="8" rx="6" ry="4" fill="var(--t2)"/><ellipse cx="10" cy="10" rx="6" ry="4" fill="var(--t3)"/>`] },
  { name: 'Tornillos sin Fin', c: '#C9772E', theme: ['#E8A65A', '#364FC7', '#FFF3E0'],
    intro: 'El tiovivo gira y gira, y siempre hay algo nuevo que desmontar. Niveles sin fin con todas las reglas mezcladas.',
    scene: () => range(24, i => `<g transform="translate(${(i * 97) % 400} ${(i * 53) % 110 + 8}) scale(.5)">${i % 2 ? SCREW(['#FF6B6B', '#FCC419', '#4C8DFF', '#51CF66'][i % 4]) : NUT('#C0C6CF')}</g>`) + `<path d="M0 130 Q200 100 400 130 V160 H0Z" fill="var(--t1)"/>`,
    decos: [SCREW('#FF6B6B'), SCREW('#4C8DFF'), NUT('#C0C6CF'), GEAR('var(--t1)')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Tuerqui: una tuerca hexagonal con cara (misma estructura que usan las animaciones del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g><path d="${HEX(21)}" fill="#C9D1DA" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` +
  `<path d="${HEX(21)}" fill="none" stroke="#7B8794" stroke-width="1.2" transform="scale(.82)"/><circle cy="-9" r="5" fill="#8A96A3"/>` +
  `<circle cx="-7" cy="3" r="2.8" fill="#1B1F3B"/><circle cx="7" cy="3" r="2.8" fill="#1B1F3B"/><path d="M-4 10 q4 4 8 0" stroke="#1B1F3B" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
  `<circle cx="-12" cy="9" r="2.6" fill="#FF8FAB" opacity=".7"/><circle cx="12" cy="9" r="2.6" fill="#FF8FAB" opacity=".7"/></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
