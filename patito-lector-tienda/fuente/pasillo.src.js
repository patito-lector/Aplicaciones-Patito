/* Pasillo 3D de la librería. Se compila a ../pasillo.js con:
   npx esbuild fuente/pasillo.src.js --bundle --minify --format=iife --outfile=pasillo.js  (requiere three@0.160) */
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, Group, Mesh, InstancedMesh, BoxGeometry, PlaneGeometry, CylinderGeometry,
  SphereGeometry, CircleGeometry, MeshLambertMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, PointLight, TextureLoader,
  CanvasTexture, SRGBColorSpace, RepeatWrapping, Raycaster, Vector2, Vector3, Matrix4, Quaternion, Euler, Object3D, DoubleSide
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const P = window.PATITO, $ = id => document.getElementById(id);
const sala = $('sala'), lienzo = $('pasillo'), aviso = $('sala-libro'), tarjeta = $('sala-tarjeta');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const W = 1.75, FONDO = .42, ANCHO = 2.6, TABLAS = [.34, 1.16, 1.98], ALTO = 2.72, TOPE = 3.75;

/* clave, nombre, color, módulos */
const IZQ = [['fundas', 'Fundas para Libros', '#d28dae', 1], ['vasos', 'Vasos Literarios', '#8fbca6', 1], ['kindle', 'Fundas para Kindle', '#e9b68c', 1], ['detalles', 'Detalles Lectores', '#2b747c', 1], ['rincon', 'Rincón', '#a8d5e8', 1]];
const DER = [['totes', 'Tote Bags', '#cfa4da', 1], ['patitos', 'Patitos', '#ffd84d', 1], ['tazas', 'Tazas y Térmicos', '#a8324f', 1], ['cojines', 'Cojines y Mantas', '#2b5a9b', 1], ['caja', 'Cajitas Literarias', '#8a5fae', 1]];
/* qué va en cada tabla, de abajo hacia arriba: recorte y alto en metros */
const ESTANTES = {
  fundas: [[['f_3844', .55], ['f_3829', .56], ['f_3847', .56]], [['f_3828', .56], ['f_3835', .57], ['f_3832', .57], ['f_3841', .57]], [['f_3838', .58], ['h_4051', .56]]],
  vasos: [[['v_3812', .65], ['v_2395', .65], ['v_3821', .65]], [['v_3800', .66], ['v_3816', .66], ['v_3602', .66], ['v_3808', .66]], [['v_2396', .65], ['v_3598', .58], ['v_3804', .65]]],
  kindle: [[['k_2574', .56], ['k_2574c', .57]], [['k_3607', .57], ['k_3571', .53]], [['k_3575', .57]]],
  detalles: [[['h_2296', .58]], [['z_biker', .64], ['m_snitch', .54], ['z_anillos', .42]], [['m_2148', .6], ['m_2028', .58]]],
  patitos: [[['z_positivo', .55], ['z_positivo2', .55]], [['p_calabaza', .57], ['p_fresa', .54], ['p_ranita', .52], ['p_honguito', .52]], [['p_choco', .52], ['p_menta', .59]]],
  tazas: [[['t_crema', .54], ['t_flor', .54]], [['z_taza', .46]], [['t_roja', .54], ['t_rosa', .54]]],
  cojines: [[['h_3353', .56]], [['c_naranja', .6], ['c_roja', .6]], [['c_azul', .6]]],
  caja: [[['j_3560', .7], ['j_3553', .7], ['j_2021', .7]], [['j_3532', .7], ['j_3538', .7]], [['j_3545', .7], ['j_2123', .52]]]
};
const PERCHAS = [['b_4035', 'b_4045', 'b_4036'], ['b_4042', 'b_4039', 'b_4048']];
const N = 5, LARGO = .3 + N * ANCHO, zDe = i => -(.3 + ANCHO / 2 + i * ANCHO);

let r;
try { r = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }) } catch (e) { $('libreria').hidden = true }
if (r) montar();

