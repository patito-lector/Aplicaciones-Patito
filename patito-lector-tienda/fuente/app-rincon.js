
// ---- El rincón de Patito: las manzanas se cambian por adornos (tipo, precio, nombre, Premium) ----
const RIN = '@patito_rincon_v1', CABEN = { fondo: 1, mueble: 1, ventana: 1, centro: 1, estante: 1, repisa: 3, guirnalda: 1, alfombra: 1, suelo: 2, gorro: 1, cuello: 1, zapatos: 1 };
const GRUPOS = [['fondo', 'Lugares'], ['paisaje', 'Paisajes'], ['mueble', 'Muebles'], ['suelo', 'Para el suelo'], ['alfombra', 'Alfombras'], ['ventana', 'Ventanas'], ['centro', 'Al centro de la pared'], ['estante', 'Repisas listas'], ['repisa', 'Para armar tu repisa'], ['guirnalda', 'Guirnaldas']];
// la ropa va en el mismo orden en que se la pone
const ROPERO = [['gorro', 'Gorritos'], ['cuello', 'Para el cuello'], ['zapatos', 'Para sus patitas']], PRENDAS = ['zapatos', 'cuello', 'gorro'], esRopa = (i) => PRENDAS.includes(COSAS[i][0]);
// un lugar de fondo ya trae su pared y su piso: lo demás queda guardado mientras tanto
// los paisajes completos llenan la pantalla detrás de Patito
const ENTEROS = ['lago', 'playa', 'otono', 'piscina', 'montana'], grupo = (i) => ENTEROS.includes(i) || i === 'cabana' ? 'paisaje' : COSAS[i][0];
const TAPA = ['mueble', 'ventana', 'centro', 'estante', 'repisa', 'alfombra'];
const COSAS = {
  gorro_lana: ['gorro', 2, 'Gorrito de lana'], boina: ['gorro', 2, 'Boina'], mago: ['gorro', 4, 'Sombrero de mago', 1],
  c_celeste: ['cuello', 0, 'Corbatín celeste'], c_negro: ['cuello', 1, 'Corbatín negro'], c_ladeado: ['cuello', 1, 'Corbatín ladeado'], bufanda: ['cuello', 2, 'Bufanda celeste'], bufanda_rosa: ['cuello', 2, 'Bufanda rosada'], bufanda_rayas: ['cuello', 3, 'Bufanda roja', 1],
  calcetines: ['zapatos', 2, 'Calcetines de nieve'],
  altillo: ['fondo', 4, 'Altillo'], ventanal: ['fondo', 4, 'Ventanal lector'], zen: ['fondo', 4, 'Pieza en calma'],
  cafe: ['fondo', 5, 'Cafetería', 1], biblioteca: ['fondo', 5, 'Biblioteca', 1], chimenea: ['fondo', 5, 'Sala con chimenea', 1], fogon: ['fondo', 5, 'Junto al fuego', 1], nevado: ['fondo', 5, 'Noche de nieve', 1],
  lago: ['fondo', 4, 'Lago'], cabana: ['fondo', 4, 'Cabaña nevada'], playa: ['fondo', 5, 'Playa', 1], otono: ['fondo', 5, 'Bosque de otoño', 1], piscina: ['fondo', 5, 'Piscina', 1], montana: ['fondo', 6, 'Montaña', 1],
  sofa: ['mueble', 3, 'Sofá rosado'], cojin: ['mueble', 3, 'Rincón zen'], comoda: ['mueble', 4, 'Cómoda'], sofa_cojin: ['mueble', 4, 'Sofá con cojín', 1], rinconcito: ['mueble', 5, 'Rincón lector', 1],
  escudo: ['centro', 0, 'Rincón de Patito'], colgante: ['centro', 2, 'Lámpara colgante'], banderin: ['centro', 2, 'Estandarte'],
  e_libros: ['estante', 3, 'Con libros'], e_plantas: ['estante', 3, 'Con plantas'],
  v_jardin: ['ventana', 1, 'Al jardín'], v_lluvia: ['ventana', 2, 'Día de lluvia'], v_noche: ['ventana', 3, 'Noche estrellada', 1],
  a_celeste: ['alfombra', 0, 'Celeste'], a_rosa: ['alfombra', 1, 'Rosada'], a_beige: ['alfombra', 1, 'Beige'], a_estrellas: ['alfombra', 3, 'De estrellas', 1],
  g_banderines: ['guirnalda', 1, 'Banderines'], g_luces: ['guirnalda', 2, 'Lucecitas'],
  planta: ['suelo', 1, 'Planta'], farol: ['suelo', 2, 'Farolito'], pie: ['suelo', 2, 'Lámpara de pie'], torre: ['suelo', 2, 'Torre de libros'], monstera: ['suelo', 2, 'Monstera'], gato: ['suelo', 3, 'Gatito'], arbol: ['suelo', 3, 'Arbolito'], atril: ['suelo', 3, 'Atril', 1], dragon: ['suelo', 4, 'Dragón', 1],
  taza: ['repisa', 1, 'Chocolate'], vela: ['repisa', 1, 'Vela'], algodon: ['repisa', 1, 'Algodón'], florero: ['repisa', 2, 'Florero'], rosas: ['repisa', 2, 'Rosas'], reloj: ['repisa', 2, 'Reloj'], luna: ['repisa', 3, 'Luna', 1], nieve: ['repisa', 3, 'Bola de nieve', 1], bola: ['repisa', 4, 'Bola mágica', 1],
};
const conPuesto = (l, id) => { const t = COSAS[id][0], fuera = (TAPA.includes(t) ? ['fondo'] : []).concat({ estante: 'repisa', repisa: 'estante' }[t] || []), n = l.filter((i) => i !== id && !fuera.includes(COSAS[i][0])).concat(id), sobra = n.filter((i) => COSAS[i][0] === t).length - CABEN[t]; let q = sobra; return n.filter((i) => !(COSAS[i][0] === t && q-- > 0)); };
const rin = (() => {
  const r = load(RIN, null) || {}, ok = (l) => [...new Set(Array.isArray(l) ? l : [])].filter((i) => Object.hasOwn(COSAS, i)), nuevo = !Array.isArray(r.tiene);
  const tiene = ok(r.tiene); ['escudo', 'a_celeste', 'c_celeste'].forEach((i) => { if (!tiene.includes(i)) tiene.unshift(i); });
  return { tiene, puestos: nuevo ? ['a_celeste', 'escudo'] : ok(r.puestos).filter((i) => tiene.includes(i)).reduce(conPuesto, []) };
})();
const gotas = Array.from({ length: 16 }, (_, i) => `<line class="gota" style="animation-delay:${-(i * 0.37 % 1.1).toFixed(2)}s" x1="${(i * 29) % 92 + 4}" y1="-14" x2="${(i * 29) % 92 + 1}" y2="-3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`).join('');
const estrella = (x, y, r, c, k) => `<path class="titila" style="animation-delay:${-k}s" fill="${c}" d="M${x} ${y - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}z"/>`;
const VISTA = {
  v_jardin: '<rect width="96" height="100" fill="#BFE6F5"/><circle cx="74" cy="22" r="11" fill="#FFD866"/><g fill="#fff"><ellipse cx="26" cy="26" rx="14" ry="6"/><ellipse cx="34" cy="21" rx="9" ry="6"/></g><ellipse cx="22" cy="100" rx="52" ry="34" fill="#9CCB86"/><ellipse cx="82" cy="104" rx="46" ry="32" fill="#7FB86E"/><g fill="#F58FB0"><circle cx="16" cy="80" r="3"/><circle cx="34" cy="86" r="3"/><circle cx="70" cy="88" r="3"/></g><g fill="#FFE9A8"><circle cx="25" cy="90" r="2.6"/><circle cx="84" cy="83" r="2.6"/></g>',
  v_lluvia: '<rect width="96" height="100" fill="#8FB3C6"/><g fill="#C9DAE3"><ellipse cx="28" cy="16" rx="24" ry="10"/><ellipse cx="66" cy="12" rx="28" ry="11"/></g><ellipse cx="24" cy="104" rx="54" ry="30" fill="#6E9C7C"/><ellipse cx="84" cy="106" rx="46" ry="28" fill="#5B8A6D"/>' + gotas,
  v_noche: '<rect width="96" height="100" fill="#2C3566"/><circle cx="70" cy="24" r="12" fill="#FFF1C2"/><circle cx="75" cy="20" r="11" fill="#2C3566"/>' + estrella(20, 20, 6, '#FFE9A8', 0) + estrella(42, 38, 4.5, '#fff', 0.7) + estrella(16, 52, 4, '#fff', 1.3) + estrella(80, 54, 5, '#FFE9A8', 1.9) + '<ellipse cx="24" cy="104" rx="54" ry="28" fill="#1E2549"/><ellipse cx="84" cy="106" rx="46" ry="26" fill="#181E3D"/>',
};
const ventana = (v) => `<svg viewBox="0 0 120 132"><rect x="6" y="4" width="108" height="114" rx="10" fill="#A9744A"/><svg x="12" y="10" width="96" height="100" viewBox="0 0 96 100">${VISTA[v]}</svg><path d="M60 10v100M12 58h96" stroke="#A9744A" stroke-width="5"/><rect x="0" y="114" width="120" height="12" rx="5" fill="#8A5A3B"/><path d="M12 10h30c0 26-10 42-30 50zM108 10H78c0 26 10 42 30 50z" fill="#FFF6E6" opacity=".93"/></svg>`;
const TELA = { a_celeste: ['#8CCBE3', '#D8F0F8', '#5FAFD0'], a_rosa: ['#F3A6BD', '#FDE3EA', '#E5608A'], a_estrellas: ['#3E4A86', '#5A68AD', '#2C3566'] };
const alfombra = (a) => { const [c, d, e] = TELA[a]; return `<svg viewBox="0 0 300 64"><ellipse cx="150" cy="34" rx="148" ry="29" fill="${e}"/><ellipse cx="150" cy="31" rx="146" ry="28" fill="${c}"/><ellipse cx="150" cy="31" rx="128" ry="23" fill="none" stroke="${d}" stroke-width="4" stroke-dasharray="${a === 'a_estrellas' ? '2 9' : '11 7'}" stroke-linecap="round"/>${a === 'a_estrellas' ? [[56, 30], [92, 44], [208, 44], [244, 30], [104, 18], [196, 18]].map(([x, y], i) => estrella(x, y, 7, '#FFE9A8', i * 0.4)).join('') : `<ellipse cx="150" cy="31" rx="92" ry="15" fill="${d}" opacity=".6"/>`}</svg>`; };
const guirnalda = (g) => {
  const y = (x) => { const u = (x % 100) / 100; return 8 + 4 * 20 * u * (1 - u); }, xs = Array.from({ length: 12 }, (_, i) => 12.5 + i * 25), C = ['#FFD23F', '#F58FB0', '#8CCBE3', '#A5D08F'];
  return '<svg viewBox="0 0 300 62"><path d="M0 8Q50 48 100 8T200 8T300 8" fill="none"/>' + [0, 100, 200].map((x) => `<path d="M${x} 8Q${x + 50} 48 ${x + 100} 8" fill="none" stroke="#A9744A" stroke-width="2.2"/>`).join('') + xs.map((x, i) => g === 'g_luces'
    ? `<g class="titila" style="animation-delay:${-(i * 0.45)}s"><circle cx="${x}" cy="${y(x) + 9}" r="11" fill="${C[i % 4]}" opacity=".3"/><circle cx="${x}" cy="${y(x) + 8}" r="5.6" fill="${C[i % 4]}"/></g><rect x="${x - 2.5}" y="${y(x) - 1}" width="5" height="5" rx="1.5" fill="#8A5A3B"/>`
    : `<path d="M${x - 10} ${y(x - 10)}L${x + 10} ${y(x + 10)}L${x} ${y(x) + 22}z" fill="${C[i % 4]}"/>`).join('') + '</svg>';
};
const PROPIOS = '/*PROPIOS*/'.split(' '), foto = (i) => `<img src="${PROPIOS.includes(i) ? 'rincon/' : '../lecturas/adornos/'}${i}.webp" alt="" draggable="false">`;
// dónde va cada prenda sobre Patito: [de pie, leyendo], cada una con izquierda, arriba y ancho en %
const CALCE = /*CALCE*/{};
const viste = (l, k) => PRENDAS.map((t) => l.find((i) => COSAS[i][0] === t)).filter(Boolean).map((i) => { const [x, y, w] = CALCE[i][k]; return `<img class="p-${COSAS[i][0]}" src="ropa/${i}${k ? '_l' : ''}.webp" alt="" draggable="false" style="left:${x}%;top:${y}%;width:${w}%">`; }).join('');
// con zapatos se usa el mismo Patito sin sus patitas, para que no asomen
const calzado = (l) => l.some((i) => COSAS[i][0] === 'zapatos'), cuerpo = (n, l) => calzado(l) ? `ropa/${n}_s.webp` : n + '.webp';
const dibujo = (i) => { const t = COSAS[i][0]; return esRopa(i) ? `<img src="ropa/mini/${i}.webp" alt="" draggable="false">` : t === 'ventana' ? ventana(i) : t === 'alfombra' && TELA[i] ? alfombra(i) : t === 'guirnalda' ? guirnalda(i) : foto(i); };
const aLaVista = (l) => l.some((i) => COSAS[i][0] === 'fondo') ? l.filter((i) => !TAPA.includes(COSAS[i][0])) : l;
const escena = (todo) => {
  const l = aLaVista(todo);
  const de = (t) => l.filter((i) => COSAS[i][0] === t), una = (t) => de(t).map((i) => `<div class="r-${t} r-${i}">${dibujo(i)}</div>`).join(''), rep = de('repisa');
  return una('fondo').replace(/^<div class="r-fondo r-(\w+)/, (m, i) => ENTEROS.includes(i) ? m.replace('r-fondo', 'r-entero') : m) + una('ventana') + una('centro') + una('estante') + una('guirnalda') + (rep.length ? `<div class="r-repisa"><div>${rep.map(foto).join('')}</div><i></i></div>` : '') + una('alfombra') + una('mueble') + de('suelo').map((i, k) => `<div class="r-suelo r-${k ? 'der' : 'izq'} r-${i}">${foto(i)}</div>`).join('');
};
const decorado = () => rin.puestos.some((i) => COSAS[i][0] !== 'alfombra' && !esRopa(i)), conGorro = () => rin.puestos.some((i) => COSAS[i][0] === 'gorro');
// dónde está el suelo en cada paisaje (de 0 a 1, ancho y alto): ahí van las patitas
const SUELO = { lago: [.5, .85], playa: [.4, .87], otono: [.5, .88], piscina: [.5, .87], montana: [.5, .83] };
const pisa = () => {
  const c = $('rincon').querySelector('.r-entero'), im = c && c.querySelector('img'); if (!im) return;
  const [x, y] = SUELO[im.src.match(/(\w+)\.webp/)[1]] || [.5, .88], ir = () => {
    const w = im.naturalWidth, h = im.naturalHeight, W = c.offsetWidth, H = c.offsetHeight; if (!w || !W) return;
    const py = $('stage').clientHeight - 18 - c.offsetTop, e = Math.max(py / (y * h), (H - py) / ((1 - y) * h), W / 2 / (x * w), W / 2 / ((1 - x) * w));
    im.style.cssText = `width:${w * e}px;left:${W / 2 - x * w * e}px;top:${py - y * h * e}px`;
  };
  im.complete && im.naturalWidth ? ir() : im.onload = ir;
};
const solo = () => {
  const a = $('app'), pie = $('panel').offsetHeight;
  a.style.setProperty('--baja', (a.querySelector('#rincon .r-entero') ? Math.max(pie * .5, pie - 74) : pie * .5) + 'px');
  a.classList.toggle('solo', S.min && decorado()); pisa();
};
new ResizeObserver(() => pisa()).observe($('stage'));
const pintaRin = () => { $('rincon').innerHTML = escena(rin.puestos); $('ropaP').innerHTML = viste(rin.puestos, 0); $('ropaL').innerHTML = viste(rin.puestos, 1);
  [['.normal', 'patito'], ['.hold', 'hold'], ['.sit', 'sit']].forEach(([s, n]) => { const im = duck.querySelector('img' + s), u = cuerpo(n, rin.puestos); if (im.getAttribute('src') !== u) im.src = u; }); sizeDuck(); solo(); };
const guardaRin = () => { save(RIN, rin); pintaRin(); };
// ---- Cariño: cada 3 manzanas que come, Patito regala algo que aún no tienes (parte por lo más valioso) ----
const CADA = 3, AMISTAD = [[45, 'Inseparables'], [21, 'Amistad del alma'], [9, 'Gran amistad'], [3, 'Se quieren mucho'], [0, 'Se están conociendo']];
const amistad = () => AMISTAD.find(([n]) => S.fed >= n)[1], pega = () => Object.keys(COSAS).filter((i) => !rin.tiene.includes(i) && (esPremium() || !COSAS[i][3]));
const DE = { estante: 'Repisa', ventana: 'Ventana', alfombra: 'Alfombra' }, nombre = (i) => { const p = DE[COSAS[i][0]], n = COSAS[i][2]; return p ? p + ' ' + n[0].toLowerCase() + n.slice(1) : n; };
const leFaltan = () => CADA - S.fed % CADA;
const mini = (i) => COSAS[i][0] === 'fondo' ? `<img src="rincon/mini/${i}.webp" alt="" draggable="false">` : dibujo(i);
let regalo = '';
// se guarda apenas come, para que no se pierda si cierran la app en medio de la animación
const comio = () => {
  const l = pega(), b = l.filter((i) => COSAS[i][1] >= 3), de = b.length ? b : l; regalo = '';
  if (S.fed % CADA || !de.length) return; regalo = de[Math.floor(Math.random() * de.length)]; rin.tiene.push(regalo); save(RIN, rin);
};
const agradece = () => {
  const sube = AMISTAD.some(([n]) => n && n === S.fed);
  if (!regalo) { const n = leFaltan(), q = pega().length; toast('¡Ñam, ñam!', sube ? 'Su amistad creció: ' + amistad().toLowerCase() + ' 💛' : q ? 'Con ' + n + (n === 1 ? ' manzana más' : ' manzanas más') + ' te hará un regalo 🎁' : 'Patito ya te regaló todo lo que tenía 💛'); return; }
  $('regF').innerHTML = mini(regalo); $('regN').textContent = nombre(regalo); $('regA').textContent = sube ? '💛 Su amistad creció: ' + amistad().toLowerCase() : 'Gracias por darle de comer 💛'; open('vReg');
};
const pintaCarino = () => {
  const n = S.fed % CADA; $('rinC').innerHTML = `<span>💛 ${amistad()}</span>` + (pega().length ? `<span role="img" aria-label="${n} de ${CADA} manzanas para el próximo regalo">${Array.from({ length: CADA }, (_, i) => `<i class="${i < n ? 'si' : ''}">🍎</i>`).join('')}🎁</span>` : '<span>Ya te regaló todo 🎁</span>');
};
let mira = '', ropero = false;
const pintaTienda = () => {
  const pr = esPremium(), m = mira && COSAS[mira], falta = m ? m[1] - S.apples : 0, ver = aLaVista(rin.puestos), luce = mira ? conPuesto(rin.puestos, mira) : rin.puestos, cerrado = m && m[3] && !pr;
  $('rinN').textContent = S.apples; $('rinVer').innerHTML = `<div class="rincon">${escena(luce)}</div><div class="r-pato"><img src="${cuerpo('patito', luce)}" alt=""><div class="ropa">${viste(luce, 0)}</div></div>`; $('rinVer').classList.toggle('cerca', ropero);
  // un paisaje se muestra entero, como en la pantalla; al vestir a Patito se ve de cerca
  const v = $('rinVer'), pa = !ropero && luce.find((i) => ENTEROS.includes(i)); v.classList.toggle('pais', !!pa);
  if (pa) { v.style.setProperty('--px', SUELO[pa][0]); v.style.setProperty('--py', SUELO[pa][1]); v.style.setProperty('--pf', `url(rincon/mini/${pa}.webp)`); }
  document.querySelectorAll('[data-pes]').forEach((x) => { const on = (x.dataset.pes === 'ropa') === ropero; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  $('rinL').innerHTML = (ropero ? ROPERO : GRUPOS).map(([g, n]) => `<h3 class="t">${n}</h3><div class="r-g">` + Object.keys(COSAS).filter((i) => grupo(i) === g).map((i) => {
    const c = COSAS[i], ya = rin.tiene.includes(i), on = ver.includes(i);
    return `<button class="r-c${on ? ' on' : ''}${mira === i ? ' mira' : ''}" data-cosa="${i}" aria-pressed="${on}"><span class="r-f">${mini(i)}</span><b>${c[2]}</b><small>${on ? '✓ Puesto' : ya ? 'Ponerlo' : c[3] && !pr ? '✨ Premium' : c[1] + ' 🍎'}</small></button>`;
  }).join('') + '</div>').join('');
  pintaCarino(); const b = $('rinOk'); b.disabled = m ? cerrado || falta > 0 : S.apples < 1; b.dataset.que = m ? 'comprar' : 'comer';
  b.textContent = m ? (cerrado ? 'Es de Patito Premium ✨' : falta > 0 ? 'Te falta' + (falta === 1 ? ' 1 🍎' : 'n ' + falta + ' 🍎') : 'Cambiar por ' + m[1] + ' 🍎') : 'Darle una 🍎 a Patito';
  $('rinT').textContent = m ? (cerrado ? 'Premium se activa en Lecturas, en Ajustes.' : falta > 0 ? 'Así se vería. Cada 25 minutos de lectura ganas una manzana.' : ropero ? '¿Se lo lleva puesto?' : 'Así se vería en tu rincón.') : ropero ? 'Toca una prenda para probársela.' : pega().length ? 'Cambia tus manzanas por adornos o dáselas a Patito: cada ' + CADA + ', te hace un regalo sorpresa.' : ver.some((i) => COSAS[i][0] === 'fondo') ? 'Este lugar ya viene completo. Tus muebles quedan guardados.' : 'Lee 25 minutos y gana una manzana. Cámbialas por adornos.';
};
$('btnApple').addEventListener('click', () => { mira = ''; pintaTienda(); open('vRin'); $('rinL').scrollTop = 0; });
document.querySelectorAll('[data-pes]').forEach((x) => x.addEventListener('click', () => { ropero = x.dataset.pes === 'ropa'; mira = ''; pintaTienda(); $('rinL').scrollTop = 0; }));
$('rinL').addEventListener('click', (e) => {
  const x = e.target.closest('[data-cosa]'); if (!x) return; const i = x.dataset.cosa;
  if (rin.tiene.includes(i)) { mira = ''; rin.puestos = aLaVista(rin.puestos).includes(i) ? rin.puestos.filter((y) => y !== i) : conPuesto(rin.puestos, i); guardaRin(); } else mira = mira === i ? '' : i;
  pintaTienda(); const f = $('rinL').querySelector(`[data-cosa="${i}"]`); if (f) f.focus({ preventScroll: true });
});
$('regPon').addEventListener('click', () => { if (regalo) { rin.puestos = conPuesto(rin.puestos, regalo); guardaRin(); hearts(5); } close('vReg'); });
$('rinOk').addEventListener('click', (e) => {
  if (e.currentTarget.dataset.que === 'comer') { close('vRin'); setTimeout(() => feed($('btnApple')), 250); return; }
  const c = COSAS[mira]; if (!c || rin.tiene.includes(mira) || S.apples < c[1] || (c[3] && !esPremium())) return;
  S.apples -= c[1]; rin.tiene.push(mira); rin.puestos = conPuesto(rin.puestos, mira); mira = '';
  persist(); guardaRin(); renderApples(true); pintaTienda(); try { navigator.vibrate && navigator.vibrate(15); } catch (err) {}
  toast('¡Qué lindo quedó!', ropero ? 'Patito ya estrena su ropita nueva 💛' : c[2] + ' ya está en el rincón de Patito 💛');
});

// ---- Sonidos para leer: lluvia y cafetería son grabaciones; los demás se crean en el teléfono ----
const SON = '@patito_sonidos_v1', RUIDOS = { lluvia: ['🌧️', 'Lluvia'], fuego: ['🔥', 'Chimenea'], cafe: ['☕', 'Cafetería', 1], grillos: ['🦗', 'Noche de grillos', 1], olas: ['🌊', 'Olas del mar', 1] };
const son = (() => { const g = load(SON, null) || {}, o = {}; Object.keys(RUIDOS).forEach((k) => { const x = g[k] || {}; o[k] = { on: x.on === true, v: x.v >= 0 && x.v <= 1 ? +x.v : 0.6 }; }); return o; })();
/*RUIDO*/
const creaRuido = (tipo, sr) => {
  const N = sr * 16, F = sr, T = N + F, y = new Float32Array(T), R = Math.random, tau = Math.PI * 2;
  const golpe = (t0, dur, f) => { const n = Math.min(T - t0, Math.floor(dur * sr)); for (let i = 0; i < n; i++) y[t0 + i] += f(i / sr, i / n); };
  if (tipo === 'fuego') {
    let a = 0, b = 0; for (let i = 0; i < T; i++) { a += 0.09 * ((R() * 2 - 1) - a); b += 0.02 * (a - b); y[i] = (a - b) * 0.16 * (1 + 0.35 * Math.sin(tau * i / N * 5) * Math.sin(tau * i / N * 3)); }
    for (let k = 0; k < 190; k++) { const g = 0.05 + Math.pow(R(), 4) * 0.7, d = 90 + R() * 500; let p = 0; golpe(Math.floor(R() * T), 0.05, (t) => { p += 0.5 * ((R() * 2 - 1) - p); return g * p * Math.exp(-t * d); }); }
  } else if (tipo === 'olas') {
    let a = 0, b = 0; for (let i = 0; i < T; i++) { const u = (i % N) / N * 2 % 1, e = u < 0.38 ? Math.pow(Math.sin(u / 0.38 * Math.PI / 2), 2) : Math.pow(Math.cos((u - 0.38) / 0.62 * Math.PI / 2), 2), w = R() * 2 - 1; a += (0.05 + 0.32 * e) * (w - a); b += 0.02 * (w - b); y[i] = a * (0.1 + 0.55 * e) + b * 0.5; }
  } else if (tipo === 'grillos') {
    let a = 0; for (let i = 0; i < T; i++) { a += 0.03 * ((R() * 2 - 1) - a); y[i] = a * 0.2; }
    [[4350, 0.75, 0.05, 0], [3900, 1.13, 0.03, 0.4], [4800, 0.94, 0.018, 0.2]].forEach(([f, cada, g, t0]) => { for (let t = t0; t < 17; t += cada * (0.92 + R() * 0.2)) for (let p = 0; p < 4; p++) golpe(Math.floor((t + p * 0.045) * sr), 0.034, (s, u) => g * Math.sin(tau * f * s) * Math.sin(Math.PI * u)); });
  }
  // el final se funde con el comienzo, para que la vuelta no se note
  const z = y.slice(0, N); for (let i = 0; i < F; i++) { const u = i / F * Math.PI / 2; z[i] = y[i] * Math.sin(u) + y[N + i] * Math.cos(u); }
  let s = 0, m = 0; for (let i = 0; i < N; i++) s += z[i] * z[i]; let k = 0.085 / Math.sqrt(s / N); for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(z[i] * k)); if (tipo === 'grillos') k *= 0.6;
  for (let i = 0; i < N; i++) { const v = z[i] * k; z[i] = m > 0.9 ? Math.tanh(v) : v; } return z;
};
/*FIN*/
const listos = {}, tocando = {}, bajando = {};
// segundos que se repiten de cada grabación; el archivo trae medio segundo de más a cada lado para que la vuelta no se note
const GRABADO = { lluvia: 30, cafe: 160 / 3 };
const baja = (k) => {
  if (bajando[k]) return; bajando[k] = true;
  fetch('sonidos/' + k + '.mp3').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then((d) => new Promise((si, no) => { const p = ac.decodeAudioData(d, si, no); if (p && p.catch) p.catch(no); }))
    .then((b) => { listos[k] = b; bajando[k] = false; pintaCarga(); sonar(); })
    .catch(() => { setTimeout(() => { bajando[k] = false; }, 8000); if ($('vSon').classList.contains('on')) { son[k].on = false; save(SON, son); pintaSon(); toast('No se pudo cargar', 'La primera vez, este sonido necesita internet.'); } });
};
const estado = (k) => GRABADO[k] && !listos[k] ? 'Cargando…' : 'Encendido', pintaCarga = () => $('sonL').querySelectorAll('.so-b.on').forEach((b) => { b.querySelector('small').textContent = estado(b.dataset.son); });
const sonar = () => {
  const oye = (S.running && S.mode === 'lectura') || $('vSon').classList.contains('on'), pr = esPremium();
  Object.keys(RUIDOS).forEach((k) => {
    const v = oye && son[k].on && (pr || !RUIDOS[k][2]) ? son[k].v * son[k].v * 1.6 : 0, x = tocando[k];
    if (v > 0 && !x) {
      if (!ac || ac.state === 'closed') return;
      if (!listos[k] && GRABADO[k]) { baja(k); return; }
      if (!listos[k]) { const sr = 22050, d = creaRuido(k, sr), b = ac.createBuffer(1, d.length, sr); b.getChannelData(0).set(d); listos[k] = b; }
      const f = ac.createBufferSource(), g = ac.createGain(); f.buffer = listos[k]; f.loop = true; if (GRABADO[k]) { f.loopStart = 0.25; f.loopEnd = 0.25 + GRABADO[k]; } g.gain.value = 0; g.gain.setTargetAtTime(v, ac.currentTime, 0.4); f.connect(g).connect(ac.destination); f.start(); tocando[k] = { f, g, v };
    } else if (v > 0 && x.v !== v) { x.v = v; x.g.gain.setTargetAtTime(v, ac.currentTime, 0.08); }
    else if (!v && x) { delete tocando[k]; x.g.gain.cancelScheduledValues(ac.currentTime); x.g.gain.setTargetAtTime(0, ac.currentTime, 0.25); x.f.stop(ac.currentTime + 1.6); }
  });
  $('btnSon').classList.toggle('on', Object.keys(RUIDOS).some((k) => son[k].on && (pr || !RUIDOS[k][2])));
};
const pintaSon = () => { const pr = esPremium(); $('sonL').innerHTML = Object.entries(RUIDOS).map(([k, [e, n, p]]) => { const no = p && !pr, on = son[k].on && !no; return `<div class="so"><button class="so-b${on ? ' on' : ''}" data-son="${k}" aria-pressed="${on}"${no ? ' disabled' : ''}><span aria-hidden="true">${e}</span><b class="t">${n}</b><small>${no ? '✨ Premium' : on ? estado(k) : 'Apagado'}</small></button>${on ? `<input type="range" min="0.1" max="1" step="0.05" value="${son[k].v}" data-vol="${k}" aria-label="Volumen de ${n}">` : ''}</div>`; }).join(''); };
$('btnSon').addEventListener('click', () => { unlockAudio(); pintaSon(); open('vSon'); sonar(); });
$('sonL').addEventListener('click', (e) => { const b = e.target.closest('[data-son]'); if (!b) return; const k = b.dataset.son; son[k].on = !son[k].on; save(SON, son); unlockAudio(); pintaSon(); sonar(); const f = $('sonL').querySelector(`[data-son="${k}"]`); if (f) f.focus(); });
$('sonL').addEventListener('input', (e) => { const k = e.target.dataset.vol; if (k) { son[k].v = +e.target.value; save(SON, son); sonar(); } });
// si la pantalla se recargó en medio de un bloque, el sonido vuelve con el primer toque
document.addEventListener('pointerdown', () => { if (S.running && !Object.keys(tocando).length && Object.keys(son).some((k) => son[k].on)) { unlockAudio(); sonar(); } });

// ---- Pantalla encendida mientras corre el reloj, para que la alarma alcance a sonar ----
let cerrojo = null, pidiendo = false, noAntes = 0; const hayLuz = 'wakeLock' in navigator;
const luz = () => {
  if (!hayLuz) return; const q = S.running && !S.apagable && !document.hidden && total() - left() < 10800;
  if (q && !cerrojo && !pidiendo && Date.now() > noAntes) {
    pidiendo = true; navigator.wakeLock.request('screen').then((w) => { pidiendo = false; cerrojo = w; w.addEventListener('release', () => { if (cerrojo === w) cerrojo = null; }); luz(); }).catch(() => { pidiendo = false; noAntes = Date.now() + 30000; });
  } else if (!q && cerrojo) { const w = cerrojo; cerrojo = null; w.release().catch(() => {}); }
};
document.addEventListener('visibilitychange', luz);
$('luzL').hidden = !hayLuz; $('luzC').checked = !S.apagable; $('luzC').addEventListener('change', (e) => { S.apagable = !e.target.checked; persist(); luz(); });

// ---- Modos con nombre ----
const MODOS = [['Capitulito', 15, 5], ['Clásico', 25, 5], ['Maratón', 50, 10], ['Sin reloj', 0, 5]];
const HTML_MODOS = MODOS.map(([n, f], i) => `<button data-modo="${i}"><b class="t">${n}</b><small>${f ? f + ' min' : 'Libre'}</small></button>`).join('');
document.querySelectorAll('.modos').forEach((m) => { m.innerHTML = HTML_MODOS; });
const pintaModos = () => {
  const no = S.running || (S.mode === 'lectura' && total() - left() >= 1), firma = [no, S.libre, S.focus].join(); if (pintaModos.f === firma) return; pintaModos.f = firma;
  document.querySelectorAll('[data-modo]').forEach((b) => { const [, f] = MODOS[+b.dataset.modo], on = f ? !S.libre && S.focus === f : S.libre; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.disabled = no; });
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-modo]'); if (!b || b.disabled) return; const [, f, d] = MODOS[+b.dataset.modo];
  S.libre = !f; if (f) S.focus = f; S.brk = d; S.mode = 'lectura'; S.remaining = total(); persist(); renderCfg(); render();
});
