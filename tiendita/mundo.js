// El mundo en 3D: la tiendita, el jardín, Patito y los clientes.
// juego.js le dice qué mostrar con Mundo.sync({...}); aquí no hay reglas del juego.
const Mundo = (() => {
  const nada = { sync() {}, vista() {}, libre() {}, volar(l, g, f) { f && f(); }, sacudir() {}, sellar(p, f) { f(); }, corazones() {}, retrato() { return ''; }, foto() { return null; }, alTocar: null, alAbrir: null, opening(f) { f(); }, arte() {}, vivo() {}, toca() { return null; }, punto() { return null; } };
  if (!window.THREE) return nada;
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  T.ColorManagement.enabled = true;
  const lienzo = document.getElementById('mundo');
  let R;
  try { R = new T.WebGLRenderer({ canvas: lienzo, antialias: true }); } catch (e) { return nada; }
  R.outputEncoding = T.sRGBEncoding;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let semilla = 7;
  const az = (a = 1, b) => { semilla = (semilla * 16807) % 2147483647; const r = semilla / 2147483647; return b === undefined ? r * a : a + r * (b - a); };

  /* ---------- Ayudas para modelar ---------- */
  const mats = {};
  const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = new T.MeshStandardMaterial({ color: c, roughness: .72, ...o })); };
  const G = (x = 0, y = 0, z = 0, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; return g; };
  const M = (padre, geo, m, x = 0, y = 0, z = 0, o = {}) => {
    const k = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m);
    k.position.set(x, y, z);
    if (o.e) k.scale.set(...o.e);
    if (o.r) k.rotation.set(...o.r);
    k.castShadow = o.s !== false; k.receiveShadow = true;
    padre.add(k); return k;
  };
  const geos = {};
  const memo = (k, f) => geos[k] || (geos[k] = f());
  const caja = (w, h, d, r = .04) => memo(`c${w},${h},${d},${r}`, () => {
    r = Math.min(r, w / 2.1, h / 2.1, d / 2.1);
    const a = w / 2 - r, b = h / 2 - r, q = r * .6, s = new T.Shape();
    s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b);
    s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 3 });
    g.translate(0, 0, -d / 2 + r); return g;
  });
  const bola = memo('bola', () => new T.SphereGeometry(1, 28, 20));
  const cil = (a, b, h, n = 20) => memo(`y${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
  const cap = (r, h) => memo(`p${r},${h}`, () => new T.CapsuleGeometry(r, h, 6, 14));
  const aro = (r, t, arco = Math.PI * 2) => memo(`a${r},${t},${arco}`, () => new T.TorusGeometry(r, t, 10, 30, arco));
  const cono = (r, h, n = 20) => memo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n));
  const tubo = (pts, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, r, 8);
  const B = (p, c, x, y, z, rx, ry = rx, rz = rx, o = {}) => M(p, bola, c, x, y, z, { ...o, e: [rx, ry, rz] });
  const tela = (w, h, pinta) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  };
  const letra = (x, s, tam, ancho, fuente = 'Croissant One') => { do { x.font = `${tam}px "${fuente}", Georgia, serif`; tam -= 2; } while (tam > 10 && x.measureText(s).width > ancho); };

  /* ---------- Escena, luz y cámara ---------- */
  // El jardín y las sucursales se turnan de fondo; el puesto (libreros, mesa y Patito) es siempre el mismo.
  const E = new T.Scene(); E.fog = new T.Fog('#ffffff', 900, 1000);
  const jardin = new T.Group(), puesto = new T.Group(); E.background = new T.Color('#8fce5a');
  const cam = new T.PerspectiveCamera(26, 1, .3, 220);
  const cielo = new T.HemisphereLight('#fff6e0', '#7fae5c', .75); E.add(cielo);
  const sol = new T.DirectionalLight('#ffe9c0', 1.15); sol.position.set(-7, 12, 7); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  sol.shadow.normalBias = .035; sol.shadow.radius = 5; E.add(sol);
  const focos = [[0, 2.2, 1.2, 1], [-2.6, 2.2, -.6, .8], [2.6, 2.2, -.6, .8]].map(([x, y, z, k]) => { const l = new T.PointLight('#ffc56e', 0, 7, 1.6); l.position.set(x, y, z); l.k = k; E.add(l); return l; });
  const HORAS = {
    manana: { cc: '#fff3e2', cs: '#8dbb68', ci: .46, sc: '#ffe2ae', si: .8, f: 0, g: 0 },
    dia:    { cc: '#ffffff', cs: '#8dbb68', ci: .5, sc: '#fff0cf', si: .84, f: 0, g: 0 },
    tarde:  { cc: '#fff0e6', cs: '#a08c6c', ci: .46, sc: '#ffcd98', si: .84, f: .3, g: .5 },
    noche:  { cc: '#8a92e0', cs: '#3f5a78', ci: .3, sc: '#8fa4ff', si: .2, f: 1.15, g: 1 }
  };
  let hora = { ...HORAS.manana, cc: new T.Color('#fff3e2'), cs: new T.Color('#8dbb68'), sc: new T.Color('#ffe8bd') }, metaH = HORAS.manana;
  const brillo = new T.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ff9a2b', emissiveIntensity: .15, roughness: .5 });

  // El logo de la tienda, para el delantal y los paquetes
  const LOGO_M = new T.MeshStandardMaterial({ color: '#d28dae', roughness: .8, transparent: true, opacity: 0 });
  // Carga una imagen; si el navegador no deja leerla (archivo abierto sin servidor), se queda el color liso.
  const imagen = (u, f) => { const i = new Image(); i.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 1, 1); x.getImageData(0, 0, 1, 1); f(i); } catch (e) { /* sin textura */ } }; i.src = u; };
  { const i = new Image(); i.onload = () => { LOGO_M.map = tela(256, 256, x => x.drawImage(i, 0, 0, 256, 256)); LOGO_M.color.set('#fff'); LOGO_M.opacity = 1; LOGO_M.needsUpdate = true; }; i.src = LOGO; }

  const luces = E.children.length; // lo que venga después es escenografía
  const junta = g => { E.children.slice(luces).filter(o => o !== jardin && o !== puesto).forEach(o => g.add(o)); E.add(g); };

  /* ---------- Suelo ---------- */
  const pasto = tela(512, 512, (x, w) => {
    x.fillStyle = '#86c653'; x.fillRect(0, 0, w, w);
    for (let i = 0; i < 520; i++) {
      const px = az(w), py = az(w), r = az(7, 15); x.fillStyle = ['#92d05c', '#7cbd4b', '#9ad765', '#80c14e'][i % 4];
      for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { if (px + dx < -20 || px + dx > w + 20 || py + dy < -20 || py + dy > w + 20) continue;
        x.save(); x.translate(px + dx, py + dy); x.rotate(i); for (let k = 0; k < 3; k++) { x.rotate(Math.PI * 2 / 3); x.beginPath(); x.ellipse(0, -r * .5, r * .42, r * .5, 0, 0, 7); x.fill(); } x.restore(); }
    }
  });
  pasto.wrapS = pasto.wrapT = T.RepeatWrapping; pasto.repeat.set(38, 38);
  const suelo = M(E, new T.PlaneGeometry(160, 160), new T.MeshStandardMaterial({ map: pasto, roughness: .95 }), 0, 0, 0, { r: [-Math.PI / 2, 0, 0], s: false });

  const enCamino = (x, z) => (x / 4.35) ** 2 + ((z + .1) / 2.55) ** 2 < 1 || (x > 1.2 && Math.abs(z - (1.2 + (x - 1.2) * .42)) < .72 && x < 15);
  const piedras = [];
  for (let i = -14; i < 36; i++) for (let j = -9; j < 20; j++) {
    const x = i * .47 + (j % 2 ? .23 : 0) + az(-.05, .05), z = j * .41 + az(-.05, .05);
    if (enCamino(x, z)) piedras.push([x, z]);
  }
  const instancias = (geo, m, n, f, o = {}) => {
    const k = new T.InstancedMesh(geo, m, n), d = new T.Object3D(), c = new T.Color();
    for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); f(d, i, c); d.updateMatrix(); k.setMatrixAt(i, d.matrix); k.setColorAt(i, c); }
    k.castShadow = o.s !== false; k.receiveShadow = true; k.frustumCulled = false; (o.p || E).add(k); return k;
  };
  instancias(cil(.42, .46, .03, 14), mat('#ffffff', { roughness: 1 }), piedras.length, (d, i, c) => { d.position.set(piedras[i][0], .008, piedras[i][1]); c.set('#cfae7c'); }, { s: false });
  instancias(cil(.215, .25, .07, 7), mat('#ffffff', { roughness: .9 }), piedras.length, (d, i, c) => {
    d.position.set(piedras[i][0], .035, piedras[i][1]); d.rotation.y = az(6); d.scale.set(az(.88, 1.08), 1, az(.82, 1)); c.set(['#e6cfa6', '#dcc094', '#efdcb8', '#d9b98c', '#e8c9ae'][i % 5]);
  });

  /* ---------- Árboles, arbustos y flores ---------- */
  const hojaGeo = (() => {
    const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.34, -.02, .36, -.42, 0, -.72); s.bezierCurveTo(-.36, -.42, -.34, -.02, 0, 0);
    const g = new T.ShapeGeometry(s, 7), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .09 - Math.abs(x) * .32 - y * y * .22); }
    g.computeVertexNormals(); return g;
  })();
  const hojas = [];
  const follaje = (cx, cy, cz, r, h, tonos, tam, n) => {
    const oro = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - i / n * 1.55, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * oro;
      hojas.push({ p: [cx + Math.cos(a) * q * r, cy + y * h, cz + Math.sin(a) * q * r], a, y, t: tam * az(.85, 1.2), c: tonos[Math.floor(az(tonos.length))] });
    }
    B(E, tonos[3], cx, cy, cz, r * .93, h * .93, r * .93);
  };
  const VERDE = ['#7ccb4a', '#6cbd42', '#8ed858', '#4d9a37'], OSCURO = ['#58a344', '#4b953d', '#68b34e', '#397a33'], ROSA = ['#f3a9c6', '#e994b6', '#fbc3d7', '#c96f97'];
  const arbol = (x, z, k = 1, t = VERDE) => {
    M(E, cil(.2, .32, 1.1, 12), '#c98a4a', x, .5 * k, z, { e: [k, k, k] });
    for (let i = 0; i < 4; i++) B(E, '#b97a3e', x + Math.cos(i * 1.6 + .5) * .3 * k, .06, z + Math.sin(i * 1.6 + .5) * .3 * k, .16 * k, .1 * k, .16 * k);
    follaje(x, 1.55 * k, z, 1.12 * k, .85 * k, t, .52 * k, 120); follaje(x, 2.25 * k, z, .82 * k, .85 * k, t, .48 * k, 85);
  };
  [[-4.9, -3.3, 1.1], [-3.2, -5.6, 1.15, ROSA], [3.3, -5.7, 1.2, ROSA], [5.1, -3.2, 1.1], [-6.4, -.4, 1.05, ROSA], [6.9, -.6, 1], [-7.4, -4.2, 1.2], [7.6, -4.4, 1.2], [0, -8.3, 1.25], [-5.6, -8, 1.2, OSCURO], [5.8, -8.2, 1.2, OSCURO],
    [-8.2, 3.6, 1.1, OSCURO], [-10.5, -1.4, 1.2], [10.6, -2, 1.2, ROSA], [9.6, 1.6, 1.05], [-3, -11, 1.3], [3.4, -11.5, 1.3], [-10, -8, 1.3], [10.5, -8, 1.3], [-6.2, 7.6, 1], [5.2, 9.4, 1, ROSA], [-11.5, 8, 1.2], [0, -14, 1.3], [-7, -13, 1.3], [7.5, -13.5, 1.3]].forEach(a => arbol(...a));
  const arbusto = (x, z, k = 1, t = OSCURO) => follaje(x, .24 * k, z, .5 * k, .44 * k, t, .27 * k, 62);
  [[-4.65, .9], [-4.3, 1.75, .8], [4.75, .15, .9], [-1.75, -3.35, .8], [1.8, -3.3, .8], [-3.9, 3, .95, VERDE], [-2.6, 3.5, .7], [5.5, 4.4, .9], [1.1, 4, .8, VERDE], [7.5, 2.3, .8, VERDE]].forEach(a => arbusto(...a));
  instancias(hojaGeo, new T.MeshStandardMaterial({ color: '#fff', side: T.DoubleSide, roughness: .8 }), hojas.length, (d, i, c) => {
    const h = hojas[i]; d.position.set(...h.p); d.rotation.order = 'YXZ'; d.rotation.y = Math.PI / 2 - h.a; d.rotation.x = -.95 * Math.max(-.1, h.y) - .28; d.rotation.z = az(-.25, .25); d.scale.setScalar(h.t); c.set(h.c);
  });
  const flores = [];
  for (let i = 0; i < 900 && flores.length < 150; i++) {
    const x = az(-9, 9), z = az(-4, 8); if (enCamino(x, z) || enCamino(x + .4, z) || enCamino(x - .4, z) || enCamino(x, z - .4) || Math.sin(x * 1.7) + Math.cos(z * 1.3 + x) < .35) continue;
    flores.push([x, z, az(.12, .24), ['#ffffff', '#ffffff', '#f7a9c8', '#cfe9f6'][Math.floor(az(4))]]);
  }
  instancias(cil(.012, .012, 1, 5), mat('#ffffff'), flores.length, (d, i, c) => { const f = flores[i]; d.position.set(f[0], f[2] / 2, f[1]); d.scale.y = f[2]; c.set('#5b9a3c'); }, { s: false });
  instancias(bola, mat('#ffffff'), flores.length * 5, (d, i, c) => { const f = flores[i / 5 | 0], a = i % 5 * 1.257; d.position.set(f[0] + Math.cos(a) * .06, f[2], f[1] + Math.sin(a) * .06); d.scale.set(.045, .016, .045); c.set(f[3]); });
  instancias(bola, mat('#ffffff'), flores.length, (d, i, c) => { const f = flores[i]; d.position.set(f[0], f[2] + .01, f[1]); d.scale.set(.032, .026, .032); c.set('#f5c518'); }, { s: false });

  /* ---------- La casita ---------- */
  const MAD = '#8a4f2f', MAD2 = '#a9683d', MAD3 = '#c98d56', CREMA = '#fff1da';
  const casa = G(0, 0, -4.1); E.add(casa);
  const casaM = new T.MeshStandardMaterial({ color: CREMA, roughness: .72 }); let tejas = null; M(casa, caja(3.5, 1.9, 1.8, .1), casaM, 0, .95, 0);
  M(casa, caja(3.62, .3, 1.92, .08), '#c9a78a', 0, .13, 0);
  [-1.72, 1.72].forEach(x => M(casa, caja(.16, 1.9, .16, .04), MAD2, x, .97, .88));
  const incl = .72, faldon = 1.62;
  [1, -1].forEach(s => M(casa, caja(3.95, .12, faldon, .04), '#a8577f', 0, 2.42, s * .6, { r: [s * incl, 0, 0] }));
  { const f = 7, n = 12; tejas = instancias(memo('teja', () => { const g = new T.CylinderGeometry(.18, .18, .05, 16); return g; }), mat('#ffffff', { roughness: .6 }), f * n, (d, i, c) => {
      const k = i / n | 0, j = i % n, u = .12 + k * .225; d.rotation.x = incl + .06; d.position.set(-1.86 + j * .325 + (k % 2 ? .16 : 0), 3 - Math.sin(incl) * u + .03, Math.cos(incl) * u + .06); d.scale.set(1.02, 1, 1.25); c.set(['#e19abd', '#d98cb0', '#e8aac8'][(i * 7 + k) % 3]);
    }, { p: casa }); }
  M(casa, cap(.1, 3.85), '#b9668f', 0, 3.02, 0, { r: [0, 0, Math.PI / 2] });
  M(casa, caja(.42, .8, .42, .06), '#d9b492', 1.15, 3.02, -.35); M(casa, caja(.54, .14, .54, .05), '#b98a66', 1.15, 3.44, -.35);
  [-1.05, 1.05].forEach(x => { M(casa, caja(.72, .72, .1, .05), MAD2, x, 1.22, .9); M(casa, caja(.56, .56, .06, .03), brillo, x, 1.22, .94); M(casa, caja(.05, .56, .06, .02), MAD2, x, 1.22, .97); M(casa, caja(.56, .05, .06, .02), MAD2, x, 1.22, .97); });
  M(casa, caja(.78, 1.35, .12, .06), MAD, 0, .72, .9); M(casa, cil(.13, .13, .06), brillo, 0, 1.1, .96, { r: [Math.PI / 2, 0, 0] }); B(casa, '#f5c518', .25, .68, .99, .045);
  const colorea = (t, m) => { casaM.color.set(m || CREMA); const c = new T.Color(), cs = ['#e19abd', '#d98cb0', '#e8aac8']; for (let i = 0; i < 84; i++) { const q = (i * 7 + (i / 12 | 0)) % 3; if (t) c.set(t).offsetHSL(0, 0, [0, -.035, .035][q]); else c.set(cs[q]); tejas.setColorAt(i, c); } tejas.instanceColor.needsUpdate = true; };
  let nombre = '';
  const letrero = new T.MeshStandardMaterial({ color: '#fff', roughness: .8 });
  M(casa, caja(2.75, .62, .12, .1), MAD, 0, 2.5, 1.28, { r: [-.12, 0, 0] });
  M(casa, new T.PlaneGeometry(2.58, .47), letrero, 0, 2.5, 1.355, { r: [-.12, 0, 0], s: false });
  const rotula = s => { if (s === nombre) return; nombre = s; letrero.map = tela(1024, 187, (x, w, h) => { x.fillStyle = '#fff4df'; x.fillRect(0, 0, w, h); x.fillStyle = '#8c3f66'; x.textAlign = 'center'; x.textBaseline = 'middle'; letra(x, s, 110, w - 90); x.fillText(s, w / 2, h / 2 + 6); }); letrero.needsUpdate = true; };

  junta(jardin);

  /* ---------- Libreros por género ---------- */
  const PUESTO = { romance: [-2.16, -1.75, .1], misterio: [-.72, -1.95, .03], romantasy: [.72, -1.95, -.03], cozy: [2.16, -1.75, -.1], gotico: [-3.42, -.95, .62], historica: [3.42, -.95, -.62], romcom: [-4.28, .3, 1.12], fantasia: [4.28, .3, -1.12] };
  // Portada real de cada cita. La secreta lleva solo a su Patito, sin el nombre del género. Sin género, va en blanco.
  const cubiertas = {}, BLANCA = '#f6e8cf';
  const cubierta = (k, secreta) => { const q = k + (secreta ? '?' : ''); if (cubiertas[q]) return cubiertas[q]; const m = cubiertas[q] = new T.MeshStandardMaterial({ color: PORTADAS[k] || BLANCA, roughness: .75 });
    if (!k) { m.color.set('#fff'); m.map = tela(300, 450, (x, w, h) => { x.fillStyle = BLANCA; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a77a'; x.lineWidth = 5; x.strokeRect(18, 18, w - 36, h - 36); x.setLineDash([16, 13]); x.beginPath(); x.ellipse(w / 2, h / 2, 88, 112, 0, 0, 7); x.stroke(); }); return m; }
    imagen(`portadas/${secreta ? 'patito-' : ''}${k}.webp`, i => { m.map = secreta ? tela(300, 450, (x, w, h) => { x.fillStyle = PORTADAS[k]; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff8'; x.lineWidth = 5; x.strokeRect(18, 18, w - 36, h - 36); x.drawImage(i, 25, 100, 250, 250); }) : tela(400, 600, (x, w, h) => x.drawImage(i, 0, 0, w, h)); m.color.set('#fff'); m.needsUpdate = true; }); return m; };
  const VITRINA_E = [1.98, 0, -.5, -.2], LECTOR = '#3b4050';
  const libro3 = (k, secreta) => { const g = G(), c = PORTADAS[k] || BLANCA;
    if (k === 'ebook') { M(g, caja(.37, .54, .035, .016), LECTOR, 0, .27, 0); const p = M(g, new T.PlaneGeometry(.32, .455), cubierta(k, secreta), 0, .29, .0185, { s: false }); p.material.emissive = p.material.emissive || new T.Color(); M(g, caja(.05, .012, .006, .003), '#aeb6c8', 0, .036, .017, { s: false }); return g; }
    M(g, caja(.345, .515, .08, .014), c, 0, .2575, 0); M(g, caja(.335, .5, .062, .008), '#fff6e3', .008, .2575, 0); M(g, new T.PlaneGeometry(.333, .5), cubierta(k, secreta), 0, .2575, .0415, { s: false }); return g; };
  const libreros = {};
  for (const k in PUESTO) {
    const [x, z, r] = PUESTO[k], g = G(x, 0, z, r); E.add(g);
    M(g, caja(1.3, 1.5, .08, .03), '#74402a', 0, .8, -.2);
    [-.63, .63].forEach(q => M(g, caja(.1, 1.56, .52, .04), MAD, q, .78, 0));
    [.1, .76, 1.44].forEach(y => M(g, caja(1.3, .09, .52, .035), MAD2, 0, y, 0));
    M(g, caja(1.36, .1, .58, .04), MAD, 0, 1.55, 0);
    M(g, caja(1.16, .34, .09, .06), GENEROS[k].c, 0, 1.76, .16);
    const t = tela(512, 140, (c, w, h) => { c.fillStyle = GENEROS[k].c; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6e6'; c.textAlign = 'center'; c.textBaseline = 'middle'; letra(c, GENEROS[k].n, 88, w - 40); c.fillText(GENEROS[k].n, w / 2, h / 2 + 5); });
    M(g, new T.PlaneGeometry(1.08, .27), new T.MeshStandardMaterial({ map: t, roughness: .8 }), 0, 1.76, .212, { s: false });
    const lib = G(); g.add(lib);
    const toque = new T.Mesh(new T.BoxGeometry(1.4, 2, .8), new T.MeshBasicMaterial({ visible: false })); toque.position.y = 1; toque.genero = k; g.add(toque);
    // un detalle en la esquina de cada librero
    const d = G(.42, .145, .06); g.add(d);
    if (k === 'romance') { M(d, cil(.075, .055, .13), CREMA, 0, .065, 0); for (let i = 0; i < 5; i++) B(d, i % 2 ? '#f7a9c8' : '#fff', Math.cos(i * 1.26) * .06, .2 + i % 2 * .04, Math.sin(i * 1.26) * .06, .045); }
    else if (k === 'cozy') { B(d, '#f08a36', 0, .09, 0, .12, .09, .12); M(d, cil(.015, .02, .07), '#5b7a3c', 0, .19, 0); }
    else if (k === 'romantasy') { M(d, cil(.06, .08, .06), '#f5c518', 0, .03, 0); B(d, mat('#b9a1f0', { roughness: .15 }), 0, .16, 0, .11); }
    else if (k === 'romcom') { for (let i = 0; i < 8; i++) M(d, caja(.05, .15, .012, .004), i % 2 ? '#fff' : '#e0487e', Math.sin(i * .785) * .07, .075, Math.cos(i * .785) * .07, { r: [0, i * .785, 0] }); for (let i = 0; i < 9; i++) B(d, i % 3 ? '#fff3c9' : '#ffe08a', Math.cos(i * 2.4) * .05, .17 + i % 3 * .025, Math.sin(i * 2.4) * .05, .034); }
    else if (k === 'fantasia') { M(d, cil(.1, .12, .06, 10), '#9aa38f', 0, .03, 0); B(d, '#aab39f', 0, .08, 0, .09, .05, .09); M(d, caja(.03, .22, .012, .004), '#dfe6ee', 0, .2, 0); M(d, caja(.11, .022, .025, .006), '#f5c518', 0, .3, 0); M(d, cil(.012, .012, .07, 8), '#8a4f2f', 0, .345, 0); B(d, '#e0487e', 0, .39, 0, .02); }
    else if (k === 'gotico') { M(d, cil(.07, .08, .03), '#3a2a33', 0, .015, 0); M(d, cil(.04, .045, .17), '#8f2f45', 0, .11, 0); B(d, brillo, 0, .235, 0, .02, .035, .02); }
    else { M(d, cil(.06, .08, .03), MAD2, 0, .015, 0); B(d, '#6fb7d6', 0, .16, 0, .1); M(d, aro(.125, .012), '#f5c518', 0, .16, 0, { r: [0, 0, .4] }); }
    libreros[k] = { g, lib, toque, firma: '' };
  }
  // La vitrina de e-books: una mesita inclinada con lectores encendidos
  {
    const g = G(...VITRINA_E); g.scale.setScalar(.76); E.add(g); const c = GENEROS.ebook.c; g.rotation.y = VITRINA_E[3];
    M(g, caja(1.12, .1, .6, .04), MAD, 0, .06, 0); M(g, caja(1.02, .5, .5, .05), '#fff4df', 0, .34, 0); M(g, caja(1.14, .08, .62, .035), MAD2, 0, .61, 0);
    M(g, caja(1.06, .92, .07, .035), MAD2, 0, 1.06, -.22, { r: [-.14, 0, 0] });
    M(g, caja(.92, .29, .09, .06), c, 0, 1.66, -.26); M(g, new T.PlaneGeometry(.84, .23), new T.MeshStandardMaterial({ roughness: .8, map: tela(512, 140, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#fff6e6'; x.textAlign = 'center'; x.textBaseline = 'middle'; letra(x, 'E-books', 92, w - 40); x.fillText('E-books', w / 2, h / 2 + 5); }) }), 0, 1.66, -.212, { s: false });
    M(g, new T.PlaneGeometry(.22, .22), LOGO_M, 0, .36, .256, { s: false });
    const lib = G(); g.add(lib); const toque = new T.Mesh(new T.BoxGeometry(1.2, 1.8, .7), new T.MeshBasicMaterial({ visible: false })); toque.position.y = .95; toque.genero = 'ebook'; g.add(toque);
    libreros.ebook = { g, lib, toque, firma: '', lugar: i => V(-.33 + i % 3 * .33, i < 3 ? 1.1 : .66, i < 3 ? -.165 : -.095), escala: .78 };
  }
  const lugar = i => V(-.385 + i % 3 * .385, i < 3 ? .805 : .145, .06);

  /* ---------- Mostrador, pizarra y detalles fijos ---------- */
  const mesa = G(0, 0, .75); E.add(mesa);
  M(mesa, caja(1.75, .1, .95, .045), MAD3, 0, .72, 0); M(mesa, caja(1.6, .5, .8, .05), MAD2, 0, .44, 0); M(mesa, caja(1.68, .12, .88, .04), MAD, 0, .08, 0);
  [-.4, .4].forEach(x => { M(mesa, caja(.66, .34, .04, .03), MAD3, x, .44, .41); B(mesa, '#f5c518', x, .44, .45, .035); });
  M(mesa, caja(.9, .012, .97, .005), '#fff1f5', 0, .775, 0, { s: false }); [-.36, 0, .36].forEach(x => M(mesa, caja(.07, .014, .975, .005), '#e7a5c2', x, .776, 0, { s: false }));
  M(mesa, caja(.9, .16, .012, .005), '#fff1f5', 0, .7, .485, { s: false });
  const TAPA = .785;
  const piz = G(-2.35, 0, 1.55, .35); E.add(piz);
  [1, -1].forEach(s => M(piz, caja(.72, .98, .06, .03), MAD, 0, .48, s * .14, { r: [-s * .22, 0, 0] }));
  M(piz, new T.PlaneGeometry(.58, .8), new T.MeshStandardMaterial({ roughness: .95, map: tela(290, 400, (x, w, h) => { x.fillStyle = '#3d4640'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff6e6'; x.textAlign = 'center'; ['Citas', 'a ciegas', 'con libros'].forEach((s, i) => { letra(x, s, 62, w - 30); x.fillText(s, w / 2, 105 + i * 78); }); x.fillStyle = '#f3a9c6'; x.translate(w / 2 - 28, 295); x.scale(2.4, 2.4); x.fill(new Path2D(CORAZON)); }) }), 0, .49, .178, { r: [-.22, 0, 0], s: false });
  const tronco = (x, z, h) => { M(E, cil(.13, .15, h, 14), '#b9783f', x, h / 2, z); M(E, cil(.115, .115, .02, 14), '#f0cf98', x, h + .005, z); };
  tronco(-3.35, 2.25, .42); tronco(-3.62, 2.1, .3); tronco(3.35, 1.05, .34);
  const maceta = (p, x, z, k, cs) => { const g = G(x, 0, z); g.scale.setScalar(k); p.add(g); M(g, cil(.2, .15, .3), '#d98a5e', 0, .15, 0); M(g, cil(.225, .225, .07), '#e69c70', 0, .29, 0); B(g, '#5d9a45', 0, .38, 0, .22, .16, .22); for (let i = 0; i < 9; i++) B(g, cs[i % cs.length], Math.cos(i * 2.4) * .15, .47 + (i % 3) * .035, Math.sin(i * 2.4) * .15, .055); return g; };
  maceta(E, 3.05, .35, 1, ['#fff', '#f7a9c8']); maceta(E, -3.1, .55, 1.05, ['#f5c518', '#fff']); maceta(E, -1.2, 2.05, .8, ['#a8d5e8', '#fff']);
  const pila = G(-.62, TAPA, .5 + .55, .3); E.add(pila); [['#2b6f92', .3], ['#e0a030', .27], ['#c2557f', .28]].forEach(([c, w], i) => { M(pila, caja(w, .07, .22, .02), c, 0, .035 + i * .07, 0, { r: [0, i * .35, 0] }); });

  /* ---------- Decoración que se compra ---------- */
  const DECOS = {
    banderines: g => { const t = new T.Shape(); t.moveTo(-.14, 0); t.lineTo(.14, 0); t.lineTo(0, -.3); const ge = new T.ExtrudeGeometry(t, { depth: .015, bevelEnabled: false });
      [-1, 1].forEach(s => { const a = V(s * 1.75, 2.15, -3), b = V(s * 4.15, 2.45, -1.9), m = a.clone().lerp(b, .5); m.y -= .45; M(g, cil(.045, .06, 2.5, 10), MAD3, b.x, 1.25, b.z); B(g, '#f5c518', b.x, 2.53, b.z, .08);
        const cur = new T.QuadraticBezierCurve3(a, m, b); M(g, new T.TubeGeometry(cur, 30, .014, 6), CREMA); for (let i = 0; i < 8; i++) { const p = cur.getPoint((i + .5) / 8); M(g, ge, ['#e19abd', '#fff1da', '#a8d5e8', '#f7d558'][i % 4], p.x, p.y, p.z, { r: [.1, -s * .4, (i - 3.5) * .05 * s] }); } }); },
    farol: g => { g.position.set(3.95, 0, 1.0); const c = '#5f7d55'; M(g, cil(.2, .26, .2, 10), c, 0, .1, 0); M(g, cil(.06, .085, 1.9, 10), c, 0, 1.1, 0); M(g, cil(.17, .09, .14, 8), c, 0, 2.1, 0); M(g, cil(.22, .14, .4, 6), brillo, 0, 2.36, 0); M(g, cono(.32, .26, 6), c, 0, 2.7, 0); B(g, c, 0, 2.87, 0, .05); },
    mesita: g => { g.position.set(-2.1, 0, 3.05); g.rotation.y = 2.8; M(g, cil(.42, .42, .06, 28), MAD2, 0, .5, 0); M(g, cil(.31, .31, .012, 28), '#fffaf0', 0, .537, 0); M(g, cil(.05, .07, .46), MAD, 0, .25, 0); M(g, cil(.22, .26, .06), MAD, 0, .04, 0);
      M(g, cil(.085, .07, .13), '#a8d5e8', .1, .61, .05); M(g, aro(.045, .015), '#a8d5e8', .2, .61, .05); M(g, cil(.075, .075, .01), '#a5622f', .1, .672, .05);
      M(g, caja(.24, .05, .18, .015), '#c2557f', -.14, .57, -.04, { r: [0, .5, 0] });
      const s = G(.85, 0, .1, -1.3); g.add(s); M(s, caja(.48, .08, .46, .035), MAD2, 0, .38, 0); M(s, caja(.42, .06, .4, .03), '#8fbf6f', 0, .44, 0); [[-.19, -.18], [.19, -.18], [-.19, .18], [.19, .18]].forEach(([x, z]) => M(s, caja(.06, .38, .06, .02), MAD, x, .19, z)); M(s, caja(.48, .2, .06, .03), MAD2, 0, .88, -.2); [-.19, .19].forEach(x => M(s, caja(.06, .6, .06, .02), MAD, x, .65, -.2)); },
    luces: g => { const col = [[-3.9, 3.1, -1.2], [-1.75, 3.35, -3.5], [1.75, 3.35, -3.5], [3.9, 3.1, -1.2]].map(p => V(...p)); [col[0], col[3]].forEach(p => M(g, cil(.05, .07, 3.1, 10), MAD2, p.x, 1.55, p.z));
      for (let i = 0; i < 3; i++) { const m = col[i].clone().lerp(col[i + 1], .5); m.y -= i === 1 ? .3 : .7; const cur = new T.QuadraticBezierCurve3(col[i], m, col[i + 1]); M(g, new T.TubeGeometry(cur, 20, .013, 6), '#5b3a2a'); for (let j = 1; j < 7; j++) { const p = cur.getPoint(j / 7); B(g, brillo, p.x, p.y - .08, p.z, .07, .09, .07, { s: false }); } } },
    estanque: g => { g.position.set(3.0, 0, 4.35); g.scale.set(.95, 1, .95); const agua = tela(256, 256, (x, w) => { x.fillStyle = '#55c3d3'; x.fillRect(0, 0, w, w); x.strokeStyle = '#a5e6e8'; x.lineWidth = 3; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(az(w), az(w), az(10, 30), az(8, 20), az(3), 0, 7); x.stroke(); } });
      M(g, cil(1.05, 1.05, .04, 32), new T.MeshStandardMaterial({ map: agua, roughness: .15 }), 0, .03, 0, { s: false });
      for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283; B(g, ['#a59a8d', '#b8ac9d', '#93897e'][i % 3], Math.cos(a) * 1.12, .07, Math.sin(a) * 1.12, az(.17, .24), az(.12, .2), az(.16, .22)); }
      [[-.4, .2, .24], [.35, -.35, .2], [.3, .4, .17]].forEach(([x, z, r], i) => { M(g, new T.CylinderGeometry(r, r, .025, 20, 1, false, i, 5.7), '#6fb04c', x, .065, z); if (i < 2) for (let k = 0; k < 6; k++) B(g, k % 2 ? '#fbc3d7' : '#f3a9c6', x + Math.cos(k) * .05, .12, z + Math.sin(k) * .05, .04, .07, .04); }); },
    gato: g => { g.position.set(-3.45, 0, 1.3); g.rotation.y = .5; M(g, cil(.42, .45, .13, 24), '#d28dae', 0, .08, 0); B(g, '#e9a3c2', 0, .15, 0, .38, .07, .38); const c = '#eda55d'; g.cuerpo = B(g, c, .05, .28, -.02, .28, .19, .22); B(g, c, -.2, .3, .12, .17, .15, .15);
      [-.09, .09].forEach(q => { M(g, cono(.06, .12, 4), c, -.2 + q, .46, .1); M(g, aro(.032, .009, Math.PI), '#5b3524', -.2 + q * .8, .31, .262, { r: [0, 0, Math.PI], s: false }); }); B(g, '#c2557f', -.2, .275, .268, .018); [-.06, .06, .18].forEach(x => M(g, aro(.185, .02, 2), '#cc7d38', x, .28, -.02, { r: [0, Math.PI / 2, 0], s: false })); M(g, tubo([V(.28, .24, -.1), V(.36, .22, .12), V(.18, .22, .28), V(-.02, .21, .3)], .05), c); },
    buzon: g => { M(g, cil(.05, .06, .85), MAD2, 0, .42, 0); M(g, caja(.34, .3, .5, .06), '#d95763', 0, .98, 0); M(g, cil(.17, .17, .5, 24), '#d95763', 0, 1.08, 0, { r: [Math.PI / 2, 0, 0] }); M(g, caja(.2, .025, .02, .008), NEG, 0, 1.06, .252, { s: false }); M(g, caja(.16, .11, .012, .004), '#fff6e6', .02, 1.0, .27, { r: [.15, 0, .15] }); M(g, caja(.02, .2, .04, .008), '#f5c518', .185, 1.2, -.05); M(g, caja(.02, .08, .12, .008), '#f5c518', .185, 1.28, 0); },
    banca: g => { [-.52, .52].forEach(x => { M(g, caja(.07, .42, .42, .02), '#5f7d55', x, .21, 0); M(g, caja(.07, .55, .07, .02), '#5f7d55', x, .66, -.19, { r: [-.16, 0, 0] }); }); [-.13, 0, .13].forEach(z => M(g, caja(1.24, .05, .11, .02), MAD3, 0, .44, z)); [.62, .77, .9].forEach((y, i) => M(g, caja(1.24, .1, .04, .015), MAD3, 0, y, -.19 - i * .022, { r: [-.16, 0, 0] })); M(g, caja(.3, .26, .1, .05), '#f3a9c6', -.38, .61, -.08, { r: [-.25, .1, .1] }); [['#2b6f92', 0], ['#f5c518', .055], ['#c2557f', .11]].forEach(([c, y], i) => M(g, caja(.26, .05, .19, .015), c, .33, .495 + y, .02, { r: [0, i * .3, 0] })); },
    flores: g => { M(g, caja(1, .32, .56, .04), '#8fcbab', 0, .5, 0); M(g, caja(1.06, .06, .62, .02), '#fff6e6', 0, .66, 0); [-.32, .32].forEach(x => [-.3, .3].forEach(z => { M(g, aro(.17, .025), MAD, x, .19, z); [0, 1.05, 2.1].forEach(a => M(g, cil(.012, .012, .33, 6), MAD, x, .19, z, { r: [0, 0, a] })); B(g, '#f5c518', x, .19, z, .035); })); [-.46, .46].forEach(x => M(g, cil(.02, .02, 1.05, 8), MAD2, x, 1.15, -.2)); for (let i = 0; i < 6; i++) M(g, caja(.19, .035, .62, .015), i % 2 ? '#fff6e6' : '#f3a9c6', -.475 + i * .19, 1.68, -.02, { r: [.25, 0, 0] });
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = -.38 + i * .19, z = -.12 + j * .24, c = ['#e0487e', '#f5c518', '#b79adf', '#fff', '#f4a87c'][(i + j * 2) % 5]; B(g, '#5d9a45', x, .73, z, .09, .1, .09); for (let k = 0; k < 4; k++) B(g, c, x + Math.cos(k * 1.57) * .05, .85 + k % 2 * .03, z + Math.sin(k * 1.57) * .05, .045); } },
    bici: g => { const c = '#6fb7d6'; [-.42, .42].forEach(x => { M(g, aro(.29, .025), NEG, x, .31, 0); for (let i = 0; i < 4; i++) M(g, cil(.005, .005, .56, 4), '#dfe6ee', x, .31, 0, { r: [0, 0, i * .785], s: false }); B(g, '#f5c518', x, .31, 0, .03); });
      const t = (...p) => M(g, tubo(p.map(q => V(...q)), .022), c); t([-.42, .31, 0], [-.2, .72, 0]); t([-.42, .31, 0], [-.02, .3, 0]); t([-.02, .3, 0], [-.22, .78, 0]); t([-.2, .72, 0], [.3, .74, 0]); t([-.02, .3, 0], [.32, .7, 0]); t([.42, .31, 0], [.28, .92, 0]); M(g, tubo([V(.28, .92, -.2), V(.22, .96, 0), V(.28, .92, .2)], .018), MAD); B(g, MAD, -.23, .82, 0, .13, .04, .07); M(g, caja(.26, .2, .34, .03), '#c98d56', .52, .76, 0); [['#c2557f', -.1], ['#2b6f92', -.02], ['#f5c518', .07]].forEach(([k, z], i) => M(g, caja(.17, .26, .055, .01), k, .52, .86 + i % 2 * .03, z, { r: [0, 0, .08 * i] })); },
    hongos: g => { [[0, 0, 1, '#e0574f'], [.38, .12, .62, '#e79ab9'], [-.34, .16, .5, '#e8a04a'], [.1, .36, .36, '#e0574f']].forEach(([x, z, k, c]) => { const h = G(x, 0, z); h.scale.setScalar(k); g.add(h); M(h, cil(.12, .17, .6), '#fff3df', 0, .3, 0); M(h, new T.SphereGeometry(.4, 28, 14, 0, 6.3, 0, 1.6), c, 0, .55, 0, { e: [1, .85, 1] }); M(h, cil(.37, .3, .05, 28), brillo, 0, .53, 0, { s: false }); for (let i = 0; i < 8; i++) { const a = i * 2.4, q = .12 + i % 3 * .11; B(h, '#fffaf0', Math.cos(a) * q, .55 + Math.sqrt(.16 - q * q) * .85, Math.sin(a) * q, .045, .025, .045); } }); for (let i = 0; i < 9; i++) M(g, cono(.03, .16, 5), '#6fae55', Math.cos(i * 2.4) * .5, .08, .1 + Math.sin(i * 2.4) * .32); },
    farolitos: g => [-1, 1].forEach(s => { const a = V(s * 2.5, 2.75, -1.5), b = V(s * 4.75, 2.75, .9), m = a.clone().lerp(b, .5); m.y -= .3; M(g, cil(.045, .06, 2.8, 10), MAD3, b.x, 1.4, b.z); B(g, '#f5c518', b.x, 2.84, b.z, .07); const cur = new T.QuadraticBezierCurve3(a, m, b); M(g, new T.TubeGeometry(cur, 20, .012, 6), '#5b3a2a'); ['#f3a9c6', '#fff1da', '#a8d5e8', '#f7c86a'].forEach((c, i) => { const p = cur.getPoint(.14 + i * .24), l = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .35, roughness: .8 }), k = i % 2 ? .15 : .19; M(g, cil(.006, .006, .12, 4), '#5b3a2a', p.x, p.y - .06, p.z); B(g, l, p.x, p.y - .12 - k, p.z, k, k * .92, k); [1, -1].forEach(q => M(g, cil(.05, .05, .03, 12), MAD2, p.x, p.y - .12 - k + q * k * .9, p.z)); [-.5, 0, .5].forEach(q => M(g, aro(k * Math.sqrt(1 - q * q) * 1.01, .005), c, p.x, p.y - .12 - k + q * k * .92, p.z, { r: [1.57, 0, 0], s: false })); }); }),
    casita: g => { M(g, cil(.06, .08, .8), MAD2, 0, .4, 0); M(g, caja(.74, .62, .44, .04), '#8fc7d8', 0, 1.08, 0); M(g, caja(.62, .48, .1, .02), '#5a3a2c', 0, 1.07, .19); [1, -1].forEach(s => M(g, caja(.56, .06, .6, .02), '#d95763', s * .21, 1.52, 0, { r: [0, 0, s * -.7] })); [['#c2557f', .3], ['#f5c518', .34], ['#2b6f92', .27], ['#8fbf6f', .33], ['#7a5a9e', .3], ['#f4a87c', .35]].forEach(([c, h], i) => M(g, caja(.075, h, .14, .012), c, -.22 + i * .085, .84 + h / 2, .19, { r: [0, 0, i === 5 ? .16 : 0] })); M(g, caja(.03, .5, .03, .01), '#fff6e6', .0, 1.07, .25); [.31, -.31].forEach(x => M(g, caja(.04, .54, .06, .01), '#fff6e6', x, 1.07, .23)); [.8, 1.34].forEach(y => M(g, caja(.66, .04, .06, .01), '#fff6e6', 0, y, .23)); B(g, '#f3a9c6', 0, 1.5, .24, .05, .05, .02); for (let i = 0; i < 6; i++) B(g, i % 2 ? '#5d9a45' : '#f7a9c8', Math.cos(i * 1.047) * .16, .06, Math.sin(i * 1.047) * .16, .08); },
    telescopio: g => { [0, 2.09, 4.19].forEach(a => M(g, cap(.028, .95), MAD2, Math.sin(a) * .22, .5, Math.cos(a) * .22, { r: [-Math.cos(a) * .42, 0, Math.sin(a) * .42] })); B(g, '#f5c02f', 0, 1.02, 0, .09); const t = G(0, 1.16, 0); t.rotation.set(.95, .5, 0, 'YXZ'); g.add(t); M(t, cil(.13, .13, .55, 24), '#4d5f9a', 0, .18, 0); M(t, cil(.1, .1, .4, 24), '#6b80c4', 0, -.25, 0); M(t, cil(.155, .155, .08, 24), '#f5c02f', 0, .47, 0); M(t, cil(.115, .115, .05, 24), '#f5c02f', 0, -.08, 0); M(t, cil(.06, .075, .1, 20), '#f5c02f', 0, -.49, 0); M(t, cil(.13, .13, .02, 24), '#bfe6f5', 0, .505, 0); for (let i = 0; i < 6; i++) B(t, '#ffe9a8', Math.cos(i * 2.1) * .125, i * .08, Math.sin(i * 2.1) * .125, .018); },
    voladores: g => { [[-3.3, 2.65, -.9, '#c2557f'], [-1.9, 3.0, -1.4, '#2b6f92'], [2.0, 2.95, -1.3, '#7a5a9e'], [3.35, 2.6, -.8, '#e0a030'], [-3.9, 2.05, .6, '#8fbf6f'], [3.95, 2.0, .7, '#d95763']].forEach(([x, y, z, c], i) => { const l = G(x, y, z); l.rotation.set(.75, x * -.12, x > 0 ? .15 : -.15); g.add(l); l.y0 = y; l.alas = [-1, 1].map(s => { const a = G(); l.add(a); M(a, caja(.24, .32, .02, .006), c, s * .12, 0, 0); M(a, caja(.21, .28, .03, .008), '#fffaf0', s * .11, 0, .02); return a; }); B(l, brillo, 0, -.32, 0, .03, .03, .03, { s: false }); B(l, brillo, .14, -.42, -.05, .02, .02, .02, { s: false }); }); },
    columpio: g => { [-.62, .62].forEach(x => { [-.3, .3].forEach(z => M(g, cap(.045, 1.75), MAD3, x, .92, z, { r: [z > 0 ? -.3 : .3, 0, 0] })); }); M(g, cap(.05, 1.35), MAD3, 0, 1.8, 0, { r: [0, 0, 1.57] }); for (let i = 0; i < 17; i++) { const x = -.66 + i * .083; B(g, i % 2 ? '#5d9a45' : '#7fb85c', x, 1.84 + Math.sin(i * 2) * .03, Math.cos(i * 3) * .05, .075); if (i % 2) B(g, ['#f7a9c8', '#fff', '#f5c518'][i % 3], x, 1.9 + Math.sin(i) * .03, .08, .045); } const v = g.vaiven = G(0, 1.78, 0); g.add(v); [-.32, .32].forEach(x => M(v, cil(.013, .013, 1.25, 6), '#e6cfa6', x, -.62, 0)); M(v, caja(.78, .06, .32, .02), MAD2, 0, -1.25, 0); M(v, caja(.32, .22, .09, .04), '#f3a9c6', -.16, -1.1, -.06, { r: [-.2, 0, .1] }); M(v, caja(.22, .05, .17, .012), '#2b6f92', .18, -1.19, .02, { r: [0, .4, 0] }); },
    tetera: g => { const c = '#f3a9c6'; M(g, cil(.5, .55, .1, 32), MAD3, 0, .05, 0); B(g, c, 0, .52, 0, .5, .43, .48); M(g, cil(.28, .3, .06, 28), '#fff6e6', 0, .93, 0); B(g, c, 0, .96, 0, .25, .1, .25); B(g, '#f5c02f', 0, 1.1, 0, .06); M(g, tubo([V(.42, .42, 0), V(.66, .5, 0), V(.74, .8, 0), V(.88, .9, 0)], .075), c); M(g, aro(.24, .05), c, -.52, .56, 0, { e: [.9, 1.05, 1] }); for (let i = 0; i < 5; i++) { const a = -.8 + i * .4; for (let k = 0; k < 5; k++) B(g, i % 2 ? '#fff' : '#f7d558', Math.sin(a) * .47 + Math.cos(k * 1.257) * .05, .52 + Math.sin(k * 1.257) * .05 + (i % 2) * .1, Math.cos(a) * .47, .032, .032, .02); B(g, i % 2 ? '#f5c02f' : '#fff', Math.sin(a) * .49, .52 + (i % 2) * .1, Math.cos(a) * .49, .025); } [[.95, 1.06, .05], [1.02, 1.2, .07], [.96, 1.37, .09]].forEach(([x, y, q]) => B(g, mat('#ffffff', { transparent: true, opacity: .6 }), x, y, 0, q, q, q, { s: false })); },
    fuente: g => { const p = '#d9cfc2', a = mat('#7ed0df', { roughness: .15 }); M(g, cil(.62, .68, .26, 32), p, 0, .13, 0); M(g, cil(.54, .54, .02, 32), a, 0, .265, 0, { s: false }); M(g, aro(.6, .055), '#e8dfd3', 0, .27, 0, { r: [1.57, 0, 0] }); M(g, cil(.08, .13, .55), p, 0, .5, 0); M(g, cil(.33, .1, .13, 28), p, 0, .78, 0); M(g, cil(.29, .29, .02, 28), a, 0, .845, 0, { s: false }); M(g, cil(.045, .07, .25), p, 0, .95, 0); M(g, cil(.16, .05, .08, 24), p, 0, 1.1, 0); B(g, a, 0, 1.17, 0, .07, .12, .07, { s: false }); const w = mat('#c9f0f5', { transparent: true, opacity: .75, roughness: .1 }); for (let i = 0; i < 6; i++) { const q = i * 1.047; M(g, tubo([V(Math.cos(q) * .3, .85, Math.sin(q) * .3), V(Math.cos(q) * .4, .75, Math.sin(q) * .4), V(Math.cos(q) * .43, .27, Math.sin(q) * .43)], .018), w, 0, 0, 0, { s: false }); } for (let i = 0; i < 9; i++) M(g, cil(.035, .035, .012, 12), '#f5c02f', Math.cos(i * 2.4) * (.2 + i * .03), .282, Math.sin(i * 2.4) * (.2 + i * .03), { s: false }); },
    estatua: g => { const o = mat('#e8b93a', { roughness: .32, metalness: .35 }); M(g, cil(.4, .46, .16, 8), '#cfc4b6', 0, .08, 0); M(g, cil(.32, .36, .3, 8), '#e2d8cb', 0, .3, 0); M(g, cil(.38, .36, .07, 8), '#cfc4b6', 0, .48, 0); const t = G(0, .5, 0); g.add(t); B(t, o, 0, .27, 0, .27, .25, .25); M(t, cono(.1, .2, 12), o, 0, .3, -.27, { r: [-2, 0, 0] }); B(t, o, 0, .68, 0, .28, .27, .27); [[-.04, .28], [.03, .4]].forEach(([x, q]) => B(t, o, x, .95, 0, .03, .08, .03, { r: [0, 0, q] })); B(t, '#c98f22', 0, .62, .28, .1, .03, .09); [-1, 1].forEach(s => { M(t, aro(.09, .012), '#8ed6f5', s * .115, .7, .265, { r: [0, s * .25, 0] }); B(t, '#8a5f14', s * .115, .7, .25, .025, .035, .015); B(t, o, s * .1, .03, .08, .09, .04, .13); }); [-1, 1].forEach(s => { M(t, caja(.17, .24, .02, .006), '#c98f22', s * .083, .32, .3, { r: [-.35, s * -.3, 0] }); M(t, caja(.15, .21, .02, .005), '#fff3c9', s * .08, .325, .316, { r: [-.35, s * -.3, 0] }); B(t, o, s * .23, .33, .15, .08, .15, .08, { r: [-.9, 0, s * .3] }); }); M(g, caja(.36, .14, .02, .008), '#f5c02f', 0, .3, .345); }
  };
  const PUNTOS = { a: [-3.05, 1.15, .45], b: [-3.2, 2.35, .6], c: [-.1, 3.35, .1], d: [.95, 3.1, -.1], e: [3.05, 2.75, -.5], f: [3.15, 1.15, -.45], g: [-4.45, 1.95, .7], h: [4.4, 2.0, -.7] }, GIROS = { columpio: .1, tetera: -.2, mesita: 2.8, estanque: 0, farol: 0, gato: .2, bici: .25 };
  const decos = {};
  junta(puesto);

  /* ---------- Personajes ---------- */
  const NEG = '#33222a', CARA = mat(NEG, { roughness: .3 });
  const rostro = (g, c, o) => { // ojos, mejillas y boca sobre una cabeza de radio c
    const ab = G(), fe = G(); g.add(ab, fe); fe.visible = false; const { x = .15, y = .02, z = .33, col = CARA, k = 1 } = o;
    [-1, 1].forEach(s => { B(ab, col, s * x, y, z, .044 * k, .06 * k, .026, { s: false }); B(ab, '#ffffff', s * x - .014, y + .024 * k, z + .022, .014, .018, .01, { s: false });
      M(fe, aro(.05 * k, .014, Math.PI), col, s * x, y - .015, z + .012, { r: [0, s * .25, 0], s: false });
      if (o.mej !== false) B(g, mat('#f08ca5', { transparent: true, opacity: .75 }), s * (x + .085), y - .1, z - .045, .055, .035, .02, { s: false, r: [0, s * .5, 0] }); });
    return { ab, fe };
  };
  const criatura = (piel, ropa, o = {}) => {
    const g = G(), cu = G(), ca = G(0, .82, 0); g.add(cu); cu.add(ca);
    g.pies = [-1, 1].map(s => { const p = G(s * .12, .16, 0); g.add(p); M(p, cap(.075, .08), o.pie || piel, 0, -.03, 0); B(p, o.pie || piel, 0, -.1, .04, .09, .06, .12); return p; });
    M(cu, memo('torso', () => new T.LatheGeometry([[0, 0], [.2, 0], [.255, .05], [.265, .13], [.235, .28], [.17, .42], [.1, .47], [0, .48]].map(p => new T.Vector2(...p)), 28)), ropa, 0, .16, 0);
    g.brazos = [-1, 1].map(s => { const b = G(s * .19, .54, 0); b.rotation.z = s * .5; cu.add(b); M(b, cap(.06, .16), o.manga || ropa, 0, -.1, 0); B(b, piel, 0, -.23, 0, .062); return b; });
    g.cu = cu; g.ca = ca; return g;
  };
  const oreja = (p, f) => [-1, 1].forEach(s => { const o = G(); o.scale.x = s; p.add(o); f(o); });
  const bufanda = (g, c) => { M(g.cu, aro(.17, .062), c, 0, .6, 0, { r: [Math.PI / 2, 0, 0] }); M(g.cu, caja(.11, .24, .05, .02), c, .1, .47, .2, { r: [-.15, 0, .12] }); };
  const boca = (p, y, z, k = 1) => M(p, aro(.032 * k, .009, Math.PI), CARA, 0, y, z, { r: [0, 0, Math.PI], s: false });
  const SERES = {
    zorro() { const c = '#ea8238', g = criatura(c, '#4a93ad'), h = g.ca; B(h, c, 0, .1, 0, .38, .33, .34); [-1, 1].forEach(s => B(h, '#fff3e2', s * .17, -.02, .12, .2, .17, .2)); B(h, '#fff3e2', 0, -.01, .3, .11, .085, .16); B(h, CARA, 0, .035, .45, .045, .035, .03); boca(h, -.045, .425);
      oreja(h, o => { M(o, cono(.13, .3, 16), c, .24, .43, 0, { e: [1, 1, .6], r: [0, 0, -.22] }); M(o, cono(.075, .19, 16), '#5b2f28', .235, .41, .055, { e: [1, 1, .4], r: [.05, 0, -.22] }); }); g.cara = rostro(h, 0, { x: .165, y: .13, z: .3 }); bufanda(g, '#f5c518');
      M(g.cu, tubo([V(0, .25, -.2), V(.12, .3, -.45), V(.3, .5, -.5)], .1), c); B(g.cu, '#fff3e2', .33, .55, -.5, .12, .16, .12); return g; },
    gata() { const c = '#8f8a9e', g = criatura(c, '#7a5a9e'), h = g.ca; B(h, c, 0, .1, 0, .4, .33, .35); B(h, '#f7eff4', 0, -.01, .22, .19, .13, .16); B(h, '#e07a9c', 0, .055, .375, .03, .02, .02); boca(h, .015, .372);
      oreja(h, o => { M(o, cono(.13, .24, 16), c, .24, .41, 0, { e: [1, 1, .6], r: [0, 0, -.25] }); M(o, cono(.075, .15, 16), '#f0aac0', .235, .39, .055, { e: [1, 1, .4], r: [.05, 0, -.25] }); }); [-.1, 0, .1].forEach(x => B(h, '#6a6578', x, .38 - Math.abs(x) * .3, .16, .025, .07, .06, { r: [-.9, 0, 0] })); g.cara = rostro(h, 0, { x: .17, y: .11, z: .315 });
      M(g.cu, tubo([V(0, .25, -.2), V(.05, .25, -.42), V(.12, .5, -.48), V(.05, .7, -.45)], .045), c); [-1, 1].forEach(s => M(g.cu, cono(.075, .13, 14), '#f3a9c6', s * .075, .585, .185, { r: [0, 0, s * 1.57] })); B(g.cu, '#c2557f', 0, .585, .2, .035); return g; },
    oso() { const c = '#9b6440', g = criatura(c, '#8fbf6f'), h = g.ca; B(h, c, 0, .1, 0, .42, .37, .36); B(h, '#f0d0aa', 0, .0, .28, .17, .13, .13); B(h, CARA, 0, .06, .4, .055, .038, .03); boca(h, -.015, .408); oreja(h, o => { B(o, c, .28, .39, 0, .13, .13, .08); B(o, '#dfa580', .28, .39, .05, .075, .075, .045); }); g.cara = rostro(h, 0, { x: .175, y: .14, z: .32 });
      [-1, 1].forEach(s => { M(g.cu, caja(.05, .4, .03, .012), '#6b4630', s * .1, .4, .215, { r: [-.18, 0, 0] }); B(g.cu, '#f5c518', s * .1, .3, .255, .025); }); g.scale.setScalar(1.1); return g; },
    coneja() { const c = '#fff5ea', g = criatura(c, '#eba0c0'), h = g.ca; B(h, c, 0, .1, 0, .37, .33, .34); B(h, '#e07a9c', 0, .05, .345, .03, .022, .02); boca(h, .005, .335); oreja(h, o => { B(o, c, .15, .62, 0, .085, .3, .065, { r: [0, 0, -.16] }); B(o, '#f6b8ca', .15, .61, .045, .045, .22, .035, { r: [0, 0, -.16] }); }); g.cara = rostro(h, 0, { x: .16, y: .1, z: .305 });
      for (let i = 0; i < 5; i++) B(h, '#a8d5e8', -.27 + Math.cos(i * 1.257) * .06, .3 + Math.sin(i * 1.257) * .06, .2, .042, .042, .03); B(h, '#f5c518', -.27, .3, .225, .032); B(g.cu, '#fff', 0, .28, -.27, .1); M(g.cu, aro(.17, .035), '#fff', 0, .59, 0, { r: [Math.PI / 2, 0, 0] }); return g; },
    buho() { const c = '#8f6a4b', g = criatura(c, c, { pie: '#f29d38' }), h = g.ca; B(g.cu, '#efd9b7', 0, .36, .1, .17, .2, .16); B(h, c, 0, .1, 0, .41, .35, .35); [-1, 1].forEach(s => { B(h, '#f8e8cd', s * .16, .1, .24, .165, .175, .12); M(h, aro(.13, .014), '#d9a31a', s * .165, .11, .36, { r: [0, s * .2, 0] }); }); M(h, cono(.05, .13, 12), '#f29d38', 0, .04, .39, { r: [2.7, 0, 0] });
      oreja(h, o => M(o, cono(.09, .24, 10), '#6d4e36', .27, .42, .02, { r: [0, 0, -.5] })); g.cara = rostro(h, 0, { x: .155, y: .11, z: .345, mej: false }); [-1, 1].forEach(s => M(g.cu, cono(.075, .13, 14), '#a8577f', s * .075, .57, .2, { r: [0, 0, s * 1.57] })); return g; },
    rana() { const c = '#84c257', g = criatura(c, '#f5bd4d'), h = g.ca; B(h, c, 0, .06, 0, .42, .29, .35); B(h, '#e0efb2', 0, -.05, .06, .37, .18, .31); oreja(h, o => { B(o, c, .2, .33, .06, .135); B(o, '#fff', .2, .34, .11, .105); }); g.cara = rostro(h, 0, { x: .2, y: .345, z: .21, k: 1.15, mej: false });
      M(h, aro(.17, .012, Math.PI * .8), CARA, 0, .1, .305, { r: [.15, 0, Math.PI * 1.1], s: false }); [-1, 1].forEach(s => B(h, '#f08ca5', s * .27, .05, .245, .05, .032, .02, { s: false })); bufanda(g, '#2b7da3'); return g; },
    mapache() { const c = '#9da1ad', g = criatura(c, '#c55a55'), h = g.ca; B(h, c, 0, .1, 0, .41, .33, .35); [-1, 1].forEach(s => { B(h, '#484a57', s * .17, .1, .225, .14, .1, .12, { r: [0, 0, s * -.35] }); B(h, '#f4f4f7', s * .17, .23, .21, .12, .045, .1, { r: [0, 0, s * -.2] }); }); B(h, '#f4f4f7', 0, -.01, .26, .14, .1, .14); B(h, CARA, 0, .045, .395, .042, .03, .025); boca(h, -.015, .395); oreja(h, o => { B(o, '#6d7080', .28, .37, 0, .11, .12, .07); B(o, '#eee', .28, .365, .04, .06, .07, .04); });
      g.cara = rostro(h, 0, { x: .165, y: .1, z: .335, col: mat('#fff', { roughness: .3 }) }); g.cara.ab.children.forEach((m, i) => { if (i % 2) { m.material = CARA; m.scale.set(.028, .038, .012); m.position.x = Math.sign(m.position.x) * .162; m.position.y = .1; } });
      [.24, .36, .48].forEach((y, i) => M(g.cu, aro([.262, .243, .205][i], .018), '#ffe6d0', 0, y, 0, { r: [Math.PI / 2, 0, 0], s: false })); for (let i = 0; i < 5; i++) B(g.cu, i % 2 ? '#484a57' : c, .08 + i * .05, .25 + i * .075, -.32 - i * .05, .1); return g; },
    carpincho() { const c = '#b57a48', g = criatura(c, '#5f9fae'), h = g.ca; B(h, c, 0, .12, 0, .37, .36, .34); B(h, '#a1693b', 0, -.0, .24, .25, .2, .24); [-1, 1].forEach(s => B(h, CARA, s * .08, .1, .455, .025, .018, .015)); boca(h, -.03, .478, 1.3); oreja(h, o => B(o, '#8a5530', .28, .4, -.03, .075, .08, .05)); g.cara = rostro(h, 0, { x: .215, y: .2, z: .265, k: .9 }); B(h, '#f5a03a', 0, .55, 0, .11, .1, .11); B(h, '#5d9a45', .05, .65, 0, .06, .015, .035); return g; },
    pudu() { const c = '#c57d4b', g = criatura(c, '#a8577f', { pie: '#6b4030' }), h = g.ca; B(h, c, 0, .12, 0, .35, .34, .33); B(h, '#f8e3c8', 0, -.0, .24, .15, .125, .15); B(h, CARA, 0, .055, .375, .055, .04, .03); boca(h, -.03, .388); oreja(h, o => { B(o, c, .36, .27, -.04, .16, .085, .05, { r: [0, 0, .35] }); B(o, '#f3c9ab', .37, .27, -.0, .11, .05, .03, { r: [0, 0, .35] }); M(o, cono(.035, .17, 10), '#7a5038', .11, .5, .02, { r: [0, 0, -.12] }); }); g.cara = rostro(h, 0, { x: .175, y: .13, z: .285, k: 1.1 }); [[-.08, .37], [.07, .39], [0, .33]].forEach(([x, y]) => B(h, '#f8e3c8', x, y, .225, .025, .025, .015)); bufanda(g, '#fff1da'); g.scale.setScalar(.92); return g; },
    oveja() { const c = '#f6ddd0', l = '#fffaf2', g = criatura(c, '#f3b0cb', { pie: '#7a5a50' }), h = g.ca; B(h, l, 0, .2, -.06, .36, .33, .32); for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 1 - i / 16 * 1.05, q = Math.sqrt(1 - y * y * .8); B(h, l, Math.cos(a) * q * .31, .2 + y * .27, Math.sin(a) * q * .28 - .08, .12); } B(h, c, 0, .06, .1, .29, .27, .27); B(h, '#e08a9c', 0, .02, .365, .03, .02, .015); boca(h, -.025, .362); oreja(h, o => { B(o, c, .39, .1, .0, .13, .055, .06, { r: [0, 0, -.35] }); B(o, '#f6b8ca', .4, .095, .03, .08, .03, .04, { r: [0, 0, -.35] }); }); g.cara = rostro(h, 0, { x: .135, y: .1, z: .325 }); for (let i = 0; i < 10; i++) B(g.cu, l, Math.cos(i * .628) * .17, .6, Math.sin(i * .628) * .16, .075); B(g.cu, l, 0, .28, -.27, .1); return g; },
    lobo() { const c = '#6f7690', g = criatura(c, '#3f4a63'), h = g.ca; B(h, c, 0, .1, 0, .4, .34, .35); [-1, 1].forEach(s => { B(h, '#dfe3ec', s * .16, -.01, .13, .19, .17, .19); M(h, cono(.09, .2, 10), '#dfe3ec', s * .35, -.02, .04, { r: [0, 0, s * -2.1] }); }); B(h, '#eef0f5', 0, .0, .3, .13, .1, .19); B(h, CARA, 0, .06, .475, .05, .038, .03); boca(h, -.035, .468, 1.2); [-1, 1].forEach(s => M(h, cono(.014, .04, 8), '#fff', s * .045, -.055, .455, { r: [Math.PI, 0, 0], s: false })); oreja(h, o => { M(o, cono(.13, .3, 16), c, .23, .44, 0, { e: [1, 1, .6], r: [0, 0, -.16] }); M(o, cono(.075, .19, 16), '#e9a9bd', .228, .42, .055, { e: [1, 1, .4], r: [.05, 0, -.16] }); }); g.cara = rostro(h, 0, { x: .165, y: .13, z: .31 }); [-1, 1].forEach(s => M(h, cap(.016, .08), '#4b5168', s * .165, .235, .315, { r: [0, 0, 1.57 + s * .25], s: false }));
      M(g.cu, tubo([V(0, .25, -.2), V(-.14, .3, -.42), V(-.3, .48, -.46)], .1), c); B(g.cu, '#dfe3ec', -.34, .54, -.46, .11, .14, .11); bufanda(g, '#e79ab9'); g.scale.setScalar(1.08); return g; },
    tortuga() { const c = '#a9c98a', g = criatura(c, '#d9b0c8'), h = g.ca; B(g.cu, '#8a6a42', 0, .36, -.16, .33, .34, .24); for (let i = 0; i < 6; i++) B(g.cu, '#b08c58', Math.cos(i * 1.047) * .17, .36 + Math.sin(i * 1.047) * .17, -.34, .08, .08, .05); B(g.cu, '#b08c58', 0, .36, -.385, .085, .085, .04); B(h, c, 0, .08, 0, .35, .33, .33); B(h, c, 0, .0, .2, .19, .14, .17); boca(h, .0, .372, 1.5); g.cara = rostro(h, 0, { x: .15, y: .14, z: .29 }); [-1, 1].forEach(s => M(h, aro(.105, .012), '#c98d3a', s * .15, .14, .33, { r: [0, s * .22, 0] })); M(h, cap(.01, .06), '#c98d3a', 0, .15, .355, { r: [0, 0, 1.57] });
      B(h, '#f0edf2', 0, .36, -.08, .27, .14, .25); B(h, '#f0edf2', 0, .52, -.12, .13, .12, .12); B(h, '#e0487e', .16, .42, .12, .045, .045, .03); for (let i = 0; i < 9; i++) B(g.cu, '#fffaf0', Math.cos(i * .698) * .165, .58, Math.sin(i * .698) * .16, .032); return g; },
    ajolote() { const c = '#f8b9c9', g = criatura(c, '#7dc3df'), h = g.ca; B(h, c, 0, .08, 0, .42, .31, .34); B(h, '#fbd3dc', 0, -.02, .16, .28, .17, .2); [-1, 1].forEach(s => [[.55, .34], [.12, .4], [-.3, .33]].forEach(([a, l], i) => { const o = G(s * .36, .14 + (1 - i) * .09, -.05); o.rotation.z = s * (a - 1.57 + 0) * 1; h.add(o); M(o, cono(.05, l, 10), '#e0567f', 0, l / 2, 0); for (let k = 0; k < 4; k++) [-1, 1].forEach(q => B(o, '#ee7f9f', q * .05, .08 + k * l * .2, 0, .035, .022, .025)); })); g.cara = rostro(h, 0, { x: .2, y: .1, z: .29, k: .95 }); M(h, aro(.09, .011, Math.PI * .8), CARA, 0, .06, .325, { r: [.1, 0, Math.PI * 1.1], s: false }); B(h, '#f5c518', .0, .4, .1, .05, .05, .03);
      M(g.cu, tubo([V(0, .22, -.2), V(.08, .16, -.42), V(.2, .22, -.6)], .075), c); M(g.cu, aro(.17, .035), '#fff', 0, .59, 0, { r: [Math.PI / 2, 0, 0] }); g.scale.setScalar(.86); return g; },
    misterio() { const c = '#5b4a80', g = criatura('#e9dcf5', c), h = g.ca; M(g.cu, cono(.4, .75, 24), c, 0, .42, -.02); B(h, c, 0, .1, -.04, .4, .37, .36); B(h, '#2c2340', 0, .07, .12, .29, .26, .24); const o = new T.MeshBasicMaterial({ color: '#ffe9a8' }); [-1, 1].forEach(s => B(h, o, s * .1, .1, .345, .035, .055, .02, { s: false })); M(h, cono(.2, .34, 20), c, 0, .5, -.14, { r: [-.5, 0, 0] }); M(g.cu, aro(.2, .04), '#f5c518', 0, .56, 0, { r: [1.57, 0, 0] }); B(g.cu, '#e0487e', 0, .52, .21, .05); return g; },
    pinguino() { const c = '#44506f', g = criatura(c, c, { pie: '#f29d38' }), h = g.ca; B(g.cu, '#fff', 0, .35, .08, .2, .22, .19); B(h, c, 0, .1, 0, .38, .34, .34); [-1, 1].forEach(s => B(h, '#fff', s * .12, .06, .14, .2, .2, .22)); B(h, '#f5a03a', 0, .055, .38, .07, .035, .07); g.cara = rostro(h, 0, { x: .15, y: .11, z: .34 }); M(h, memo('gorro', () => new T.SphereGeometry(.385, 24, 12, 0, 7, 0, 1.25)), '#d28dae', 0, .13, -.01); M(h, aro(.36, .055), '#a8577f', 0, .26, -.01, { r: [Math.PI / 2, 0, 0] }); B(h, CREMA, 0, .54, 0, .085); return g; }
  };
  const patito = (() => { const c = '#ffd63d', g = criatura(c, c, { pie: '#f2902e' }), h = g.ca;
    B(g.cu, c, 0, .32, -.02, .29, .25, .28); M(g.cu, cono(.1, .2, 12), c, 0, .33, -.31, { r: [-2, 0, 0] }); B(h, c, 0, .12, 0, .37, .35, .35); [[-.05, .3], [.03, .5], [.09, .15]].forEach(([x, r]) => B(h, '#ffe278', x, .48, 0, .035, .1, .035, { r: [0, 0, -x * 6] }));
    B(h, '#f58f2b', 0, .035, .37, .135, .035, .12); B(h, '#e0752a', 0, -.005, .345, .1, .025, .09); g.cara = rostro(h, 0, { x: .155, y: .14, z: .33 });
    const LENTE = mat('#86cdea', { roughness: .3 }), CELESTE = '#8ed6f5'; // lentes celestes y finitos, como en su retrato
    [-1, 1].forEach(s => { M(h, aro(.118, .0125), LENTE, s * .155, .14, .365, { r: [0, s * .22, 0] }); M(h, tubo([V(s * .268, .15, .335), V(s * .345, .16, .2), V(s * .36, .15, .03)], .011), LENTE); }); M(h, cap(.0105, .05), LENTE, 0, .155, .39, { r: [0, 0, 1.57] });
    const tela1 = mat(CELESTE, { side: T.DoubleSide, roughness: .85, emissive: '#1d6f96', emissiveIntensity: .22 });
    M(g.cu, memo('delantal', () => new T.SphereGeometry(.302, 32, 18, 1.57 - 1.05, 2.1, .78, 1.6)), tela1, 0, .33, .0, { e: [1, .95, 1] });
    M(g.cu, aro(.172, .024), '#7cc3e2', 0, .575, 0, { r: [1.57, 0, 0] }); [-1, 1].forEach(s => M(g.cu, cap(.026, .05), '#7cc3e2', s * .06, .37, -.285, { r: [0, 0, s * 1.1] }));
    M(g.cu, memo('parche', () => new T.SphereGeometry(.311, 24, 24, 1.57 - .54, 1.08, .93, 1.08)), LOGO_M, 0, .33, 0, { e: [1, .95, 1], s: false });
    return g; })();
  patito.position.set(-1.3, 0, .72); patito.rotation.y = .55; E.add(patito);
  const animar = (g, feliz) => { if (g.cara) { g.cara.ab.visible = !feliz; g.cara.fe.visible = feliz; } };

  /* ---------- Paquete y regalos ---------- */
  const REG = {
    marca: g => { const p = G(0, .23, 0); p.rotation.x = -.2; g.add(p); M(p, caja(.2, .4, .02, .008), '#fff4dc'); M(p, caja(.15, .1, .012, .005), '#f6b8d0', 0, .11, .008); B(p, '#fff', 0, -.05, .012, .06, .045, .012); B(p, '#8a5a3a', 0, -.035, .02, .045, .012, .008); M(p, caja(.12, .02, .012, .004), '#8fd0e8', 0, -.12, .008); M(p, tubo([V(0, .19, 0), V(.04, .27, .01), V(.12, .24, .02)], .008), '#e2b64a'); B(p, '#f08fb8', .13, .2, .02, .035, .045, .03); },
    te: g => { M(g, cil(.11, .09, .18), '#a8d5e8', 0, .09, 0); M(g, aro(.055, .018), '#a8d5e8', .13, .09, 0); M(g, cil(.095, .095, .01), '#b0601f', 0, .178, 0); },
    vela: g => { M(g, cil(.12, .12, .08), mat('#d9d4cc', { roughness: .3, metalness: .4 }), 0, .04, 0); M(g, cil(.108, .108, .02), '#d1304f', 0, .078, 0); M(g, cil(.006, .006, .04, 6), '#f6d9b8', 0, .1, 0); B(g, brillo, 0, .145, 0, .02, .038, .02); },
    esquina: g => { const f = new T.Shape(); f.moveTo(.16, -.16); f.lineTo(-.1, -.16); f.bezierCurveTo(-.24, -.16, -.22, .02, -.07, .02); f.bezierCurveTo(-.07, .22, .16, .22, .16, .06); f.lineTo(.16, -.16); const a = new T.Path(); a.moveTo(.11, -.11); a.lineTo(.11, .05); a.lineTo(-.05, -.11); a.lineTo(.11, -.11); f.holes.push(a); M(g, new T.ExtrudeGeometry(f, { depth: .02, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), '#e8a3c0', 0, .17, 0, { r: [-.25, 0, 0] }); },
    choco: (g, a = '#3478cf', b = '#2a62ad', c = '#6b3f26') => { const p = G(0, .05, 0); p.rotation.y = .3; g.add(p); M(p, caja(.32, .09, .17, .035), a); [-1, 1].forEach(s => M(p, caja(.05, .02, .19, .008), b, s * .18, 0, 0)); M(p, caja(.16, .012, .09, .005), c, .03, .044, 0); M(p, caja(.06, .012, .06, .005), '#f7c93e', -.09, .044, .01); },
    stickers: g => { M(g, caja(.26, .02, .3, .008), '#fff', 0, .012, 0); [['#f5c518', -.06, -.07], ['#c2557f', .06, .03], ['#7fc4de', -.05, .08]].forEach(([c, x, z]) => M(g, cil(.045, .045, .01, 16), c, x, .027, z)); },
    tejido: g => { const c = '#c72b35'; M(g, tubo([V(-.13, .03, .1), V(-.02, .03, .16), V(.12, .03, .08), V(.06, .06, -.02), V(0, .17, -.04)], .02), c); B(g, '#e8b088', 0, .25, -.04, .115, .115, .06); [-.045, .045].forEach(q => { M(g, cap(.013, .15), c, q, .25, .018); M(g, cap(.013, .15), c, 0, .25 + q, .018, { r: [0, 0, 1.57] }); }); [-1, 1].forEach(s => B(g, '#e8b088', -.13 + s * .04, .04, .1, .04, .028, .025)); },
    timer: g => { const p = G(0, .15, 0); p.rotation.x = -.2; g.add(p); M(p, caja(.34, .14, .09, .04), '#f2a5ad', 0, .065, 0); M(p, caja(.34, .15, .09, .04), '#8fb4e6', 0, -.06, 0); M(p, new T.PlaneGeometry(.26, .12), new T.MeshStandardMaterial({ map: tela(260, 120, (x, w, h) => { x.fillStyle = '#b9c4b4'; x.fillRect(0, 0, w, h); x.fillStyle = '#25302a'; x.textAlign = 'center'; x.font = 'bold 84px "Josefin Sans", sans-serif'; x.fillText('25:00', w / 2, 90); }) }), 0, .06, .047); [-.09, 0, .09].forEach(x => B(p, '#f4b4ba', x, -.075, .047, .028, .028, .014)); },
    taza: g => { M(g, cil(.12, .12, .24), '#fffaf2', 0, .12, 0); M(g, cil(.108, .108, .01), '#6b432b', 0, .238, 0); M(g, aro(.115, .012), '#2b2426', 0, .24, 0, { r: [1.57, 0, 0] }); [[.03, .7], [-.05, -.7]].forEach(([y, a]) => M(g, aro(.045, .015), '#2b2426', .15, .14 + y, 0, { e: [1.2, .9, 1], r: [0, 0, a] })); B(g, '#fff', .2, .235, 0, .025); B(g, '#fff', 0, .1, .112, .05, .04, .014); B(g, '#f5a03a', .045, .135, .118, .02, .01, .01); [['#d1304f', .06], ['#f5c518', .085], ['#6fb04c', .11]].forEach(([c, y]) => M(g, caja(.05, .018, .012, .004), c, -.04, y + .055, .122)); },
    vaso: (g, liq = '#b5d68b', pat = '#a6cf55', ds = ['#7fb04a', '#fff', '#e7a5c2']) => { M(g, cil(.095, .088, .32), mat('#e4f0ea', { transparent: true, opacity: .55, roughness: .1 }), 0, .16, 0); M(g, cil(.084, .08, .24), mat(liq, { transparent: true, opacity: .85 }), 0, .13, 0); M(g, cil(.1, .1, .035), '#d9ab73', 0, .335, 0); M(g, cil(.012, .012, .26, 8), mat('#ffffff', { transparent: true, opacity: .8 }), .03, .45, 0, { r: [0, 0, -.12] }); B(g, pat, -.045, .37, .02, .028, .022, .032); B(g, pat, -.045, .4, .035, .02); for (let i = 0; i < 6; i++) B(g, ds[i % 3], Math.sin(i * .9 - 2.2) * .09, .08 + i % 3 * .08, Math.abs(Math.cos(i * .9 - 2.2)) * .09, .02, .02, .008); },
    tote: (g, c = '#28304f', tx = '#fff', ls = ['Anti Social', 'Book Club'], asa = c) => { M(g, caja(.32, .34, .06, .02), c, 0, .17, 0); M(g, aro(.085, .013, Math.PI), asa, 0, .33, .015); M(g, new T.PlaneGeometry(.28, .28), new T.MeshStandardMaterial({ map: tela(280, 280, (x, w) => { x.fillStyle = c; x.fillRect(0, 0, w, w); x.fillStyle = tx; x.textAlign = 'center'; ls.forEach((t, i) => { letra(x, t, 46, 250); x.fillText(t, w / 2, 80 + i * 52); }); [150, 176, 202, 228].forEach((y, i) => x.fillRect(80 + i % 2 * 10, y + 6, 110, 18)); }) }), 0, .16, .032); },
    funda: (g, c = '#b98a62', c2 = '#c49670', lazo = '#f3a9c6', oso = true) => { for (let i = 0; i < 6; i++) M(g, caja(.3 - (i === 5 ? .02 : 0), .068, .11, .032), i % 2 ? c : c2, 0, .035 + i * .055, 0); M(g, caja(.24, .05, .05, .01), '#fff3dd', 0, .345, 0); [-1, 1].forEach(s => { if (oso) B(g, NEG, s * .065, .2, .056, .017); else B(g, '#a5765a', s * .035, .215, .056, .02, .025, .012); M(g, aro(.04, .015), lazo, s * .045, .335, .06, { e: [1.2, .8, 1] }); }); if (oso) B(g, '#f3a9c6', 0, .165, .06, .028, .018, .015); else B(g, '#a5765a', 0, .15, .056, .05, .038, .014); B(g, lazo, 0, .33, .07, .02); },
    patito: (g, go = '#ee6f9c', g2 = '#f283ab', tipo = '') => { const p = '#fff6cf'; B(g, p, 0, .12, 0, .14, .125, .13); for (let i = 0; i < 34; i++) { const a = i * 2.4, y = -.8 + i * .045, q = Math.sqrt(Math.max(0, 1 - y * y)); B(g, i % 2 ? p : '#fbeeb8', Math.cos(a) * q * .125, .12 + y * .11, Math.sin(a) * q * .115, .035); } B(g, go, 0, .235, 0, .125, .07, .115); for (let i = 0; i < 9; i++) B(g, g2, Math.cos(i * .7) * .1, .215, Math.sin(i * .7) * .095, .035); if (tipo === 'rana') [-1, 1].forEach(s => { B(g, go, s * .06, .31, .04, .035); B(g, NEG, s * .06, .315, .07, .016); }); else if (tipo === 'hongo') [[0, .1], [.07, .05], [-.07, .05]].forEach(([x, z]) => B(g, '#fff', x, .285, z, .02, .012, .02)); else B(g, '#a8dcec', 0, .305, 0, .04, .025, .04); [-1, 1].forEach(s => B(g, NEG, s * .055, .145, .14, .015)); B(g, '#f29448', 0, .11, .155, .03, .02, .025); }
  };
  Object.assign(REG, {
    frutillita: g => REG.choco(g, '#e0394a', '#b92534', '#ff9aa2'),
    cafe: g => REG.vaso(g, '#c9a5d8', '#f2a3c4', ['#c9789d', '#fff', '#b9a1e0']),
    amor: g => REG.tote(g, '#fffaf4', '#c72b35', ['Books are my', 'Love Language'], '#28304f'),
    huellita: g => REG.funda(g, '#f2d675', '#f7df8b', '#a5765a', false),
    ranita: g => REG.patito(g, '#3fae5c', '#55bf70', 'rana'), honguito: g => REG.patito(g, '#d8262f', '#e2424a', 'hongo'),
    clip: g => { M(g, new T.TubeGeometry(new T.CatmullRomCurve3([[-.07, .03], [.07, .03], [.13, .1], [.08, .15], [.02, .15], [.05, .22], [0, .28], [-.06, .25], [-.11, .22], [-.06, .19], [-.05, .14], [-.12, .09]].map(p => V(p[0], p[1], 0)), true), 80, .011, 8, true), '#f5c518', 0, 0, 0, { r: [-.15, 0, 0] }); },
    tarjeta: g => { M(g, caja(.23, .36, .014, .006), '#fffdf4', 0, .18, 0, { r: [-.22, 0, 0] }); const p = G(0, .18, 0); p.rotation.x = -.22; g.add(p); M(p, caja(.15, .025, .008, .003), '#8fb35f', 0, .13, .009); [-.12, -.06, 0, .06].forEach((y, i) => { M(p, caja(.19, .005, .006, .002), '#cddcb0', 0, y - .03, .008); M(p, cil(.022, .022, .006, 16), ['#6bb38a', '#a5c96a', '#b4cf7a', '#8fc3d6'][i], 0, y, .011, { r: [1.57, 0, 0] }); }); },
    destacador: g => { const p = G(0, .04, 0); p.rotation.set(0, .6, 1.57); g.add(p); M(p, caja(.075, .26, .05, .015), '#c4b0e6'); M(p, caja(.055, .06, .04, .01), '#efe9fb', 0, .155, 0); M(p, cono(.018, .05, 8), '#a873f2', 0, .205, 0); M(p, caja(.08, .02, .055, .006), '#a48bd1', 0, .11, 0); },
    spray: g => { M(g, cil(.07, .07, .25), '#5e3620', 0, .125, 0); M(g, cil(.071, .071, .12), '#f0b9ad', 0, .11, 0); M(g, cil(.0715, .0715, .06), '#6fb3b0', 0, .125, 0); B(g, '#5e3620', 0, .25, 0, .07, .03, .07); M(g, cil(.028, .032, .07), '#26211f', 0, .3, 0); M(g, caja(.12, .045, .045, .012), '#26211f', -.03, .35, 0); M(g, caja(.018, .08, .025, .006), '#26211f', -.055, .3, 0, { r: [0, 0, -.4] }); },
    termica: g => { M(g, cil(.085, .08, .24, 28), '#f7bfd4', 0, .12, 0); for (let i = 0; i < 12; i++) M(g, caja(.018, .235, .008, .003), '#fbe0ea', Math.sin(i * .5236) * .084, .12, Math.cos(i * .5236) * .084, { r: [0, i * .5236, 0], s: false }); M(g, cil(.07, .083, .03, 28), mat('#cfd3d8', { roughness: .25, metalness: .6 }), 0, .255, 0); M(g, caja(.1, .02, .01, .004), '#c2335f', 0, .16, .088); M(g, caja(.08, .02, .01, .004), '#2f7a55', 0, .125, .088); M(g, caja(.1, .02, .01, .004), '#c2335f', 0, .09, .088); },
    tejcafe: g => { const c = '#a3202a'; M(g, tubo([V(.16, .02, .14), V(.06, .025, .16), V(-.04, .03, .08), V(-.02, .1, 0), V(0, .2, -.03)], .018), c); M(g, cil(.085, .06, .1), c, 0, .25, -.03); B(g, '#5b3526', 0, .3, -.03, .075, .022, .075); M(g, aro(.035, .014), c, .1, .25, -.03); [-1, 1].forEach(s => B(g, '#3f2a22', .16 + s * .035, .03, .14, .035, .025, .02)); },
    positivo: g => { const c = '#cfc6ba'; for (let i = 0; i < 4; i++) M(g, caja(.27, .075, .2, .035), i % 2 ? c : '#d9d1c6', 0, .04 + i * .062, 0); [-1, 1].forEach(s => { B(g, NEG, s * .065, .2, .1, .02); B(g, c, s * .14, .1, .05, .045, .055, .05); }); B(g, '#f4b53a', 0, .165, .11, .035, .018, .022); M(g, caja(.19, .1, .012, .005), '#fbe3dc', .03, .075, .13, { r: [-.1, 0, -.12] }); [.02, 0, -.02].forEach(y => M(g, caja(.13, .007, .006, .002), '#b06a78', .03, .078 + y, .138, { r: [-.1, 0, -.12], s: false })); },
    manta: g => { for (let i = 0; i < 12; i++) M(g, caja(.065, .2, .035, .014), i % 2 ? '#d1303a' : '#fff6ee', Math.sin(i * .5236) * .12, .1, Math.cos(i * .5236) * .12, { r: [0, i * .5236, 0] }); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt(i / 26) * .125; B(g, i % 3 ? '#fbdc7a' : '#fff0b8', Math.cos(a) * q, .3 - q * .75, Math.sin(a) * q, .045); } }
  });
  const papel = {};
  const matPapel = k => { if (papel[k]) return papel[k]; const m = papel[k] = new T.MeshStandardMaterial({ color: PAPELES[k].c, roughness: .8 }); const i = new Image(); i.onload = () => { m.map = tela(256, 256, (x, w) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) x.drawImage(i, a * w / 2, b * w / 2, w / 2, w / 2); }); m.map.wrapS = m.map.wrapT = T.RepeatWrapping; m.map.repeat.set(2.6, 2.6); m.color.set('#fff'); m.needsUpdate = true; }; i.src = papelURI(k); return m; };
  const paqueteEn = G(0, TAPA, .72); puesto.add(paqueteEn);
  let frente = null; // el grupo del paquete, para saber dónde cae el sello
  const timbre = G(); { M(timbre, cil(.1, .1, .05, 28), '#d28dae', 0, .025, 0); M(timbre, cil(.105, .085, .05, 28), MAD2, 0, .07, 0); M(timbre, cil(.03, .045, .14), MAD2, 0, .16, 0); B(timbre, MAD3, 0, .27, 0, .065); timbre.rotation.x = Math.PI / 2; }
  const sellar = (p, fin) => { if (quieto || !frente) { fin(); return; } const g = frente; timbre.position.set(p.x, p.y, 1); g.add(timbre);
    tw(.32, t => { timbre.position.set(p.x, p.y + (1 - t) * .25, .115 + (1 - t * t) * .75); }, () => { fin(); (frente || g).add(timbre); const b = frente || g; tw(.16, t => b.scale.setScalar(1 - Math.sin(t * Math.PI) * .035)); tw(.45, t => { const s = suave(Math.max(0, t * 1.35 - .35)); timbre.position.set(p.x + s * .25, p.y + s * .35, .115 + s * .8); }, () => timbre.removeFromParent()); }); };
  // Cada moño se arma en el cruce de las cintas
  const MONO3 = (() => { const X = -.14, Y = .61, Z = .125; const colas = (g, c, a = .4) => [-1, 1].forEach(s => M(g, caja(.05, .17, .02, .008), c, X + s * .045, Y - .11, Z, { r: [0, 0, s * a] })), osc = c => '#' + new T.Color(c).offsetHSL(0, 0, -.09).getHexString();
    const F = { clasico(g, c) { [-1, 1].forEach(s => M(g, aro(.075, .028), c, X + s * .085, Y + .025, Z, { e: [1.15, .75, .8], r: [0, 0, s * .4] })); colas(g, c); B(g, c, X, Y, Z + .01, .036); },
      cordel(g, c) { [-1, 1].forEach(s => { M(g, aro(.07, .009), c, X + s * .075, Y + .02, Z, { e: [1.15, .7, 1], r: [0, 0, s * .4] }); M(g, cap(.009, .16), c, X + s * .04, Y - .1, Z, { r: [0, 0, s * .35] }); }); B(g, c, X, Y, Z + .01, .02); M(g, cap(.008, .2), '#6b8f47', X + .06, Y + .08, Z + .015, { r: [0, 0, -.6] }); [[.03, .1, .7], [.1, .07, -1.4], [.09, .16, .5], [.15, .13, -1.3], [.14, .2, -.4]].forEach(([x, y, a]) => B(g, '#7fae5d', X + x, Y + y, Z + .02, .02, .042, .01, { r: [0, 0, a] })); },
      doble(g, c) { const o = osc(c); [-1, 1].forEach(s => { M(g, aro(.08, .024), o, X + s * .1, Y - .02, Z - .005, { e: [1.2, .62, .8], r: [0, 0, s * -.25] }); M(g, aro(.068, .024), c, X + s * .075, Y + .055, Z + .015, { e: [1.15, .7, .8], r: [0, 0, s * .6] }); }); colas(g, o, .3); B(g, c, X, Y + .01, Z + .025, .036); },
      corazon(g, c) { colas(g, osc(c), .5); [-1, 1].forEach(s => B(g, c, X + s * .045, Y + .045, Z + .01, .062, .06, .035)); M(g, cono(.095, .125, 24), c, X, Y - .035, Z + .01, { r: [Math.PI, 0, 0], e: [1.02, 1, .36] }); B(g, '#ffffff', X - .055, Y + .068, Z + .042, .014, .018, .008); },
      flor(g, c) { const o = osc(c); [-1, 1].forEach(s => B(g, '#7fae5d', X + s * .09, Y - .08, Z - .005, .03, .07, .014, { r: [0, 0, s * .9] })); for (let i = 0; i < 6; i++) B(g, i % 2 ? c : o, X + Math.cos(i * 1.047) * .072, Y + .01 + Math.sin(i * 1.047) * .072, Z + .008, .05, .05, .024); B(g, '#ffe08a', X, Y + .01, Z + .03, .042, .042, .025); },
      pompon(g, c) { const o = osc(c); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt(i / 26); M(g, cap(.013, .07), i % 3 ? c : o, X + Math.cos(a) * q * .075, Y + .01 + Math.sin(a) * q * .075, Z + .05 - q * .035, { r: [Math.PI / 2 - Math.sin(a) * q * 1.3, 0, -Math.cos(a) * q * 1.3] }); } B(g, c, X, Y + .01, Z + .02, .06, .06, .04); },
      mariposa(g, c) { const o = osc(c); [-1, 1].forEach(s => { B(g, c, X + s * .085, Y + .06, Z + .012, .085, .06, .014, { r: [0, s * -.35, s * .55] }); B(g, o, X + s * .06, Y - .045, Z + .008, .055, .06, .013, { r: [0, s * -.3, s * -.4] }); B(g, '#fff', X + s * .11, Y + .08, Z + .035, .018, .018, .008); M(g, cap(.005, .06), NEG, X + s * .02, Y + .125, Z + .02, { r: [0, 0, s * -.5] }); }); M(g, cap(.014, .13), NEG, X, Y + .02, Z + .022); },
      roseton(g, c) { const o = osc(c); [-1, 1].forEach(s => M(g, caja(.065, .2, .016, .006), o, X + s * .05, Y - .12, Z - .005, { r: [0, 0, s * .3] })); for (let i = 0; i < 12; i++) B(g, i % 2 ? c : o, X + Math.cos(i * .5236) * .09, Y + .02 + Math.sin(i * .5236) * .09, Z + .005, .032, .032, .016); M(g, cil(.082, .082, .02, 28), '#fffaf0', X, Y + .02, Z + .018, { r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 5; i++) M(g, cono(.024, .055, 8), '#f5c02f', X + Math.sin(i * 1.257) * .03, Y + .02 + Math.cos(i * 1.257) * .03, Z + .035, { r: [0, 0, -i * 1.257], e: [1, 1, .4] }); B(g, '#f5c02f', X, Y + .02, Z + .034, .026, .026, .012); } };
    return F; })();
  // Abrir la cita: 1 se suelta la cinta, 2 se rasga el papel, 3 aparece el libro
  const vuela = (g, vx, vy, vz, giro, dur = .9) => { const a = g.position.clone(), r = g.rotation.clone(); tw(dur, t => { g.position.set(a.x + vx * t, a.y + vy * t - 2.6 * t * t, a.z + vz * t); g.rotation.set(r.x + giro * t, r.y + giro * .7 * t, r.z + giro * t); const s = Math.min(1, (1 - t) * 3); g.scale.setScalar(Math.max(.01, s)); }, () => g.removeFromParent()); };
  const abierto = (p, antes) => {
    const g = G(-.05, 0, -.08), c = CINTAS[p.cinta], n = p.abre, pm = matPapel(p.papel); g.rotation.x = -.16; paqueteEn.add(g); frente = g; const nuevo = antes === n - 1 && !quieto;
    if (n < 3) {
      M(g, caja(.6, n > 1 ? .42 : .8, .2, .03), pm, 0, n > 1 ? .21 : .4, 0);
      if (n > 1) { for (let i = 0; i < 8; i++) { const h = .07 + (i * 37 % 5) * .016; [.1, -.1].forEach(z => M(g, cono(.045, h * 1.7, 3), pm, -.262 + i * .075, .42 + h * .5, z, { e: [1, 1, .16] })); } M(g, bola, brillo, 0, .5, 0, { e: [.12, .12, .12], s: false }); }
      if (nuevo && n === 1) { const m = G(); g.add(m); MONO3[p.mono || 'clasico'](m, c); vuela(m, .5, 2, .5, 5); [[caja(.07, .815, .215, .01), -.14, .4, -1.4], [caja(.615, .07, .215, .01), 0, .6, 1.3]].forEach(([q, x, y, v]) => { const h = G(x, y, 0); g.add(h); M(h, q, c); vuela(h, v, 1, .5, 2.5); }); tw(.4, t => g.rotation.z = Math.sin(t * 22) * .07 * (1 - t)); }
    } else {
      const l = G(); l.scale.setScalar(1.62); l.position.set(0, .06, .02); g.add(l); if (!p.g) for (let i = 0; i < 9; i++) M(l, cil(.075, .075, .025, 20), mat('#f5c542', { metalness: .4, roughness: .35 }), (i % 3 - 1) * .13 + (i % 2) * .03, .03 + Math.floor(i / 3) * .028, i % 2 * .06);
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; M(g, cono(.12, .2, 4), pm, Math.cos(a) * .34, .055, Math.sin(a) * .17 + .02, { r: [Math.sin(a) * 1.05, i, -Math.cos(a) * 1.05], e: [1, 1, .35] }); }
      const et = G(.37, .02, .26); et.rotation.set(-1.25, 0, .3); g.add(et); M(et, caja(.3, .19, .008, .003), '#fff8ea', 0, .09, 0);
      if (nuevo) { tw(.75, t => { l.scale.setScalar(1.62 * Math.max(.05, rebote(t))); l.position.y = .06 + Math.sin(t * Math.PI) * .38; l.rotation.y = (1 - suave(t)) * -6.283; }); for (let i = 0; i < 26; i++) { const h = G((i % 5 - 2) * .1, .35 + i % 3 * .1, .1); g.add(h); M(h, i % 3 ? caja(.045, .06, .006, .002) : bola, i % 3 === 1 ? pm : ['#f7a9c4', '#ffd45e', '#8fd0e8', '#a5d7a0'][i % 4], 0, 0, 0, i % 3 ? { s: false } : { e: [.022, .022, .022], s: false }); const a = i * 2.4; vuela(h, Math.cos(a) * (.6 + i % 4 * .2), 1.5 + i % 5 * .35, .2 + Math.sin(a) * .5, 6 + i % 4, 1.2 + i % 3 * .2); } }
    }
    if (nuevo && n === 2) for (let i = 0; i < 9; i++) { const h = G((i % 3 - 1) * .18, .62 + i % 2 * .1, .13); g.add(h); M(h, caja(.13, .11, .008, .003), pm); vuela(h, (i % 3 - 1) * .8 + (i % 2 - .5) * .4, 1.2 + i % 4 * .25, .4, 4 + i % 3); }
    p.regalos.forEach((k, i) => { const r = G(i ? -.66 : .62, 0, i ? -.1 : .1); REG[k](r); r.scale.setScalar(1.05); paqueteEn.add(r); });
  };
  // La revelación: el cliente levanta el libro con el papel todavía puesto por fuera. Desde aquí solo se ve su cara iluminada.
  let mirada = null; const mira = p => {
    if (mirada && (!p || mirada.de !== cli)) { mirada.luz.removeFromParent(); mirada.halo.removeFromParent(); if (mirada.de === cli) mirada.g.removeFromParent(); mirada = null; }
    if (!p || !cli || mirada) return; const g = G(0, .5, .44), pm = matPapel(p.papel), c = CINTAS[p.cinta]; g.rotation.x = -.3; g.scale.setScalar(1.3); cli.g.add(g);
    [-1, 1].forEach(s => { const h = G(); h.rotation.y = s * .42; g.add(h); M(h, caja(.23, .31, .022, .006), pm, s * .115, 0, 0); M(h, caja(.21, .29, .03, .006), '#fffaf0', s * .108, 0, -.022); M(h, caja(.232, .03, .026, .004), c, s * .115, .03, 0, { s: false }); for (let i = 0; i < 4; i++) M(h, cono(.022, .05, 3), pm, s * (.03 + i * .056), .165 + i % 2 * .008, 0, { e: [1, 1, .2], s: false }); });
    const sello = M(g, new T.CircleGeometry(.062, 32), LOGO_M, .1, -.07, -.025, { s: false, r: [0, .42, .1] });
    const luz = new T.PointLight('#ffd98a', 0, 2.2, 1.4); luz.position.set(0, .62, .3); cli.g.add(luz); const halo = G(0, .62, .3); cli.g.add(halo); mirada = { g, luz, halo, de: cli }; const yo = mirada;
    if (quieto) { luz.intensity = 1.6; return; }
    tw(.7, t => { g.scale.setScalar(1.3 * Math.max(.05, rebote(t))); luz.intensity = suave(t) * 1.7; });
    for (let i = 0; i < 16; i++) { const e = M(halo, bola, i % 3 ? brillo : mat(['#f7a9c4', '#8fd0e8'][i % 2]), 0, 0, 0, { s: false }), x = (i % 6 - 2.5) * .1, r = .014 + i % 3 * .006; e.scale.setScalar(.001); tw(7 + i % 5, t => { if (yo !== mirada) return; const u = (t * 5 + i * .13) % 1; e.position.set(x * (1 + u), u * .75, Math.sin(i * 2 + u * 5) * .06); e.scale.setScalar(r * Math.sin(u * Math.PI) + .0001); }, () => e.removeFromParent()); }
  };
  let abreAntes = 0;
  const armar = p => {
    paqueteEn.clear(); frente = null; const antes = abreAntes; abreAntes = p?.abre || 0; if (!p) return; if (p.abre) return abierto(p, antes);
    const g = G(-.05, 0, -.08); g.rotation.x = -.16; paqueteEn.add(g); const c = CINTAS[p.cinta];
    M(g, caja(.6, .8, .2, .03), matPapel(p.papel), 0, .4, 0); M(g, caja(.07, .815, .215, .01), c, -.14, .4, 0); M(g, caja(.615, .07, .215, .01), c, 0, .6, 0);
MONO3[p.mono || 'clasico'](g, c);
    frente = g; if (p.sello) { M(g, new T.CircleGeometry(.092, 32), LOGO_M, p.sello.x, p.sello.y, .1115, { s: false, r: [0, 0, p.sello.r] }); }
    const et = tela(420, 270, (x, w, h) => { x.fillStyle = '#fff8ea'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d28dae'; x.lineWidth = 6; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = '#8c3f66'; x.textAlign = 'center'; letra(x, 'Cita a ciegas', 44, w - 60); x.fillText('Cita a ciegas', w / 2, 68); x.fillStyle = '#4a3728'; x.textAlign = 'left'; let tam = 30; p.pistas.forEach(s => { do x.font = `${tam}px "Josefin Sans"`; while (x.measureText(s).width > w - 78 && --tam > 14); }); for (let i = 0; i < 3; i++) { const s = p.pistas[i]; if (s) { x.fillText(s, 46, 124 + i * 48); x.beginPath(); x.arc(33, 115 + i * 48, 5, 0, 7); x.fill(); } else x.fillRect(40, 124 + i * 48, w - 80, 2); } });
    M(g, new T.PlaneGeometry(.5, .32), new T.MeshStandardMaterial({ map: et, roughness: .9 }), .04, .24, .118, { r: [0, 0, -.05] });
    p.regalos.forEach((k, i) => { const r = G(.52 + (i ? .0 : 0), 0, i ? -.16 : .22); REG[k](r); r.scale.setScalar(1.05); if (i) r.position.x = -.58; r.position.z = i ? -.1 : .1; paqueteEn.add(r); });
  };

  /* ---------- La barra de la cafetería ---------- */
const Bola = (...a) => B(...a);
  let barra = null; const haz = () => {
    const g = G(0, TAPA, .72); puesto.add(g); const B = barra = { g, v: 0, giro: 0, calor: 0, infu: 0, alto: 0, espuma: 0, echa: false, fuego: false, q: 0 }, metal = mat('#e7a55f', { metalness: .45, roughness: .3 }), loza = mat('#fffaf2', { emissive: '#fff0e0', emissiveIntensity: .22, roughness: .35 }), vid = mat('#dff2f7', { transparent: true, opacity: .34, roughness: .1, depthWrite: false }), LIQ = B.liq = new T.MeshStandardMaterial({ color: '#5d3a26', roughness: .3 });
    M(g, caja(1.5, .03, .62, .015), '#c98d56', 0, .012, 0);
    // La taza de vidrio, para ver hasta dónde llega
    const t = B.taza = G(0, .025, .06); t.scale.setScalar(1.3); g.add(t); M(t, cil(.25, .21, .02, 40), '#f3a9c6', 0, .012, 0); M(t, new T.CylinderGeometry(.17, .125, .26, 44, 1, true), new T.MeshStandardMaterial({ color: '#f4fbff', transparent: true, opacity: .36, side: 2, roughness: .1, depthWrite: false }), 0, .155, 0, { s: false }); M(t, aro(.17, .009), loza, 0, .285, 0, { r: [1.57, 0, 0] }); M(t, cil(.128, .115, .02, 40), loza, 0, .03, 0); M(t, aro(.07, .018), loza, .2, .16, 0, { e: [.85, 1, 1] });
    B.rayas = G(); t.add(B.rayas); [.5, .74, .94].forEach(v => M(B.rayas, aro(.125 + .045 * (v * .235 + .015) / .26 + .004, .0028), '#7d3459', 0, .04 + v * .235, 0, { r: [1.57, 0, 0], s: false }));
    B.cuerpo = M(t, new T.CylinderGeometry(1, 1, 1, 40), LIQ, 0, .1, 0, { s: false }); B.tapa = M(t, new T.CircleGeometry(1, 48), new T.MeshStandardMaterial({ roughness: .5 }), 0, .1, 0, { r: [-1.57, 0, 0], s: false }); B.top = G(); t.add(B.top);
    const tx = new T.CanvasTexture(document.createElement('canvas')); B.tx = tx; B.pinta = new T.MeshStandardMaterial({ map: tx, roughness: .55 });
    // Remolino de la espuma al batir
    B.rem = M(t, new T.CircleGeometry(1, 48), new T.MeshStandardMaterial({ roughness: .5, transparent: true, map: tela(256, 256, (x, w) => { x.clearRect(0, 0, w, w); x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.lineWidth = 11; for (let a = 0; a < 3; a++) { x.beginPath(); for (let i = 0; i < 70; i++) { const r = 8 + i * 1.6, h = i * .12 + a * 2.1; x.lineTo(w / 2 + Math.cos(h) * r, w / 2 + Math.sin(h) * r); } x.stroke(); } }) }), 0, .22, 0, { r: [-1.57, 0, 0], s: false });
    B.varilla = G(0, .22, 0); t.add(B.varilla); { const v = G(.07, 0, 0); v.rotation.z = -.3; B.varilla.add(v); M(v, cil(.011, .011, .36, 10), metal, 0, .2, 0); rejas(v); }
    function rejas(v) { M(v, aro(.035, .006), metal, 0, .02, 0, { e: [1, 1.5, 1] }); M(v, aro(.035, .006), metal, 0, .02, 0, { e: [1, 1.5, 1], r: [0, 1.57, 0] }); M(v, cap(.02, .07), '#d28dae', 0, .4, 0); }
    // Tetera y chorro
    const te = B.tetera = G(.3, .72, .06); te.scale.setScalar(1.1); g.add(te); Bola(te, metal, 0, 0, 0, .2, .17, .2); M(te, cil(.12, .14, .04, 28), metal, 0, .15, 0); Bola(te, '#5b3a2a', 0, .2, 0, .03); M(te, tubo([V(-.15, -.03, 0), V(-.26, .03, 0), V(-.3, .14, 0), V(-.36, .16, 0)], .028), metal); M(te, aro(.13, .018, 3.3), '#5b3a2a', .12, .1, 0, { r: [0, 0, -.9] }); B.chorro = M(g, cil(.017, .015, 1, 12), LIQ, 0, .4, .06, { s: false });
    // Cocinilla con su ollita
    const co = barra.cocina = G(0, .03, .04); co.scale.setScalar(1.35); g.add(co); M(co, cil(.19, .21, .07, 30), '#5a4a52', 0, .035, 0); barra.llamas = G(0, .07, 0); co.add(barra.llamas); for (let i = 0; i < 10; i++) M(barra.llamas, cono(.026, .1, 8), mat(i % 2 ? '#f7a23c' : '#69b8df', { emissive: i % 2 ? '#f07a1c' : '#2a86c4', emissiveIntensity: .6 }), Math.cos(i * .628) * .11, .05, Math.sin(i * .628) * .11, { s: false }); M(co, new T.CylinderGeometry(.15, .13, .19, 34, 1, true), new T.MeshStandardMaterial({ color: '#e79ab9', side: 2, roughness: .4 }), 0, .27, 0); M(co, cil(.13, .13, .012, 34), '#e79ab9', 0, .18, 0); M(co, aro(.15, .01), '#fff6e6', 0, .365, 0, { r: [1.57, 0, 0] }); barra.olla = M(co, cil(.142, .142, .012, 34), LIQ, 0, .325, 0, { s: false }); M(co, cap(.02, .19), '#5b3a2a', .27, .32, 0, { r: [0, 0, 1.57] }); barra.burb = G(0, .335, 0); co.add(barra.burb); for (let i = 0; i < 9; i++) Bola(barra.burb, mat('#ffffff', { transparent: true, opacity: .7 }), Math.cos(i * 2.4) * (.02 + i * .012), 0, Math.sin(i * 2.4) * (.02 + i * .012), .016);
    // Molinillo
    const mo = barra.molino = G(0, .03, .04); mo.scale.setScalar(1.55); g.add(mo); M(mo, caja(.3, .22, .26, .02), '#b0713f', 0, .11, 0); M(mo, caja(.34, .03, .3, .012), MAD, 0, .225, 0); M(mo, caja(.16, .08, .02, .008), '#8a5432', 0, .08, .135); Bola(mo, '#f5c518', 0, .08, .15, .016); M(mo, new T.SphereGeometry(.12, 28, 12, 0, 6.3, 1.57, 1.57), metal, 0, .35, 0); M(mo, aro(.12, .01), metal, 0, .35, 0, { r: [1.57, 0, 0] }); for (let i = 0; i < 18; i++) Bola(mo, i % 3 ? '#5d3a26' : '#7a4a30', Math.cos(i * 2.4) * .024 * Math.sqrt(i), .345, Math.sin(i * 2.4) * .024 * Math.sqrt(i), .024, .016, .018); barra.mani = G(0, .37, 0); mo.add(barra.mani); M(barra.mani, cil(.012, .012, .09, 8), metal, 0, .04, 0); M(barra.mani, cap(.013, .2), metal, .1, .085, 0, { r: [0, 0, 1.57] }); M(barra.mani, cil(.013, .013, .07, 8), metal, .2, .12, 0); Bola(barra.mani, '#d95763', .2, .165, 0, .034);
    // Bolsita de té
    const bo = barra.bolsa = G(0, .025, .06); g.add(bo); M(bo, caja(.12, .15, .02, .008), '#f6ead2', 0, .3, 0); M(bo, caja(.09, .1, .024, .006), '#a5622f', 0, .285, 0); M(bo, cil(.004, .004, .32, 5), '#fff', 0, .53, 0); M(bo, caja(.1, .08, .008, .003), '#d28dae', 0, .72, 0);
    // Tarros: las cuatro bebidas, y las leches con los terrones
    const tarro = (p, x, z, k, clave, tapa, f) => { const j = G(x, .027, z); j.scale.setScalar(k); p.add(j); f(j); M(j, cil(.12, .12, .27, 28), vid, 0, .14, 0, { s: false }); M(j, cil(.125, .125, .045, 28), tapa, 0, .3, 0); Bola(j, tapa, 0, .345, 0, .03); const h = M(j, cil(.17, .17, .42, 10), mat('#ffffff', { transparent: true, opacity: 0, depthWrite: false }), 0, .18, 0, { s: false }); h.clave = clave; j.clave = clave; return j; };
    const grano = (j, n, c, r) => { for (let i = 0; i < n; i++) Bola(j, c[i % c.length], Math.cos(i * 2.4) * .075, .03 + Math.floor(i / 6) * .035, Math.sin(i * 2.4) * .075, r, r * .75, r * .85); M(j, cil(.075, .075, n / 6 * .035, 16), c[0], 0, n / 12 * .035 + .01, 0); };
    barra.latas = G(); g.add(barra.latas); tarro(barra.latas, -.54, .06, 1.12, 'bebe:cafe', '#a5622f', j => grano(j, 36, ['#5d3a26', '#7a4a30'], .03)); tarro(barra.latas, -.18, .06, 1.12, 'bebe:te', '#7cc6a2', j => grano(j, 34, ['#6b8f47', '#8a6a34', '#b8662a'], .026)); tarro(barra.latas, .18, .06, 1.12, 'bebe:choco', '#d95763', j => { M(j, cil(.108, .108, .19, 24), '#7a4326', 0, .11, 0); Bola(j, '#7a4326', 0, .2, 0, .1, .035, .1); }); tarro(barra.latas, .54, .06, 1.12, 'bebe:blanca', '#69b8df', j => M(j, cil(.108, .108, .2, 24), '#fffdf6', 0, .115, 0));
    barra.extra = G(); g.add(barra.extra); tarro(barra.extra, .55, .08, 1, 'azucar:1', '#f5c518', j => { for (let i = 0; i < 24; i++) M(j, caja(.045, .045, .045, .008), '#fff', Math.cos(i * 2.4) * .065, .035 + Math.floor(i / 6) * .05, Math.sin(i * 2.4) * .065, { r: [i, i, 0] }); });
    [['vaca', -.62, '#a8d5e8', '#fffdf6'], ['avena', -.45, '#e6c48c', '#efdcb8'], ['almendra', -.62, '#e9b7a0', '#f3e2cc']].forEach(([k, x, c, l], i) => { const j = G(x, .027, [-.16, .02, .19][i]); j.clave = 'leche:' + k; j.scale.setScalar(.95); barra.extra.add(j); M(j, cil(.065, .085, .2, 28), c, 0, .1, 0); M(j, cil(.057, .057, .01, 28), l, 0, .2, 0); M(j, aro(.05, .013), c, -.095, .11, 0); M(j, caja(.07, .05, .01, .004), '#fff8ea', 0, .1, .078); });
    barra.galleta = G(0, .03, .05); g.add(barra.galleta); M(barra.galleta, cil(.3, .24, .03, 40), loza, 0, .015, 0); M(barra.galleta, cil(.215, .215, .05, 40), '#c98d4c', 0, .055, 0); barra.gtapa = M(barra.galleta, new T.CircleGeometry(.212, 56), barra.pinta, 0, .0815, 0, { r: [-1.57, 0, 0], s: false });
    barra.brillos = G(); g.add(barra.brillos); for (let i = 0; i < 12; i++) { const a = i * .524, d = .36 + i % 3 * .08; M(barra.brillos, cono(.024, .055, 5), brillo, Math.cos(a) * d, .34 + Math.sin(a) * d * .8, -.12, { s: false, r: [0, 0, a] }); }
  };
  // Lo que va encima de la bebida
  const TOPES = (() => { const nube = g => { for (let i = 0; i < 9; i++) Bola(g, '#fffaf2', Math.cos(i * 2.4) * .08 * (i > 5 ? .4 : 1), .02 + (i > 5 ? .055 : 0), Math.sin(i * 2.4) * .08 * (i > 5 ? .4 : 1), .06); }; return { nada() {}, crema: nube,
    canela: g => { for (let i = 0; i < 34; i++) Bola(g, '#a5521f', Math.cos(i * 2.4) * .022 * Math.sqrt(i), .004, Math.sin(i * 2.4) * .022 * Math.sqrt(i), .006); M(g, cil(.013, .013, .26, 10), '#a5622f', .09, .07, -.03, { r: [.2, 0, -.7] }); },
    malva: g => { for (let i = 0; i < 9; i++) M(g, caja(.055, .045, .05, .015), i % 2 ? '#fbd3df' : '#fff', Math.cos(i * 2.4) * .034 * Math.sqrt(i), .015 + i % 3 * .012, Math.sin(i * 2.4) * .034 * Math.sqrt(i), { r: [.2 * i, i, .1] }); },
    limon: g => { M(g, cil(.075, .075, .014, 28), '#f5d327', .14, .06, .03, { r: [1.4, 0, .4] }); M(g, cil(.062, .062, .017, 28), '#fff3a8', .14, .06, .03, { r: [1.4, 0, .4] }); }, menta: g => [0, 1.5, 3, 4.6].forEach((a, i) => Bola(g, i % 2 ? '#5fa652' : '#76bd68', Math.cos(a) * .035, .025, Math.sin(a) * .035, .05, .012, .028, { r: [0, -a, .35] })),
    frutilla: g => { nube(g); M(g, cono(.045, .085, 16), '#d9304a', 0, .145, .02, { r: [3.14, 0, .2] }); for (let i = 0; i < 5; i++) Bola(g, '#6b8f47', Math.cos(i * 1.26) * .024, .19, .02 + Math.sin(i * 1.26) * .024, .02, .007, .013); }, miel: g => { M(g, tubo([V(-.08, .008, .02), V(-.03, .008, .07), V(.03, .008, 0), V(.08, .008, .05)], .009), '#f2a922'); M(g, cil(.008, .008, .24, 8), MAD3, .1, .12, -.02, { r: [0, 0, -.5] }); [0, .02, .04].forEach(y => Bola(g, '#f2a922', .045 + y * .5, .02 + y, -.02, .032, .012, .032)); },
    lavanda: g => [-.05, 0, .05].forEach((x, i) => { const r = G(x, 0, 0); r.rotation.z = -x * 5; g.add(r); M(r, cil(.004, .004, .2, 5), '#6b8f47', 0, .09, 0); for (let k = 0; k < 7; k++) Bola(r, i % 2 ? '#a98bdc' : '#8f6fd0', k % 2 ? .012 : -.012, .1 + k * .016, 0, .016); }), galleta: g => { M(g, cil(.09, .09, .02, 28), '#dca460', .11, .06, 0, { r: [1.35, 0, .5] }); [[.09, .09], [.14, .05], [.1, .03]].forEach(([x, y]) => Bola(g, '#6b3f26', x, y, .015, .013)); }, caramelo: g => { nube(g); M(g, tubo([V(-.1, .05, .06), V(-.05, .1, .05), V(0, .07, .085), V(.04, .115, .03), V(.1, .05, .05)], .009), '#c9771f'); } }; })();
  const enBarra = s => {
    if (!s) { if (barra) barra.g.visible = false; return; } if (!barra) haz(); const B = barra, p = s.p; B.g.visible = true; B.p = p; B.v = s.v; B.liq.color.set(s.color || '#5d3a26'); if (!s.b) B.liq.color.set('#5d3a26'); B.hecho = s.hecho; if (p !== B.antes) { B.antes = p; B.echa = B.fuego = false; B.calor = B.infu = B.espuma = 0; B.q = p === 'sirve' ? 0 : 1; }
    B.latas.visible = p === 'elige'; B.latas.children.forEach(j => { const si = j.clave === 'bebe:' + s.b; if (si && !j.si) { const y = .027; tw(.4, t => { j.position.y = y + Math.sin(t * Math.PI) * .12; }); } j.si = si; j.scale.setScalar(si ? 1.25 : 1.12); });
    B.molino.visible = p === 'muele'; B.cocina.visible = p === 'calienta'; B.bolsa.visible = p === 'infusiona'; B.tetera.visible = p === 'sirve'; B.extra.visible = p === 'arma'; B.taza.visible = !['elige', 'muele', 'calienta'].includes(p) && !(p === 'arte' && s.galleta); B.galleta.visible = p === 'arte' && s.galleta; B.varilla.visible = B.rem.visible = p === 'bate'; B.rayas.visible = p === 'sirve'; B.brillos.visible = p === 'fin';
    B.liqV = p === 'bate' ? .8 : p === 'infusiona' ? .85 : null; B.rem.material.color.set(s.b === 'blanca' ? '#e3b98c' : '#f2dcc0'); if (p === 'infusiona') B.liq.color.set('#f3e2c0');
    if (B.toque !== s.toque) { B.toque = s.toque; B.top.clear(); if (s.toque) { TOPES[s.toque](B.top); if (p === 'arma') tw(.45, t => { B.cae = (1 - rebote(t)) * .4; }); } } B.top.visible = p === 'arma' || p === 'fin' || (p === 'arte' && ['limon', 'galleta'].includes(s.toque));
    if (B.tx.image !== s.lienzo) { B.tx.image = s.lienzo; } B.tx.needsUpdate = true; const foto = p === 'arte' && !s.galleta || (p === 'fin' && !s.galleta && !['crema', 'frutilla', 'caramelo', 'malva'].includes(s.toque)); B.lisa = B.lisa || B.tapa.material; B.tapa.material = foto ? B.pinta : B.lisa; if (!foto) B.lisa.color.copy(B.liq.color).lerp(new T.Color('#fff3de'), .18);
    if (p === 'arma' && (s.dulce > (B.dulce || 0) || (s.leche !== B.leche && s.leche && s.leche !== 'sola'))) { const terron = s.dulce > (B.dulce || 0), o = terron ? M(B.g, caja(.05, .05, .05, .008), '#fff', 0, 0, .06) : M(B.g, cil(.016, .013, .4, 10), { vaca: '#fffdf6', avena: '#efdcb8', almendra: '#f3e2cc' }[s.leche], 0, .5, .06); tw(terron ? .5 : .8, t => { if (terron) { o.position.set(.5 * (1 - t), .3 + Math.sin(t * Math.PI) * .32 - t * .02, .06); o.rotation.set(t * 5, t * 3, 0); } else o.scale.set(1 - t * .4, t < .7 ? 1 : (1 - t) / .3 + .01, 1); }, () => o.removeFromParent()); }
    B.dulce = s.dulce; B.leche = s.leche;
  };
  const viveBarra = dt => {
    const B = barra; if (!B || !B.g.visible) return; const k = 1 - Math.exp(-dt * 9), v = B.liqV ?? Math.min(1, B.v), y = .04 + v * .235, r = q => .125 + .045 * (q - .025) / .26 - .004; B.cuerpo.visible = B.tapa.visible = v > .01; B.cuerpo.scale.set(r((.04 + y) / 2), Math.max(.001, y - .04), r((.04 + y) / 2)); B.cuerpo.position.y = (y + .04) / 2; B.tapa.scale.setScalar(r(y)); B.tapa.position.y = y + .001; B.rem.scale.setScalar(r(y)); B.rem.position.y = y + .003; B.top.position.y = y + (B.cae || 0);
    B.varilla.rotation.y = -B.giro; B.varilla.position.y = y; B.rem.rotation.z = B.giro * .6; B.mani.rotation.y = -B.giro;
    B.llamas.scale.y = .35 + (B.fuego ? 1 : 0) + B.calor * .6 + Math.sin(tiempo * 22) * .08; B.burb.children.forEach((b, i) => { const a = Math.max(0, B.calor - .35) * 1.6; b.scale.setScalar(Math.max(.001, (.5 + Math.abs(Math.sin(tiempo * (3 + i % 4) + i)) * .8) * a * .016)); });
    B.bolsa.position.y = .13 + B.alto * .08 + (B.hecho ? .1 : 0); if (B.p === 'infusiona') B.liq.color.set('#f3e2c0').lerp(new T.Color('#b8662a'), B.hecho ? 1 : Math.min(1, B.infu)), B.lisa.color.copy(B.liq.color);
    B.q += ((B.echa ? 1 : 0) - B.q) * k; B.tetera.rotation.z = B.q * .62; B.tetera.position.set(.34 + B.q * -.03, .74 - B.q * .04, .06); const alto = B.taza.position.y + y * 1.3, c = B.chorro; c.visible = B.p === 'sirve' && B.echa && B.q > .7; if (c.visible) { B.tetera.updateMatrixWorld(); const b = B.g.worldToLocal(B.tetera.localToWorld(V(-.37, .155, 0))); c.position.set(b.x, (b.y + alto) / 2, .06); c.scale.y = Math.max(.01, b.y - alto); }
    if (B.p === 'fin') B.brillos.rotation.z = Math.sin(tiempo) * .1;
  };

  /* ---------- Animación ---------- */
  const tws = [];
  const tw = (dur, f, fin) => { if (quieto) { f(1); fin && fin(); return; } tws.push({ t: 0, dur, f, fin }); };
  const suave = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  const rebote = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
  const pop = (g, k = 1) => tw(.5, t => g.scale.setScalar(k * Math.max(.01, rebote(t))));
  let libroMesa = null, vuelos = 0;
  const enMesa = (l, k = null) => {
    if (libroMesa && libroMesa.id === l?.id && libroMesa.k === k) return; const mismo = libroMesa && libroMesa.id === l?.id;
    if (libroMesa) puesto.remove(libroMesa.g); libroMesa = null; if (!l) return;
    const g = libro3(k, true); g.scale.setScalar(1.45); g.rotation.set(-.16, .12, 0); g.position.set(.1, TAPA, .72); puesto.add(g); libroMesa = { id: l.id, k, g };
    if (mismo) tw(.35, t => { if (libroMesa && libroMesa.g === g) g.rotation.y = .12 + (1 - suave(t)) * 1.4; }); else tw(.35, t => g.position.y = TAPA + (1 - rebote(t)) * .5);
  };

  const PUERTA = V(12, 0, 5.7), SITIO = V(1.32, 0, .82); let cli = null;
  const camina = (g, a, b, dur, fin) => { g.anda = true; const d = b.clone().sub(a), r = Math.atan2(d.x, d.z); tw(dur, t => { g.position.lerpVectors(a, b, t); g.rotation.y = r; }, () => { g.anda = false; fin && fin(); }); };
  // Visitas de noche: dos amigos que conversan, tres del club de lectura o el cliente misterioso
  const CORRO = { 1: [[.95, 1.75, -.35]], 2: [[.25, 1.75, .75], [1.45, 1.75, -.75]], 3: [[-.05, 1.8, .4], [.9, 2.0, 0], [1.8, 1.7, -.45]] }; let grupo = [], firmaG = '';
  const reune = (ids, feliz) => { const f = (ids || []).join(); if (f !== firmaG) { firmaG = f; grupo.forEach(g => puesto.remove(g)); grupo = (ids || []).map((id, i) => { const c = CLIENTES.find(q => q.id === id), g = SERES[c ? c.e : 'misterio'](), p = CORRO[ids.length][i], e = g.scale.x; g.position.set(p[0], 0, p[1]); g.rotation.y = p[2]; puesto.add(g); if (!quieto) tw(.45, t => g.scale.setScalar(e * Math.max(.01, rebote(t)))); return g; }); } grupo.forEach((g, i) => animar(g, feliz === true || feliz === i)); };
  // El rincón de lectura: una mesita, un cojín y el cliente que se queda leyendo
  const RINCON = V(-1.95, 0, 2.5); let rinc = null;
  const rincon = r => {
    if (rinc && (!r || r.id !== rinc.id)) { const v = rinc; rinc = null; v.libro.removeFromParent(); v.g.position.y = 0; if (r || !quieto) camina(v.g, v.g.position.clone(), V(-8.5, 0, 5.2), 3.2, () => puesto.remove(v.g)); else puesto.remove(v.g); puesto.remove(v.m); }
    if (!r) return;
    if (!rinc) {
      const m = G(RINCON.x, 0, RINCON.z), c = CLIENTES.find(q => q.id === r.id); puesto.add(m);
      M(m, cil(.85, .85, .02, 32), '#f3d9e4', .2, .012, .05, { s: false }); M(m, cil(.36, .4, .16, 28), '#e79ab9', 0, .1, 0); M(m, cil(.27, .27, .04, 24), MAD3, .72, .44, .1); M(m, cil(.035, .05, .44), MAD2, .72, .22, .1); M(m, cil(.16, .18, .03, 20), MAD2, .72, .03, .1);
      const taza = G(.72, .46, .1); m.add(taza); M(taza, cil(.075, .06, .12, 20), '#fffaf2', 0, .06, 0); M(taza, aro(.04, .012), '#fffaf2', .085, .06, 0); M(taza, cil(.068, .068, .01, 20), '#6b3f26', 0, .117, 0); taza.visible = false;
      const llega = cli && cli.id === r.id, g = llega ? cli.g : SERES[c.e](), libro = G(0, .44, .36); if (llega) cli = null; else { puesto.add(g); animar(g, true); }
      libro.rotation.x = -.75; [-1, 1].forEach(s => { M(libro, caja(.2, .27, .025, .008), '#c2557f', s * .1, 0, 0, { r: [0, s * -.28, 0] }); M(libro, caja(.18, .25, .02, .006), '#fffaf0', s * .095, 0, .018, { r: [0, s * -.28, 0] }); });
      rinc = { id: r.id, g, m, taza, libro }; const sienta = () => { if (!rinc || rinc.g !== g) return; g.position.set(RINCON.x, .16, RINCON.z); g.rotation.y = .3; g.add(libro); };
      if (llega && !quieto) camina(g, g.position.clone(), V(.1, 0, 2.3), 1, () => camina(g, V(.1, 0, 2.3), V(RINCON.x + .1, 0, RINCON.z + .1), 1.1, sienta)); else sienta();
    }
    rinc.taza.visible = !!r.taza; animar(rinc.g, !!r.feliz);
  };
  const cliente = (id, feliz) => {
    if (cli && cli.id === id) { if (cli.feliz !== feliz) { cli.feliz = feliz; animar(cli.g, feliz); if (feliz) tw(1, t => cli && (cli.g.position.y = Math.abs(Math.sin(t * Math.PI * 3)) * .22 * (1 - t))); } return; }
    if (cli) { const v = cli; cli = null; camina(v.g, v.g.position.clone(), PUERTA, 3.4, () => puesto.remove(v.g)); }
    if (!id) return;
    const c = CLIENTES.find(q => q.id === id), g = SERES[c.e](); puesto.add(g); cli = { id, g, feliz: false };
    camina(g, V(8.6, 0, 4.3), SITIO, 2.5, () => tw(.4, t => g.rotation.y = -1.98 + t * 1.38)); g.position.set(8.6, 0, 4.3); if (quieto) { g.position.copy(SITIO); g.rotation.y = -.6; }
    animar(g, feliz); cli.feliz = feliz;
  };

  const VISTAS = { titulo: { t: [0, 1.05, -1], w: 7, h: 5, el: .56, a: 0 }, orden: { t: [0, .85, -.75], w: 7.5, h: 4.1, el: .5, a: 0 }, ordenG: { t: [0, .85, -.7], w: 8.6, h: 4.2, el: .5, a: 0 }, ordenX: { t: [0, .85, -.5], w: 10, h: 4.3, el: .5, a: 0 }, decora: { t: [0, 1, .3], w: 9.8, h: 5.6, el: .5, a: 0 }, barra: { t: [0, 1.14, .74], w: 1.62, h: 1, el: .34, a: 0 }, barraA: { t: [0, 1.08, .74], w: 1.4, h: .95, el: .62, a: 0 }, arte: { t: [0, 1.03, .78], w: .64, h: .64, el: 1.3, a: 0 }, cafe: { t: [-1.45, .78, 1.9], w: 3.4, h: 2.3, el: .32, a: .06 }, grupo: { t: [.55, .8, 1.2], w: 4.4, h: 2.7, el: .24, a: .05 }, atiende: { t: [.1, .75, .25], w: 4.4, h: 3.2, el: .38, a: .05 }, regalo: { t: [0, 1.02, .5], w: 2.5, h: 1.7, el: .3, a: .06 }, empaca: { t: [0, 1.12, .8], w: 3, h: 1.5, el: .3, a: .04 }, revela: { t: [.88, .82, .75], w: 2.7, h: 1.9, el: .22, a: .04 }, entrega: { t: [.2, .8, .7], w: 3.7, h: 2.2, el: .3, a: .08 }, noche: { t: [0, 1.15, -1.1], w: 7.4, h: 4.6, el: .52, a: -.06 }, nocheG: { t: [0, 1.15, -1], w: 9, h: 4.8, el: .52, a: -.06 } };
  const VITRINA = { titulo: { t: [0, 1.75, -3], w: 7.6, h: 5, el: .12, a: -.18 }, orden: { t: [0, 1.25, -1], w: 7.6, h: 4.6, el: .36, a: 0 }, ordenG: { t: [0, 1.25, -1], w: 8.8, h: 4.7, el: .36, a: 0 }, ordenX: { t: [0, 1.25, -.8], w: 10, h: 4.9, el: .36, a: 0 }, decora: { t: [0, 1.3, 0], w: 9.8, h: 6, el: .38, a: 0 }, noche: { t: [0, 1.5, -1.4], w: 7.6, h: 5.2, el: .3, a: 0 }, nocheG: { t: [0, 1.5, -1.4], w: 8.8, h: 5.4, el: .3, a: 0 } };
  const ca = { t: V(0, 1, -1), w: 11, h: 8, el: .7, a: .3, x: 0, y: 0, fw: 1, fh: 1 }; let meta = VISTAS.titulo, lib = null, inicio = true;
  let W = 0, H = 0;
  let nivel = 0; const medir = () => { W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, [W < 700 ? 2 : 1.75, 1.3, 1, 1][nivel])); R.setSize(W, H, false); cam.aspect = W / H; lib = lib || { x: 0, y: 0, w: W, h: H }; };
  addEventListener('resize', medir); medir();

  const parts = [], corG = (() => { const s = new T.Shape(); s.moveTo(0, -.1); s.bezierCurveTo(-.16, .02, -.1, .13, 0, .06); s.bezierCurveTo(.1, .13, .16, .02, 0, -.1); return new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }); })();
  let gorrito = null; const fiestero = si => { const de = si && cli ? cli.g : null; if (gorrito && gorrito.de === de) return; if (gorrito) gorrito.g.removeFromParent(); gorrito = null; if (!de || !de.ca) return; const g = G(.04, .3, .02); g.rotation.z = -.14; de.ca.add(g); M(g, cono(.15, .34, 28), '#f7a9c4', 0, .17, 0); [['#fff', .06], ['#8fd0e8', .15], ['#ffd45e', .23]].forEach(([c, y]) => M(g, aro(.15 * (1 - y / .34) + .004, .012), c, 0, y, 0, { r: [Math.PI / 2, 0, 0] })); B(g, '#ffd45e', 0, .35, 0, .05); gorrito = { de, g }; };
  const corazones = n => { if (quieto || !cli) return; for (let i = 0; i < n * 2; i++) { const m = M(E, corG, ['#e0487e', '#f3a9c6'][i % 2], SITIO.x + (Math.random() - .5) * .9, 1.1, SITIO.z + .2, { s: false }); m.scale.setScalar(.01); const x = m.position.x, k = Math.random() * 6; tw(1.6 + i * .12, t => { m.position.set(x + Math.sin(t * 5 + k) * .08, 1.05 + t * 1.25, SITIO.z + .2); m.scale.setScalar(Math.sin(Math.min(1, t * 1.1) * Math.PI) * 1.1 + .01); }, () => E.remove(m)); } };

  /* ---------- Sucursales y opening ---------- */
  const FONDO = -3.9; // dónde queda la vitrina, detrás de los libreros
  const construye = LUGARES({ T, V, G, M, caja, bola, cil, aro, cono, tubo, tela, letra, memo, mat, instancias, hojaGeo, libro3, REG, SERES, LOGO_M, NEG, MAD, MAD2, MAD3, VERDE, OSCURO, ROSA, az, animar });
  const armaEvento = EVENTOS3D({ T, V, G, M, B, caja, cil, aro, cono, tubo, memo, mat, instancias, libro3, brillo, az, NEG }); let ev3 = null, evento = null;
  const NUBLADO = tela(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8b9bb0'); g.addColorStop(1, '#cdd6de'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const celebra = id => { if (id === evento) return; if (ev3) { ev3.g.removeFromParent(); ev3.gorro.removeFromParent(); ev3 = null; } evento = id; if (id) { ev3 = armaEvento(id); E.add(ev3.g); patito.ca.add(ev3.gorro); } };
  let gorro3 = null, puestoG = ''; const abriga = id => { if (evento) id = null; if ((id || '') === puestoG) return; puestoG = id || ''; if (gorro3) gorro3.removeFromParent(); gorro3 = null; if (id) { gorro3 = armaEvento.gorro(id); patito.ca.add(gorro3); if (api.listo && !quieto) tw(.4, t => gorro3 && gorro3.scale.setScalar(Math.max(.01, rebote(t)))); } };
  let lugar3 = null, donde = 'jardin', peli = null; const VERDOR = E.background, FOCOS = focos.map(f => f.position.clone());
  const muda = id => { if (id === donde) return; if (lugar3) { E.remove(lugar3.g); lugar3.libera(); lugar3 = null; } donde = id; jardin.visible = id === 'jardin'; if (id !== 'jardin') { lugar3 = construye(id); lugar3.g.position.z = FONDO; E.add(lugar3.g); lugar3.nombre = ''; } inicio = true; };
  // La luz mezcla la del lugar con la hora del día
  const ambiente = h => { if (evento === 'terror') h = 'noche'; clima(h); if (evento === 'lluvia' && h !== 'noche') { if (lugar3) { E.background = NUBLADO; E.fog.color.set('#cdd6de'); } metaH = { ...metaH, cc: '#cbd6e4', ci: metaH.ci * 1.08, sc: '#d5dfec', si: metaH.si * .42, f: Math.max(metaH.f, .45), g: Math.max(metaH.g, .7) }; } };
  const clima = h => { const n = h === 'noche' || donde === 'noche'; E.background = lugar3 ? lugar3.cielo[n ? 'noche' : 'dia'] : VERDOR;
    if (!lugar3) { E.fog.near = 900; E.fog.far = 1000; metaH = HORAS[h]; return; }
    const { hs, so, g, cie } = lugar3.P; E.fog.near = 26; E.fog.far = 75; E.fog.color.set(n ? '#5a5590' : cie[1]);
    metaH = n ? { cc: '#98a0e8', cs: '#4d4868', ci: .4, sc: '#9fb0ff', si: .24, f: .95, g: 1.2 } : { cc: hs[0], cs: hs[1], ci: hs[2] * .95, sc: h === 'tarde' ? '#ffb27a' : so[0], si: so[1] * (h === 'tarde' ? .85 : 1), f: g * (h === 'tarde' ? .5 : .3), g };
  };
  const PLANOS = [3.6, 5.9, 9.6]; // en qué segundo termina cada toma
  const tarima = patito.position.clone(), giro = patito.rotation.y;
  const rueda = dt => {
    const p = peli, L = lugar3; p.t += dt; const [a, b, c] = PLANOS, t = p.t, alto = cam.aspect < 1, n = t < a ? 0 : t < b ? 1 : 2, s = suave(Math.min(1, n === 0 ? t / a : n === 1 ? (t - a) / (b - a) : (t - b) / (c - b)));
    const T0 = [[[-5.2, .95, 6.6], [-2.6, 1.15, 5.3], [-.7, 2.1, 0], [.5, 1.75, 0], alto ? 56 : 44], [[1.4, 1.5, alto ? 4.4 : 3.3], [1.4, 1.5, alto ? 4 : 2.7], [1.4, 1.5, -1], [1.4, 1.5, -1], 40], [[.75, 1.95, .2], [.3, 1.75, -.25], [-.45, 1.32, -2.6], [-.7, 1.3, -2.6], alto ? 64 : 46]][n];
    cam.clearViewOffset(); cam.fov = T0[4]; cam.position.lerpVectors(V(...T0[0]), V(...T0[1]), s); cam.position.z += FONDO; const m = V(...T0[2]).lerp(V(...T0[3]), s); m.z += FONDO; cam.lookAt(m); cam.updateProjectionMatrix();
    L.F.visible = n < 2; L.visitas.visible = n === 2; L.grande.visible = n === 1; L.chico.visible = n !== 1;
    const gi = Math.min(1, Math.max(0, (t - a - .75) / .7)); L.grande.rotation.y = suave(gi) * Math.PI; if (gi > 0 && !p.din) { p.din = 1; p.suena('puerta'); }
    // Patito hace el lazo y pone el sello
    const q = t - b; patito.position.set(-.85, .52, FONDO - 2.78); patito.rotation.y = .12; patito.brazos.forEach((z, i) => { z.rotation.x = -1.15 + Math.sin(t * 7 + i * 2.2) * .16; z.rotation.z = (i ? 1 : -1) * .12; }); patito.ca.rotation.x = n === 2 ? .12 : 0; animar(patito, n === 2 && q > 2);
    L.enMano.lazo.scale.setScalar(n < 2 ? 1 : Math.max(.01, rebote(Math.min(1, Math.max(0, (q - .7) / .45))))); L.enMano.sello.visible = n < 2 || q > 1.9; if (q > .7 && !p.lazo) { p.lazo = 1; p.suena('toc'); } if (q > 1.9 && !p.sello) { p.sello = 1; p.suena('sello'); }
    const borde = Math.min(t / .5, ...PLANOS.map(x => Math.abs(t - x) / .3)); p.velo(Math.max(0, 1 - borde)); if (t >= c) corta();
  };
  const corta = () => { if (!peli) return; const p = peli; peli = null; puesto.visible = true; patito.position.copy(tarima); patito.rotation.y = giro; patito.ca.rotation.x = 0; patito.brazos.forEach((b, i) => { b.rotation.x = 0; b.rotation.z = (i ? 1 : -1) * .5; });
    if (lugar3) { lugar3.F.visible = true; lugar3.visitas.visible = lugar3.grande.visible = false; lugar3.chico.visible = true; lugar3.enMano.lazo.scale.setScalar(1); lugar3.enMano.sello.visible = true; }
    focos.forEach((f, i) => f.position.copy(FOCOS[i])); cam.fov = 26; cam.updateProjectionMatrix(); inicio = true; p.velo(1); p.fin(); };

  // Si el teléfono va lento, baja de a poco la nitidez y luego las sombras, para que el juego siga fluido.
  let lenta = 0, muestras = 0;
  const cuida = dt => { if (nivel > 2 || window.CALIDAD_FIJA || tiempo < 4 || peli) return; lenta += dt; if (++muestras < 60) return; const m = lenta / muestras; lenta = muestras = 0; if (m < .042) return; nivel++; if (nivel === 3) { sol.castShadow = false; } medir(); };
  const rj = new T.Clock(); let tiempo = 0;
  const cuadro = () => {
    requestAnimationFrame(cuadro); const dt = Math.min(.1, rj.getDelta()); if (document.hidden) return; tiempo += dt; cuida(dt); viveBarra(dt); if (!quieto) { if (decos.voladores) decos.voladores.children.forEach((l, i) => { l.position.y = l.y0 + Math.sin(tiempo * .9 + i * 1.7) * .09; l.alas.forEach((a, k) => a.rotation.y = (k ? -1 : 1) * (.45 + Math.sin(tiempo * 3 + i) * .3)); }); if (decos.columpio) decos.columpio.vaiven.rotation.x = Math.sin(tiempo * 1.3) * .13; } if (lugar3) lugar3.mueve(tiempo, dt); if (ev3) ev3.mueve(tiempo, dt);
    for (let i = tws.length - 1; i >= 0; i--) { const w = tws[i]; w.t += dt / w.dur; w.f(Math.min(1, w.t)); if (w.t >= 1) { tws.splice(i, 1); w.fin && w.fin(); } }
    const k = quieto || inicio ? 1 : 1 - Math.exp(-dt * 3.2); inicio = false; const L = (a, b) => a + (b - a) * k;
    if (!peli) {
    ca.t.lerp(V(...meta.t), k); for (const q of ['w', 'h', 'el', 'a']) ca[q] = L(ca[q], meta[q]);
    ca.x = L(ca.x, lib.x + lib.w / 2 - W / 2); ca.y = L(ca.y, lib.y + lib.h / 2 - H / 2); ca.fw = L(ca.fw, lib.w); ca.fh = L(ca.fh, lib.h);
    const d = Math.max(ca.w / ca.fw, ca.h / ca.fh) * H / (2 * Math.tan(cam.fov * Math.PI / 360));
    cam.position.set(ca.t.x + Math.sin(ca.a) * Math.cos(ca.el) * d, ca.t.y + Math.sin(ca.el) * d, ca.t.z + Math.cos(ca.a) * Math.cos(ca.el) * d); cam.lookAt(ca.t); cam.setViewOffset(W, H, -ca.x, -ca.y, W, H);
    } else rueda(dt);
    const kh = quieto ? 1 : 1 - Math.exp(-dt * 1.6), C = c => new T.Color(c); hora.cc.lerp(C(metaH.cc), kh); hora.cs.lerp(C(metaH.cs), kh); hora.sc.lerp(C(metaH.sc), kh); for (const q of ['ci', 'si', 'f', 'g']) hora[q] += (metaH[q] - hora[q]) * kh;
    cielo.color.copy(hora.cc); cielo.groundColor.copy(hora.cs); cielo.intensity = hora.ci; sol.color.copy(hora.sc); sol.intensity = hora.si; focos.forEach(f => f.intensity = (peli && peli.t > PLANOS[1] ? .62 : hora.f) * f.k); brillo.emissiveIntensity = .12 + hora.g * .75;
    if (!quieto) [patito, cli && cli.g, rinc && rinc.g, ...grupo].forEach((g, i) => { if (!g) return; const an = g.anda; g.cu.scale.y = 1 + Math.sin(tiempo * 2.4 + i) * .014; g.cu.position.y = an ? Math.abs(Math.sin(tiempo * 9)) * .06 : 0; g.ca.rotation.z = Math.sin(tiempo * (an ? 9 : 1.3) + i) * .045; g.pies.forEach((p, j) => p.rotation.x = an ? Math.sin(tiempo * 9 + j * Math.PI) * .7 : 0); g.brazos.forEach((b, j) => b.rotation.x = an ? Math.sin(tiempo * 9 + (1 - j) * Math.PI) * .6 : Math.sin(tiempo * 2 + j) * .05); });
    R.render(E, cam);
  };
  requestAnimationFrame(cuadro);

  /* ---------- Toques sobre los libreros ---------- */
  const rayo = new T.Raycaster(), cual = e => { rayo.setFromCamera(new T.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); const h = rayo.intersectObjects(Object.values(libreros).filter(l => l.g.visible).map(l => l.toque))[0]; return h && h.object.genero; };
  lienzo.addEventListener('click', e => {
    if (api.sellando && frente) { rayo.setFromCamera(new T.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); const h = rayo.intersectObject(frente, true)[0]; if (h) { const q = frente.worldToLocal(h.point.clone()); api.alSellar && api.alSellar(q.x, q.y); } return; }
    if (api.abrible && frente) { rayo.setFromCamera(new T.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); if (rayo.intersectObject(paqueteEn, true)[0]) api.alAbrir && api.alAbrir(); return; }
    const k = cual(e); if (k && api.alTocar) api.alTocar(k); });
  lienzo.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lienzo.style.cursor = api.sellando ? 'crosshair' : api.abrible ? 'pointer' : api.tocable && cual(e) ? 'pointer' : ''; });

  const fotos = {};
  const api = {
    tres: true, arte() { if (barra) barra.tx.needsUpdate = true; }, vivo(o) { if (barra) Object.assign(barra, o); },
    // Qué tarro se tocó, y en qué parte de la espuma va el dedo
    toca(x, y) { if (!barra) return null; rayo.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); const g = barra.latas.visible ? barra.latas : barra.extra, h = rayo.intersectObject(g, true)[0]; let o = h && h.object; while (o && !o.clave) o = o.parent; return o ? o.clave : null; },
    punto(x, y) { if (!barra) return null; rayo.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); const h = rayo.intersectObject(barra.galleta.visible ? barra.gtapa : barra.tapa)[0]; return h ? [h.uv.x, 1 - h.uv.y] : null; },
    corta, opening(fin, velo, suena) { if (!lugar3 || quieto) { fin(); return; } peli = { t: 0, fin, velo, suena }; puesto.visible = false; [[-.9, 2.3, -.9], [1.6, 2.3, -1.4], [-1.2, 1.8, 1.6]].forEach((p, i) => focos[i].position.set(p[0], p[1], p[2] + FONDO)); },
    get peli() { return peli; },
    alTocar: null, alSellar: null, alAbrir: null, abrible: false, tocable: false, sellando: false, sellar,
    vista(v) { meta = lugar3 && VITRINA[v] || VISTAS[v]; }, libre(r) { lib = r; }, corazones,
    sacudir(k) { const g = libroMesa && libroMesa.g; if (g) tw(.45, t => g.rotation.z = Math.sin(t * 20) * .16 * (1 - t)); animar(patito, false); },
    volar(l, k, fin) {
      if (!libroMesa) { fin(); return; } const g = libroMesa.g, n = libreros[k].lib.children.length; libroMesa = null; const a = g.position.clone(), q = libreros[k].g, b = q.localToWorld((libreros[k].lugar || lugar)(n)), fin3 = libreros[k].escala || 1; vuelos++;
      tw(.6, t => { const s = suave(t); g.position.lerpVectors(a, b, s); g.position.y += Math.sin(t * Math.PI) * 1.1; g.scale.setScalar(1.45 - (1.45 - fin3) * s); g.rotation.set(-.12, .12 + (q.rotation.y - .12) * s, 0); }, () => { puesto.remove(g); vuelos--; api.sync(api.ult); });
      fin();
    },
    sync(s) {
      api.ult = s; muda(s.lugar || 'jardin'); celebra(s.evento || null); abriga(s.gorro); reune(s.grupo, s.grupoFeliz); { const f = [s.lugar, s.toldo, s.muro].join(); if (f !== api.fc) { api.fc = f; (lugar3 ? lugar3.colorea : colorea)(s.toldo, s.muro); } } rincon(s.rincon); rotula(s.nombre); if (lugar3) { if (lugar3.nombre !== s.nombre) lugar3.rotula(lugar3.nombre = s.nombre); lugar3.chico.rotation.y = s.abierto ? Math.PI : 0; } ambiente(s.hora); api.tocable = s.tocable; api.sellando = s.sellando; api.abrible = s.abrible;
      for (const k in libreros) { const l = libreros[k], hay = s.generos.includes(k), ls = s.stock.filter(b => b.g === k); if (l.g.visible !== hay || l.nuevo === undefined) { l.g.visible = hay; if (l.nuevo === undefined) l.nuevo = 1; else if (hay) pop(l.g, k === 'ebook' ? .76 : 1); }
        const f = ls.map(b => b.id).join(); if (vuelos || f === l.firma) continue; l.firma = f; l.lib.clear(); ls.forEach((b, i) => { const g = libro3(b.g); g.position.copy((l.lugar || lugar)(i)); g.scale.setScalar(l.escala || 1); g.rotation.x = -.12; l.lib.add(g); }); }
      for (const k in DECOS) { const hay = s.deco.includes(k); if (hay && !decos[k]) { const g = decos[k] = G(); DECOS[k](g); puesto.add(g); g.enSitio = ''; } else if (!hay && decos[k]) { puesto.remove(decos[k]); delete decos[k]; } }
      for (const k in decos) { const p = PUNTOS[(s.sitios || {})[k]], g = decos[k]; if (!p || g.enSitio === s.sitios[k]) continue; const era = g.enSitio; g.enSitio = s.sitios[k]; g.position.set(p[0], 0, p[1]); g.rotation.y = p[2] + (GIROS[k] || 0); if (k === 'estanque') g.scale.set(.66, .8, .66); if (era && !quieto) tw(.4, t => g.position.y = Math.sin(t * Math.PI) * .35); }
      // Lo de adelante se corre mientras hay visitas o un paquete sobre la mesa, para no taparlos
      for (const k in decos) decos[k].visible = !((s.grupo || s.paquete || s.cliente || s.rincon) && ['c', 'd'].includes((s.sitios || {})[k]));
      if (decos.luces) decos.luces.scale.y = lugar3 ? 1.24 : 1; // sobre el letrero, no delante
      api.listo = true; enMesa(s.libro, s.portada); cliente(s.cliente, s.feliz); mira(s.viendo && s.paquete); fiestero(s.cumple); animar(patito, !!s.feliz || s.patitoFeliz);
      const fp = JSON.stringify(s.paquete || 0); if (fp !== api.fp) { api.fp = fp; armar(s.paquete); } enBarra(s.barra); pila.visible = !s.paquete && !s.barra;
    },
    // La tiendita tal como está, en un canvas aparte, para la tarjeta
    foto(w, h) {
      const c = new T.PerspectiveCamera(26, w / h, .3, 220), v = VITRINA.orden, a = Math.max(7.1 / (w / h), 5.5) / (2 * Math.tan(.2269)), o = document.createElement('canvas'); c.position.set(v.t[0], 1.5 + Math.sin(.34) * a, v.t[2] + Math.cos(.34) * a); c.lookAt(v.t[0], 1.5, v.t[2]);
      o.width = w; o.height = h; R.setPixelRatio(1); R.setSize(w, h, false); R.render(E, c); o.getContext('2d').drawImage(lienzo, 0, 0); medir(); R.render(E, cam); return o;
    },
    retrato(id) {
      if (fotos[id]) return fotos[id]; const e = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 20), q = CLIENTES.find(x => x.id === id);
      e.background = new T.Color(PAPELES[q.pa].c).lerp(new T.Color('#fff'), .35); e.add(new T.HemisphereLight('#fff', '#d9b9a0', .85)); const l = new T.DirectionalLight('#ffeccc', .9); l.position.set(-2, 3, 4); e.add(l);
      const g = SERES[q.e](); g.rotation.y = -.3; e.add(g); c.position.set(0, 1.1, 3.4); c.lookAt(0, .92, 0); R.setPixelRatio(1); R.setSize(168, 168, false); R.render(e, c); fotos[id] = lienzo.toDataURL('image/png'); medir(); R.render(E, cam); return fotos[id];
    }
  };
  return api;
})();