function montar() {
  const esc = new Scene(); esc.background = new Color('#fbe9f1'); esc.fog = new Fog('#fbe0ec', 12, 48);
  const cam = new PerspectiveCamera(60, 1, .05, 60); esc.add(cam);
  esc.add(new HemisphereLight('#fffaf4', '#f0cfdc', 2.75));
  const sol = new DirectionalLight('#fff3dc', .9); sol.position.set(1.5, 6, 5); esc.add(sol);

  const url = f => (window.TEX || {})[f] || f, cargador = new TextureLoader();
  const tex = f => { const t = cargador.load(url(f), pedir); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t };
  const nitida = t => { t.anisotropy = r.capabilities.getMaxAnisotropy(); return t };
  const lamb = c => new MeshLambertMaterial({ color: c });
  function dibujar(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t }

  /* piezas fijas, fundidas por material */
  const lotes = new Map(), M = new Matrix4();
  const mat = { crema: lamb('#fff1de'), rosa: lamb('#d995b5'), rosa2: lamb('#f6cfe0'), piso: null, mostrador: lamb('#a8d5e8'), oro: lamb('#e2a93b'), ciruela: lamb('#5b2f4e'), verde: lamb('#5d9367'), cojin: lamb('#ffd84d') };
  function pieza(m, geo, x, y, z, base) { geo.translate(x, y, z); if (base) geo.applyMatrix4(base); if (geo.index) geo = geo.toNonIndexed(); if (!lotes.has(m)) lotes.set(m, []); lotes.get(m).push(geo) }
  const cubo = (m, w, h, d, x, y, z, b) => pieza(m, new BoxGeometry(w, h, d), x, y, z, b);

  /* sala */
  const damero = dibujar(256, 256, (c, w) => { c.fillStyle = '#fff6ea'; c.fillRect(0, 0, w, w); c.fillStyle = '#f0bdd2'; c.fillRect(0, 0, w / 2, w / 2); c.fillRect(w / 2, w / 2, w / 2, w / 2) });
  damero.wrapS = damero.wrapT = RepeatWrapping; damero.repeat.set(4, 24);
  const piso = new Mesh(new PlaneGeometry(4.6, LARGO + 6), new MeshLambertMaterial({ map: damero })); piso.rotation.x = -Math.PI / 2; piso.position.z = -LARGO / 2; esc.add(piso);
  const cielo = new Mesh(new PlaneGeometry(4.6, LARGO + 6), new MeshLambertMaterial({ color: '#bfe2f0', emissive: '#5d8b9c', emissiveIntensity: .55 })); cielo.rotation.x = Math.PI / 2; cielo.position.set(0, TOPE, -LARGO / 2); esc.add(cielo);
  const alfombra = dibujar(128, 512, (c, w, h) => { c.fillStyle = '#7fbcd6'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6ea'; c.fillRect(8, 0, 5, h); c.fillRect(w - 13, 0, 5, h); c.fillStyle = '#ffd84d'; for (let y = 32; y < h; y += 64) { c.save(); c.translate(w / 2, y); c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? 4 : 15; c.lineTo(Math.cos(a) * q, Math.sin(a) * q) } c.fill(); c.restore() } });
  alfombra.wrapT = RepeatWrapping; alfombra.repeat.set(1, 6);
  const ruta = new Mesh(new PlaneGeometry(1.35, LARGO - .6), new MeshLambertMaterial({ map: alfombra })); ruta.rotation.x = -Math.PI / 2; ruta.position.set(0, .008, -LARGO / 2); esc.add(ruta);
  const degradado = dibujar(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(50,14,38,.62)'); g.addColorStop(.45, 'rgba(50,14,38,.14)'); g.addColorStop(1, 'rgba(50,14,38,.28)'); c.fillStyle = g; c.fillRect(0, 0, w, h) });
  const sombraM = new MeshBasicMaterial({ map: degradado, transparent: true, depthWrite: false });

  const tomables = [], paneles = [], lomos = [], precios = {}, lugares = [];
  const precioM = p => precios[p] || (precios[p] = new MeshBasicMaterial({ map: nitida(dibujar(/D/.test(p) ? 1040 : 768, 240, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd84d'; c.fillRect(0, h - 26, w, 26); c.fillStyle = '#2e1226'; let t = 190; do c.font = '700 ' + t + 'px "Josefin Sans",sans-serif'; while (c.measureText(p).width > w - 50 && (t -= 4)); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(p, w / 2, 112 + t * .34) })) }));
  let semilla = 7; const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const TONOS = ['#d28dae', '#f3b9d6', '#a8d5e8', '#7fbcd6', '#ffd84d', '#8fbca6', '#b99b83', '#6e2427', '#2b5a9b', '#2b747c', '#cfa4da', '#fff1de', '#8a5fae', '#e88f6c', '#5b2f4e'];

  function llenarLomos(base, x0, x1, y, fondo) {
    let x = x0;
    while (x < x1 - .03) {
      if (azar() < .05) { x += .05; continue }
      const w = Math.min(.028 + azar() * .035, x1 - x), h = .42 + azar() * .2;
      const inc = azar() < .04 ? .13 : 0;
      M.compose(new Vector3(x + w / 2 + inc * .3, y + h / 2, .2 + azar() * .03), new Quaternion().setFromEuler(new Euler(0, 0, -inc)), new Vector3(w * .95, h, .28));
      lomos.push([base.clone().multiply(M), new Color(TONOS[azar() * TONOS.length | 0]).lerp(fondo, .5)]); x += w + inc * .7;
    }
  }
  function rotulo(n, color, cant) {
    const claro = new Color(color).getHSL({}).l > .5;
    return dibujar(1024, 200, (c, w, h) => {
      c.fillStyle = color; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = claro ? '#43203a' : '#fff6ea'; c.lineWidth = 5; c.strokeRect(16, 16, w - 32, h - 32);
      let t = 104; do c.font = '400 ' + t + 'px "Croissant One",serif'; while (c.measureText(n).width > 800 && (t -= 4));
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, w / 2, h / 2 + 4);
      for (const x of [66, w - 66]) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? 7 : 26; c.lineTo(x + Math.cos(a) * q, h / 2 + Math.sin(a) * q) } c.fill() }
    });
  }
  /* productos recortados */
  const productos = {}; P.libros().forEach(l => { if (!l.s) return; if (l.t === 'a') l.k.forEach(k => { productos[k] = l }); else if (l.t === 'c') productos['j_' + l.i] = l });
  const TAM = { b_4035: 0.646, b_4036: 0.646, b_4039: 0.646, b_4042: 0.646, b_4045: 0.646, b_4048: 0.646, c_azul: 1.04, c_naranja: 0.988, c_roja: 0.929, f_3828: 0.913, f_3829: 0.798, f_3832: 0.865, f_3835: 0.829, f_3838: 0.783, f_3841: 0.787, f_3844: 0.788, f_3847: 0.773, h_2296: 1.197, h_3353: 0.805, h_4051: 1.145, j_2021: 0.866, j_2123: 1.466, j_3532: 0.989, j_3538: 0.971, j_3545: 0.877, j_3553: 0.882, j_3560: 0.805, k_2574: 0.692, k_2574c: 0.791, k_3571: 1.044, k_3575: 0.735, k_3607: 0.972, m_2028: 0.707, m_2148: 0.611, m_snitch: 1.059, p_calabaza: 0.686, p_choco: 0.862, p_fresa: 0.792, p_honguito: 0.859, p_menta: 0.6, p_ranita: 0.886, t_crema: 0.569, t_flor: 0.599, t_roja: 0.543, t_rosa: 0.587, v_2395: 0.352, v_2396: 0.352, v_3598: 0.412, v_3602: 0.36, v_3800: 0.344, v_3804: 0.363, v_3808: 0.365, v_3812: 0.346, v_3816: 0.36, v_3821: 0.356, z_anillos: 1.081, z_biker: 0.283, z_positivo: 0.88, z_positivo2: 0.872, z_taza: 1.116 }, telas = {}, encarar = [];
  const mancha = new MeshBasicMaterial({ transparent: true, depthWrite: false, map: dibujar(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(50,14,30,.72)'); g.addColorStop(.5, 'rgba(50,14,30,.34)'); g.addColorStop(1, 'rgba(50,14,30,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w) }) });
  const imagen = n => telas[n] || (telas[n] = tex('img/acc/' + n + '.webp')), mats = {};
  const tela = (n, t) => mats[n + t] || (mats[n + t] = new MeshBasicMaterial(t < 0 ? { map: imagen(n), color: '#200812', transparent: true, opacity: .26, depthWrite: false } : { map: imagen(n), color: new Color().setScalar(t), transparent: true, alphaTest: .4, side: DoubleSide }));
  /* lo tejido lleva capas para que tenga grosor de verdad */
  function figura(n, alto) {
    const g = new Group(), geo = new PlaneGeometry(alto * TAM[n], alto);
    if (/^[fkc]_/.test(n)) for (let k = 7; k > 0; k--) { const q = new Mesh(geo, tela(n, .5 + .05 * (7 - k))); q.position.z = -k * .014; q.renderOrder = 1; g.add(q) }
    const m = new Mesh(geo, tela(n, 1)); m.renderOrder = 2; g.add(m); return g;
  }
  function poner(g, n, alto, x, y, z, lado, zm, colgado) {
    const l = productos[n], w = alto * TAM[n], o = new Group(), giro = figura(n, alto), extra = []; o.position.set(x, y + alto / 2, z); o.add(giro); g.add(o);
    if (!/^[fkc]_/.test(n) && !colgado) encarar.push(giro);
    if (lado) { const s = new Mesh(new PlaneGeometry(w, alto), tela(n, -1)); s.position.set(x + .05, y + alto / 2 - .02, .04); s.scale.set(1.05, 1.02, 1); g.add(s); extra.push(s) }
    if (!colgado) { const b = new Mesh(new PlaneGeometry(w * 1.25, .26), mancha); b.rotation.x = -Math.PI / 2; b.position.set(x, y + .004, z - .02); g.add(b); extra.push(b) }
    o.userData = { l, n, alto, lado, z: zm, base: o.position.clone(), sale: 0, extra }; tomables.push(o); lugares.push([l.i, o]);
  }
  const ver = (m, si) => { m.visible = si; m.userData.extra.forEach(x => { x.visible = si }) };
  function etiqueta(g, l, x, y, z) { const e = new Mesh(new PlaneGeometry(l.d ? .623 : .46, .144), precioM((l.d ? 'Desde ' : '') + P.pesos(l.p))); e.position.set(x, y, z); g.add(e) }
  function modulo(lado, i, g, parte, partes) {
    const [k, nombre, color] = g, z = zDe(i);
    const base = new Matrix4().makeRotationY(-lado * Math.PI / 2).setPosition(lado * (W + FONDO), 0, z);
    const grupo = new Group(); grupo.applyMatrix4(base); esc.add(grupo);
    /* mueble */
    for (const x of [-1.27, 1.27]) cubo(mat.crema, .07, ALTO, FONDO, x, ALTO / 2, FONDO / 2, base);
    cubo(mat.rosa, ANCHO, .1, FONDO + .06, 0, ALTO + .02, FONDO / 2 + .03, base);
    cubo(mat.crema, ANCHO, TOPE - ALTO, .3, 0, (TOPE + ALTO) / 2, .15, base);
    const panel = new Mesh(new PlaneGeometry(ANCHO, ALTO), new MeshLambertMaterial({ color: new Color(color).lerp(new Color('#4a1f3a'), .38) })); panel.position.set(0, ALTO / 2, .02); grupo.add(panel);
    const cartel = new Mesh(new PlaneGeometry(2.25, .44), new MeshLambertMaterial({ map: rotulo(nombre, color) })); cartel.position.set(0, 3.15, .36); grupo.add(cartel);
    cubo(mat.oro, 2.31, .5, .04, 0, 3.15, .33, base);
    const zona = new Mesh(new PlaneGeometry(ANCHO, 3.4), new MeshBasicMaterial({ visible: false })); zona.position.set(0, 1.7, FONDO + .02); grupo.add(zona); zona.userData = { lado, z }; paneles.push(zona);

    if (k === 'rincon') {
      const v = new Mesh(new PlaneGeometry(1.7, 1.55), new MeshBasicMaterial({ map: dibujar(512, 470, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8fcbe6'); q.addColorStop(1, '#fdeccd'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffffd0'; for (const [x, y, s] of [[130, 120, 40], [175, 105, 52], [225, 125, 38], [350, 210, 34], [390, 198, 44], [432, 214, 30]]) { c.beginPath(); c.arc(x, y, s, 0, 7); c.fill() } c.fillStyle = '#9cc7a2'; c.beginPath(); c.ellipse(140, h + 40, 260, 130, 0, 0, 7); c.fill(); c.fillStyle = '#7fb48b'; c.beginPath(); c.ellipse(420, h + 50, 260, 120, 0, 0, 7); c.fill(); c.fillStyle = '#fff6ea'; c.fillRect(w / 2 - 8, 0, 16, h); c.fillRect(0, h / 2 - 8, w, 16) }) })); v.position.set(0, 1.75, .06); grupo.add(v);
      cubo(mat.crema, 1.9, .1, .12, 0, .93, .1, base); cubo(mat.crema, 1.9, .1, .1, 0, 2.56, .1, base); for (const x of [-.9, .9]) cubo(mat.crema, .1, 1.7, .1, x, 1.75, .1, base);
      cubo(mat.rosa, 2.44, .42, .4, 0, .21, .21, base); cubo(mat.cojin, 2.36, .13, .38, 0, .49, .21, base);
      for (const x of [-.95, .93]) { const c = new BoxGeometry(.36, .34, .13); c.rotateX(-.3); pieza(x < 0 ? mat.mostrador : mat.rosa2, c, x, .75, .16, base) }
      const f = new Mesh(new PlaneGeometry(.5, .5), new MeshLambertMaterial({ map: tex('img/patitos-reales.webp') })); f.position.set(.1, .84, .22); f.rotation.x = -.16; grupo.add(f);
      const mar = new BoxGeometry(.57, .57, .03); mar.rotateX(-.16); pieza(mat.oro, mar, .1, .838, .2, base);
      return;
    }
    if (k === 'totes') {
      PERCHAS.forEach((f, q) => {
        const y = q ? 1.42 : 2.62, b = new CylinderGeometry(.018, .018, 2.46, 12); b.rotateZ(Math.PI / 2); pieza(mat.oro, b, 0, y, .24, base);
        f.forEach((n, j) => { if (!productos[n]) return; const x = (j - 1) * .8, alto = 1.02; poner(grupo, n, alto, x, y - alto + .035, .25 + .01 * j, lado, z, true); etiqueta(grupo, productos[n], x, y - alto - .055, .3) });
      });
      cubo(mat.crema, 2.48, .22, FONDO - .05, 0, .11, (FONDO - .05) / 2, base); return;
    }
    TABLAS.forEach(y => { cubo(mat.crema, 2.48, .045, FONDO, 0, y - .022, FONDO / 2, base); const s = new Mesh(new PlaneGeometry(2.48, .75), sombraM); s.position.set(0, y + .37, .03); grupo.add(s) });
    cubo(mat.crema, 2.48, .32, FONDO - .05, 0, .16, (FONDO - .05) / 2, base); for (const x of [-.62, .62]) { cubo(mat.rosa2, 1.1, .22, .02, x, .17, FONDO - .04, base); cubo(mat.oro, .14, .025, .03, x, .2, FONDO - .02, base) }
    const apagado = new Color(color).lerp(new Color('#4a1f3a'), .5);
    ESTANTES[k].forEach((todos, q) => {
      const y = TABLAS[q], f = todos.filter(([n]) => productos[n]), n = f.length, paso = [0, .8, .86, .78, .6][n];
      f.forEach(([c, alto], j) => { const x = (j - (n - 1) / 2) * paso; poner(grupo, c, alto, x, y, .28, lado, z); etiqueta(grupo, productos[c], x, y - .062, FONDO + .014) });
      const b = n * paso / 2 + .03; if (b < 1.1) { llenarLomos(base, -1.22, n ? -b : 1.22, y, apagado); if (n) llenarLomos(base, b, 1.22, y, apagado) }
    });
  }
  for (const [lado, lista] of [[-1, IZQ], [1, DER]]) { let i = 0; for (const g of lista) { g.i = i; g.lado = lado; for (let p = 0; p < g[3]; p++) modulo(lado, i++, g, p, g[3]) } }

  /* lomos de relleno */
  const vet = dibujar(32, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(50,14,38,.42)'; for (const y of [22, 34, 214, 226]) c.fillRect(0, y, w, 5); c.fillRect(11, 80, 10, 90); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(.3, 'rgba(255,255,255,.15)'); g.addColorStop(1, 'rgba(0,0,0,.26)'); c.fillStyle = g; c.fillRect(0, 0, w, h) });
  const inst = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial({ map: vet }), lomos.length); lomos.forEach(([m, c], i) => { inst.setMatrixAt(i, m); inst.setColorAt(i, c) }); inst.frustumCulled = false; esc.add(inst);

  /* fondo: mostrador con Patito */
  const zf = -LARGO - 1.6, muro = new Mesh(new PlaneGeometry(4.6, TOPE), lamb('#f3bcd3')); muro.position.set(0, TOPE / 2, zf); esc.add(muro);
  for (const x of [-1, 1]) { const m = new Mesh(new PlaneGeometry(1.7, TOPE), lamb('#f6c8da')); m.position.set(x * (W + .3), TOPE / 2, zf + .8); m.rotation.y = -x * Math.PI / 2; esc.add(m) }
  const entrada = new Mesh(new PlaneGeometry(4.6, TOPE), lamb('#f3bcd3')); entrada.position.set(0, TOPE / 2, -.26); entrada.rotation.y = Math.PI; esc.add(entrada);
  cubo(mat.mostrador, 2.5, 1, .6, 0, .5, zf + .7); cubo(mat.crema, 2.7, .08, .75, 0, 1.04, zf + .7); for (const x of [-.8, 0, .8]) cubo(mat.crema, .66, .7, .03, x, .5, zf + 1.005);
  const patoT = tex('img/patito.webp'), patoM = new MeshBasicMaterial({ map: patoT, transparent: true, alphaTest: .35, color: '#fffaf2' });
  const anf = new Mesh(new PlaneGeometry(.905, 1.4), patoM); anf.position.set(0, 1.75, zf + .75); esc.add(anf);
  const meson = new Group(); meson.position.set(0, 1.08, zf + .72); esc.add(meson);
  for (const [n, a, x, z] of [['f_3838', .5, -1.05, 0], ['v_3800', .5, -.72, .16], ['p_fresa', .3, -.47, .27], ['z_taza', .27, .5, .27], ['v_3602', .5, .76, .14], ['f_3835', .5, 1.07, 0], ['p_ranita', .28, -1.1, .3], ['p_calabaza', .3, 1.12, .3]]) if (productos[n]) poner(meson, n, a, x, 0, z, 0, zf + 3.6);
  const letrero = new Mesh(new PlaneGeometry(2.9, .62), new MeshBasicMaterial({ transparent: true, map: dibujar(1160, 248, (c, w, h) => { c.font = '400 108px "Croissant One",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#a8396f'; c.fillText('Tu hogar literario', w / 2, h / 2) }) })); letrero.position.set(0, 2.85, zf + .03); esc.add(letrero);
  const saludo = new Mesh(new PlaneGeometry(1.9, 1.3), new MeshBasicMaterial({ map: dibujar(760, 520, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d28dae'; c.lineWidth = 12; c.strokeRect(20, 20, w - 40, h - 40); c.fillStyle = '#43203a'; c.textAlign = 'center'; c.font = '400 76px "Croissant One",serif'; c.fillText('¡Qué lindo', w / 2, 185); c.fillText('verte por', w / 2, 280); c.fillText('mi casita!', w / 2, 375) }) })); saludo.position.set(0, 1.8, -.28); saludo.rotation.y = Math.PI; esc.add(saludo);

  /* lámparas y guirnaldas */
  const bola = new MeshBasicMaterial({ color: '#fff0bd' }), halo = new MeshBasicMaterial({ transparent: true, depthWrite: false, map: dibujar(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, 'rgba(255,226,140,.75)'); g.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w) }) });
  const halos = [];
  for (let i = 0; i < 6; i++) {
    const z = -(2 + i * 4.1); pieza(mat.ciruela, new CylinderGeometry(.012, .012, .7, 6), 0, TOPE - .35, z); pieza(bola, new SphereGeometry(.13, 20, 14), 0, TOPE - .78, z); pieza(mat.oro, new CylinderGeometry(.07, .1, .09, 16), 0, TOPE - .66, z);
    const h = new Mesh(new PlaneGeometry(1.1, 1.1), halo); h.position.set(0, TOPE - .78, z); esc.add(h); halos.push(h);
    const l = new PointLight('#ffe0ac', 1.7, 6, 1.6); l.position.set(0, TOPE - .95, z); esc.add(l);
  }
  for (const s of [-1, 1]) for (let i = 0; i < N * 6; i++) { const u = (i % 6) / 6, z = -(.3 + i * ANCHO / 6); pieza(bola, new SphereGeometry(.026, 8, 6), s * (W + .02), 2.72 - Math.sin(u * Math.PI) * .13 + .02, z) }
  /* plantas y pisos */
  for (const [x, z] of [[-1.55, zf + .55], [1.55, zf + .55]]) { pieza(mat.rosa, new CylinderGeometry(.2, .15, .36, 18), x, .18, z); for (let i = 0; i < 9; i++) { const g = new SphereGeometry(.17, 8, 6); g.scale(.45, 1.7, .45); g.translate(0, .27, 0); g.rotateZ((i % 3 - 1) * .55); g.rotateY(i * 2.4); pieza(mat.verde, g, x, .36, z) } }
  for (const s of [-1, 1]) { const b = new Mesh(new PlaneGeometry(.5, LARGO), new MeshBasicMaterial({ transparent: true, depthWrite: false, map: dibujar(64, 4, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(s < 0 ? 0 : 1, 'rgba(67,20,50,.4)'); g.addColorStop(s < 0 ? 1 : 0, 'rgba(67,20,50,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h) }) })); b.rotation.x = -Math.PI / 2; b.position.set(s * (W - .25), .012, -LARGO / 2); esc.add(b) }
  lotes.forEach((g, m) => { g.forEach(q => { for (const a in q.attributes) if (!/position|normal|uv$/.test(a)) q.deleteAttribute(a) }); esc.add(new Mesh(mergeGeometries(g), m)) });

  /* Patito acompañante */
  const guia = new Mesh(new PlaneGeometry(.42, .65), patoM); esc.add(guia); const sombraP = new Mesh(new CircleGeometry(.17, 24), new MeshBasicMaterial({ color: '#43203a', transparent: true, opacity: .25, depthWrite: false })); sombraP.rotation.x = -Math.PI / 2; sombraP.scale.y = .5; esc.add(sombraP);

  /* producto en la mano */
  const mano = new Group(); mano.visible = false; cam.add(mano);
  const velo = new Mesh(new PlaneGeometry(12, 12), new MeshBasicMaterial({ color: '#43203a', transparent: true, opacity: 0, depthTest: false, depthWrite: false })); velo.position.z = -2; velo.renderOrder = 5; cam.add(velo);
  let enMano = null, giroX = 0, giroY = 0;
  function armarMano(d) {
    mano.clear(); const f = figura(d.n, d.alto); f.children.forEach(m => { m.renderOrder += 9; m.material = m.material.clone(); m.material.fog = false });
    const k = Math.min(.68 / d.alto, .62 / (d.alto * TAM[d.n])); mano.add(f); mano.userData.k = k;
  }

  /* estado y recorrido */
  const e = { s: 1.6, ts: 2.1, g: 0, yaw: 0, off: 0, x: 0, dentro: false, vel: 0 };
  const MIN = 1.6, tope = v => Math.max(MIN, Math.min(e.g ? LARGO - 1.6 : LARGO - 2.2, v));
  let t0 = 0, viva = false, sobre = null, pedido = 0, arr = null, paso = 0, mx = 0, my = 0, fovH = 1, veloO = 0;
  const rayo = new Raycaster(), pt = new Vector2(), v = new Vector3(), q0 = new Quaternion(), qa = new Quaternion(), p0 = new Vector3(), p1 = new Vector3();
  function pedir() { if (viva && !pedido) pedido = requestAnimationFrame(cuadro) }
  function mirar(g) { e.g = g; e.ts = tope(e.ts); e.off = 0; marcar(); pedir() }
  function ir(lado, z, yo) { e.g = lado; e.ts = tope(-z); mirar(lado); if (yo !== undefined) pedir() }
  function marcar() {
    $('sala-mirar').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === e.g));
    let act = null; if (e.g) { const i = Math.round((e.ts - .3 - ANCHO / 2) / ANCHO); act = (e.g < 0 ? IZQ : DER).find(g => i >= g.i && i < g.i + g[3]) }
    $('sala-generos').querySelectorAll('button').forEach(b => { const si = !!act && b.dataset.k === act[0]; if (si && b.getAttribute('aria-pressed') !== 'true') { const c = $('sala-generos'); c.scrollTo({ left: b.offsetLeft - c.clientWidth / 2 + b.offsetWidth / 2, behavior: quieto ? 'auto' : 'smooth' }) } b.setAttribute('aria-pressed', si) });
  }
  function medir() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.max(1.35, Math.min(devicePixelRatio || 1, 2))); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 72 : 60; cam.updateProjectionMatrix(); pedir() }
  new ResizeObserver(medir).observe(sala);

  function cuadro(t) {
    pedido = 0; const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; const A = k => quieto ? 1 : 1 - Math.exp(-k * dt);
    if (!arr && Math.abs(e.vel) > .05) { e.ts = tope(e.ts + e.vel * dt); e.vel *= Math.exp(-4 * dt); marcar() }
    const ds = (e.ts - e.s) * A(Math.abs(e.ts - e.s) > 5 ? 3 : 5.5); e.s += ds; paso += Math.abs(ds);
    if (!arr) e.off *= 1 - A(6);
    const yT = -e.g * Math.PI / 2 - e.off - (e.g || quieto ? 0 : mx * .1); e.yaw += (yT - e.yaw) * A(6); e.x += (-e.g * 1.42 - e.x) * A(5);
    const bal = quieto ? 0 : Math.sin(paso * 5.2) * Math.min(1, Math.abs(ds) * 30) * .02;
    cam.position.set(e.x, 1.6 + bal, -e.s); cam.rotation.set((e.g ? .035 : -.05) - (quieto ? 0 : my * .04), e.yaw, 0, 'YXZ'); cam.updateMatrixWorld();
    /* Patito */
    const gx = e.g ? e.g * 1.3 : .62, gz = e.g ? -e.s + e.g * (cam.aspect < 1 ? .5 : 1.25) : -e.s - 3.3; guia.position.x += (gx - guia.position.x) * A(3.4); guia.position.z = guia.position.z + (gz - guia.position.z) * A(3.4);
    const an = Math.hypot(gx - guia.position.x, gz - guia.position.z), sal = quieto ? 0 : Math.abs(Math.sin(t * .011)) * Math.min(.13, an * .35);
    guia.position.y = .325 + sal; guia.lookAt(cam.position.x, guia.position.y, cam.position.z); guia.rotateZ(quieto ? 0 : Math.sin(t * .011) * Math.min(.14, an * .3)); guia.scale.y = quieto ? 1 : 1 + Math.sin(t * .003) * .012; sombraP.position.set(guia.position.x, .014, guia.position.z); guia.visible = sombraP.visible = !enMano;
    anf.position.y = 1.75 + (quieto ? 0 : Math.sin(t * .0022) * .012);
    halos.forEach(h => h.quaternion.copy(cam.quaternion));
    for (const o of encarar) { o.parent.getWorldPosition(v); const d = Math.atan2(cam.position.x - v.x, cam.position.z - v.z) - (o.parent.userData.lado ? -o.parent.userData.lado * Math.PI / 2 : 0); o.rotation.y = Math.max(-.9, Math.min(.9, Math.atan2(Math.sin(d), Math.cos(d)))) }
    /* productos que asoman */
    for (const m of tomables) { const d = m.userData, m1 = m === sobre && !enMano ? 1 : 0; if (Math.abs(m1 - d.sale) > .002) { d.sale += (m1 - d.sale) * A(12); m.position.set(d.base.x, d.base.y + d.sale * .03, d.base.z + d.sale * .13); m.rotation.y = d.sale * -.18 } }
    /* producto en la mano */
    if (enMano) {
      const h = enMano; h.t = Math.min(1, h.t + (quieto ? 1 : dt * 1.7) * (h.vuelve ? -1.25 : 1)); if (h.t < 0) h.t = 0;
      const u = h.t * h.t * (3 - 2 * h.t);
      h.m.updateWorldMatrix(true, false); M.copy(cam.matrixWorld).invert().multiply(h.m.matrixWorld).decompose(p0, q0, v);
      const alto = cam.aspect < 1; p1.set(alto ? 0 : -.3, alto ? .33 : .02, alto ? -1.55 : -1.12); mano.position.lerpVectors(p0, p1, u); mano.position.y += Math.sin(u * Math.PI) * .06;
      qa.setFromEuler(new Euler(giroX - .05, giroY + .12 + (quieto ? 0 : Math.sin(t * .0012) * .09), 0)); mano.quaternion.slerpQuaternions(q0, qa, u);
      mano.scale.setScalar(1 + (mano.userData.k - 1) * u); veloO = u * .5;
      if (h.vuelve && h.t === 0) { ver(h.m, true); mano.visible = false; enMano = null; veloO = 0 }
    }
    velo.material.opacity = veloO; velo.visible = veloO > .01;
    r.render(esc, cam); if (sobre && !enMano) ponerAviso();
    if (viva) { const quietoYa = quieto && !enMano && Math.abs(e.ts - e.s) < .002; if (!quietoYa) pedir() }
  }

  /* señalar y tomar */
  function apuntar(ev) { const b = lienzo.getBoundingClientRect(); pt.set((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2); rayo.setFromCamera(pt, cam) }
  function libroEn(ev) { apuntar(ev); const h = rayo.intersectObjects(tomables, true)[0]; if (!h || h.distance > 5.2) return null; let o = h.object; while (!o.userData.l) o = o.parent; return o }
  function ponerAviso() { sobre.getWorldPosition(v); v.y += .42; v.project(cam); const x = (v.x + 1) / 2 * sala.clientWidth, y = (1 - v.y) / 2 * lienzo.clientHeight + lienzo.offsetTop; aviso.style.transform = 'translate(' + Math.max(120, Math.min(sala.clientWidth - 120, x)) + 'px,' + Math.max(150, y) + 'px) translate(-50%,-100%)' }
  function senalar(m) { if (m === sobre) return; sobre = m; lienzo.style.cursor = m ? 'pointer' : ''; aviso.hidden = !m; if (m) { const l = m.userData.l; aviso.innerHTML = '<strong>' + P.esc(P.corto(l)) + '</strong><span>' + P.esc(l.h[0] || '') + '</span>'; ponerAviso() } pedir() }
  function tomar(m) {
    if (enMano) return; senalar(null); const l = m.userData.l; armarMano(m.userData); giroX = giroY = 0; enMano = { m, t: 0 }; ver(m, false); mano.visible = true;
    tarjeta.innerHTML = '<h3 tabindex="-1">' + P.esc(P.corto(l)) + '</h3><ul class="pistas">' + l.h.slice(0, 3).map(h => '<li>' + P.esc(h) + '</li>').join('') + '</ul><p class="precio">' + P.precio(l) + '</p><div class="acciones">' + P.comprar(l) + '<button type="button" class="enlace" data-ver="' + l.i + '">Ver ficha</button><button type="button" class="enlace" data-devolver>Devolver al estante</button></div>';
    tarjeta.hidden = false; sala.classList.add('con-libro'); P.sonar && P.sonar('hoja'); pedir(); setTimeout(() => { const h = tarjeta.querySelector('h3'); h && h.focus({ preventScroll: true }) }, 50);
  }
  function devolver() { if (!enMano || enMano.vuelve) return; enMano.vuelve = true; tarjeta.hidden = true; sala.classList.remove('con-libro'); lienzo.focus({ preventScroll: true }); pedir() }

  lienzo.addEventListener('pointerdown', ev => { if (ev.button) return; arr = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t: performance.now(), mov: 0 }; e.vel = 0; try { lienzo.setPointerCapture(ev.pointerId) } catch (_) { } });
  lienzo.addEventListener('pointermove', ev => {
    const b = lienzo.getBoundingClientRect(); if (ev.pointerType === 'mouse') { mx = (ev.clientX - b.left) / b.width * 2 - 1; my = (ev.clientY - b.top) / b.height * 2 - 1 }
    if (!arr) { if (ev.pointerType === 'mouse' && !enMano) senalar(libroEn(ev)); return }
    const dx = ev.clientX - arr.x, dy = ev.clientY - arr.y, ahora = performance.now(); arr.x = ev.clientX; arr.y = ev.clientY; arr.mov = Math.max(arr.mov, Math.hypot(ev.clientX - arr.x0, ev.clientY - arr.y0)); if (arr.mov < 7) return; senalar(null);
    if (enMano) { giroY = Math.max(-1.05, Math.min(1.05, giroY + dx * .008)); giroX = Math.max(-.7, Math.min(.7, giroX + dy * .006)); pedir(); return }
    const k = 2.9 * 2 * Math.tan(cam.fov * Math.PI / 360) / b.height;
    if (e.g) { const d = dx * k * e.g; e.ts = tope(e.ts + d); e.s = tope(e.s + d * .6); e.vel = e.vel * .6 + d / Math.max(.008, (ahora - arr.t) / 1000) * .4; marcar() }
    else { e.off = Math.max(-1.5, Math.min(1.5, e.off - dx * .0042)); e.ts = tope(e.ts + dy * .014) }
    arr.t = ahora; pedir();
  });
  function soltar(ev) {
    if (!arr) return; const a = arr; arr = null; if (performance.now() - a.t > 90) e.vel = 0; e.vel = Math.max(-6, Math.min(6, e.vel));
    if (ev.type === 'pointercancel') { if (!e.g && Math.abs(e.off) > .4) mirar(Math.sign(e.off)); return }
    if (a.mov < 7) {
      if (enMano) { if (enMano.t > .9) devolver(); return }
      const m = libroEn(ev); if (m && (e.g || rayo.intersectObject(m, true)[0].distance < 3.6)) { if (!e.g && m.userData.lado) ir(m.userData.lado, m.userData.z); return tomar(m) }
      const p = rayo.intersectObjects(paneles, false)[0]; if (p && (!e.g)) return ir(p.object.userData.lado, p.object.userData.z);
      const s = rayo.intersectObject(piso)[0]; if (s && !e.g) { e.ts = tope(-s.point.z); marcar(); pedir() }
    } else if (!enMano && !e.g && Math.abs(e.off) > .42) mirar(Math.sign(e.off)); pedir();
  }
  lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
  lienzo.addEventListener('pointerleave', () => { if (!arr) senalar(null); mx = my = 0 });
  sala.addEventListener('wheel', ev => { if (!e.dentro || enMano || ev.target.closest('#sala-generos')) return; ev.preventDefault(); const d = (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? -ev.deltaX * (e.g || 1) : ev.deltaY) * (ev.deltaMode ? 30 : 1); e.ts = tope(e.ts + d * .006); marcar(); pedir() }, { passive: false });
  function andar(d) { e.vel = 0; e.ts = tope((e.g ? Math.round((e.ts - .3 - ANCHO / 2) / ANCHO) * ANCHO + .3 + ANCHO / 2 : e.ts) + d * ANCHO); marcar(); pedir() }
  sala.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { if (enMano) { ev.stopPropagation(); devolver() } else if (e.dentro) entrar(false); return }
    if (ev.target !== lienzo || enMano) return; const k = ev.key; let ok = true;
    if (k === 'ArrowUp') e.g ? mirar(0) : andar(1); else if (k === 'ArrowDown') e.g ? mirar(0) : andar(-1);
    else if (k === 'ArrowLeft') e.g ? andar(e.g) : mirar(-1); else if (k === 'ArrowRight') e.g ? andar(-e.g) : mirar(1);
    else if (k === 'Enter' && e.g) { let mejor = null, d = 9; for (const m of tomables) { if (m.userData.lado !== e.g) continue; m.getWorldPosition(v); const q = Math.abs(v.z + e.ts) + Math.abs(v.y - 1.45) * .4; if (q < d) { d = q; mejor = m } } if (mejor) tomar(mejor) } else ok = false;
    if (ok) ev.preventDefault();
  });

  function entrar(si) { e.dentro = si; sala.classList.toggle('dentro', si); document.documentElement.classList.toggle('sin-scroll', si); document.querySelectorAll('header.barra,footer,main>section:not(#libreria),.lib-cabeza').forEach(x => { x.inert = si }); $('sala-grande').textContent = si ? 'Salir' : 'Pantalla completa'; medir(); lienzo.focus({ preventScroll: true }); if (!si) $('libreria').scrollIntoView({ behavior: 'instant', block: 'start' }) }

  $('sala-generos').innerHTML = [...IZQ, ...DER].filter(g => g[0] !== 'rincon').map(g => '<button type="button" data-k="' + g[0] + '" aria-pressed="false" style="--c:' + g[2] + '"><i></i>' + g[1] + '</button>').join('');
  sala.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.k) { if (enMano) devolver(); const g = [...IZQ, ...DER].find(x => x[0] === b.dataset.k); ir(g.lado, zDe(g.i + (cam.aspect > 1 ? (g[3] - 1) / 2 : 0))) }
    else if (b.dataset.g) { if (enMano) devolver(); mirar(+b.dataset.g) } else if (b.dataset.andar) { if (enMano) devolver(); andar(+b.dataset.andar) }
    else if ('devolver' in b.dataset) devolver(); else if (b.id === 'sala-grande') entrar(!e.dentro);
  });
  document.addEventListener('click', ev => { if (e.dentro && ev.target.closest('#ficha [data-cat]')) entrar(false) }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pedir() });
  new IntersectionObserver(x => { viva = x[0].isIntersecting; pedir() }, { rootMargin: '80px' }).observe(sala);
  window.PASILLO = {
    tiene: i => lugares.some(x => x[0] === i),
    buscar(i) { const x = lugares.find(x => x[0] === i); if (!x) return; if (enMano) { ver(enMano.m, true); mano.visible = false; enMano = null; veloO = 0; tarjeta.hidden = true } const m = x[1]; viva = true; m.getWorldPosition(v); ir(m.userData.lado, v.z); $('libreria').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); setTimeout(() => { sobre = null; senalar(m) }, 900); setTimeout(() => tomar(m), quieto ? 1000 : 2300) }
  };
  medir(); marcar(); sala.classList.add('lista'); document.documentElement.classList.add('con-pasillo');
}
