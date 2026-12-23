// La bodega en 3D: prensa, túnel de barricas, lámpara y cubas de acero.
import * as T from './lib/three.module.min.js';
T.ColorManagement.enabled = false;
const $ = id => document.getElementById(id);
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t, sat = t => Math.min(1, Math.max(0, t));
const tramo = (p, a, b) => { const t = sat((p - a) / (b - a)); return t * t * (3 - 2 * t); };
let s0 = 23; const rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * rnd();

let gl;
try { gl = new T.WebGLRenderer({ canvas: $('tunel'), antialias: true }); gl.outputColorSpace = T.LinearSRGBColorSpace; } catch { $('tunel').remove(); }
const esc = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .05, 80), casa = new T.Group(); // "casa" se refleja en el piso
esc.background = new T.Color('#1c0f09'); esc.fog = new T.Fog('#3a2010', 9, 34); esc.add(casa);
esc.add(new T.HemisphereLight('#ffdcae', '#8a5a38', 1.75));
const foco = (x, y, z, i, d, c = '#ffb861') => { const l = new T.PointLight(c, i, d, 1.4); l.position.set(x, y, z); esc.add(l); return l; };
const vela = foco(0, 2.9, -8, 7, 14); foco(.8, 2.9, 4.2, 9, 9, '#ffe0b4'); foco(0, 2.8, -2.4, 5, 9); foco(0, 2.8, -14, 5, 10, '#ffe2b8'); foco(0, 2.6, -21, 8, 11);

const lona = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return new T.CanvasTexture(c); };
const mat = o => new T.MeshLambertMaterial(o), malla = (g, m, x = 0, y = 0, z = 0, en = casa) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); en.add(o); return o; };

/* Bóveda */
const muro = lona(512, 512, (x, w, h) => { x.fillStyle = '#b07a50'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const r = entre(2, 34); x.globalAlpha = entre(.03, .1); x.fillStyle = ['#5d3820', '#d8a070', '#8a5a3a', '#e6b98a'][i % 4]; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, r, r * entre(.3, 1), rnd() * 3, 0, 7); x.fill(); } });
muro.wrapS = muro.wrapT = T.RepeatWrapping; muro.repeat.set(3, 9);
const mMuro = mat({ map: muro, side: T.BackSide }), R = 2.75, L = 34;
const boveda = malla(new T.CylinderGeometry(R, R, L, 40, 1, true, -Math.PI / 2, Math.PI), mMuro, 0, 1.5, -L / 2 + 8); boveda.rotation.set(-Math.PI / 2, 0, 0);
[-1, 1].forEach(l => { const m = malla(new T.PlaneGeometry(L, 1.5), mat({ map: muro }), l * R, .75, -L / 2 + 8); m.rotation.y = -l * Math.PI / 2; });
for (const z of [-5, -11.5, -18]) { const a = malla(new T.TorusGeometry(R - .02, .15, 8, 40, Math.PI), mat({ color: '#8d5d3c' }), 0, 1.5, z); a.scale.z = 1.8; }
malla(new T.PlaneGeometry(6, 5), mat({ map: muro }), 0, 2, -L + 8.2);
{ // al fondo, un nicho con botellas acostadas
  const n = 22 * 19, o = new T.InstancedMesh(new T.CylinderGeometry(.052, .052, .3, 14), new T.MeshPhongMaterial({ color: '#33452a', specular: '#ffe0a0', shininess: 60 }), n), q = new T.Object3D(); q.rotation.x = Math.PI / 2;
  malla(new T.BoxGeometry(2.7, 2.4, .1), mat({ color: '#2a1409' }), 0, 1.35, -L + 8.3); malla(new T.BoxGeometry(2.9, .12, .5), mat({ color: '#8a5a38' }), 0, 2.56, -L + 8.5);
  for (let i = 0; i < n; i++) { const f = Math.floor(i / 22); q.position.set(-1.26 + (i % 22) * .116 + (f % 2) * .058, .28 + f * .118, -L + 8.45); q.updateMatrix(); o.setMatrixAt(i, q.matrix); } o.frustumCulled = false; casa.add(o);
}

/* Barrica: el eje mira al pasillo */
const perfil = [], col = [], madera = ['#d9a25c', '#c98f4a'], hierro = '#8f9396', testa = '#4a2614';
for (let i = 0; i <= 48; i++) { const u = i / 48, t = u * 2 - 1; const h = [.09, .2, .36].some(k => Math.abs(Math.abs(t) - 1 + k) < .032); perfil.push(new T.Vector2(.355 - .075 * t * t + (h ? .006 : 0), t * .47)); col.push(new T.Color(Math.abs(t) > .955 ? testa : h ? hierro : madera[0])); }
const gB = new T.LatheGeometry(perfil, 30); { const n = gB.attributes.position.count, c = new Float32Array(n * 3), fila = perfil.length; for (let i = 0; i < n; i++) { const k = col[i % fila], d = Math.floor(i / fila), v = k.getHexString() === new T.Color(madera[0]).getHexString() ? .86 + (d % 3) * .09 : 1; c.set([k.r * v, k.g * v, k.b * v], i * 3); } gB.setAttribute('color', new T.BufferAttribute(c, 3)); }
const tTapa = lona(256, 256, (x, w) => { for (let i = 0; i < 9; i++) { x.fillStyle = ['#c98d49', '#b87b3a', '#d29a57'][i % 3]; x.fillRect(i * w / 9, 0, w / 9 + 1, w); x.fillStyle = 'rgba(60,30,12,.5)'; x.fillRect(i * w / 9, 0, 2, w); } x.fillStyle = '#f0dfbd'; x.fillRect(76, 78, 104, 58); x.strokeStyle = '#7b1c47'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(92, 107); x.quadraticCurveTo(128, 74, 164, 107); x.moveTo(92, 107); x.quadraticCurveTo(128, 140, 164, 107); x.stroke(); x.fillStyle = '#4a2614'; x.beginPath(); x.arc(128, 206, 8, 0, 7); x.fill(); });
const sitios = []; for (const l of [-1, 1]) for (let f = 0; f < 3; f++) for (let k = 0; k < 20; k++) { if (l > 0 && f > 1 && k > 14 && k < 18) continue; sitios.push([l * (1.62 + (f === 1 ? .04 : 0)), .5 + f * .72, -1.2 - k * .76, l]); }
const oB = new T.InstancedMesh(gB, mat({ vertexColors: true, side: T.DoubleSide }), sitios.length), oT = new T.InstancedMesh(new T.CircleGeometry(.275, 28), mat({ map: tTapa, side: T.DoubleSide }), sitios.length * 2), d = new T.Object3D();
sitios.forEach(([x, y, z, l], i) => {
  d.position.set(x, y, z); d.rotation.set(0, rnd() * 6, Math.PI / 2, 'ZYX'); d.updateMatrix(); oB.setMatrixAt(i, d.matrix); oB.setColorAt(i, new T.Color().setScalar(entre(.84, 1.08)));
  d.position.set(x - l * .45, y, z); d.rotation.set(0, -l * Math.PI / 2, 0); d.updateMatrix(); oT.setMatrixAt(i, d.matrix); d.position.x = x + l * .45; d.updateMatrix(); oT.setMatrixAt(i + sitios.length, d.matrix);
}); oB.frustumCulled = oT.frustumCulled = false; casa.add(oB, oT);
const mViga = mat({ color: '#6d452a' });
[-1, 1].forEach(l => [.1, .82, 1.54].forEach((y, i) => [1.33, 1.9].forEach(x => malla(new T.BoxGeometry(.1, i ? .07 : .2, 15.4), mViga, l * x, y - .02, -8.5))));

/* Lámpara de velas */
const mH = mat({ color: '#3a2014' }), mV = new T.MeshBasicMaterial({ color: '#fff0c0', fog: false }), lampara = new T.Group(); lampara.position.set(0, 2.55, -8); casa.add(lampara);
malla(new T.CylinderGeometry(.015, .015, 1.7), mH, 0, 1, 0, lampara);
[[.62, 0, 16], [.45, .32, 12], [.28, .62, 8]].forEach(([r, y, n]) => { const a = malla(new T.TorusGeometry(r, .03, 6, 32), mH, 0, y, 0, lampara); a.rotation.x = Math.PI / 2; for (let i = 0; i < n; i++) { const t = i / n * 6.283; malla(new T.CylinderGeometry(.017, .017, .1, 6), mat({ color: '#f1dcae' }), Math.cos(t) * r, y + .08, Math.sin(t) * r, lampara); malla(new T.SphereGeometry(.026, 8, 6), mV, Math.cos(t) * r, y + .16, Math.sin(t) * r, lampara).scale.y = 1.7; } });

/* Cubas de acero al fondo */
[-1, 1].forEach(l => { for (let k = 0; k < 4; k++) { const m = new T.MeshPhongMaterial({ color: '#a8a8a4', specular: '#fff0d0', shininess: 40 }); malla(new T.CylinderGeometry(.62, .62, 2.6, 28), m, l * 1.75, 1.5, -18.2 - k * 1.45); malla(new T.ConeGeometry(.62, .3, 28), m, l * 1.75, 2.95, -18.2 - k * 1.45); } });

/* Prensa de canasto */
const pr = new T.Group(); pr.position.set(-.35, 0, 2.1); casa.add(pr);
const fierro = new T.MeshPhongMaterial({ color: '#40393a', specular: '#8a8080', shininess: 25 }), hondo = '#3b0f2b';
for (let i = 0; i < 30; i++) { const t = i / 30 * 6.283, m = malla(new T.BoxGeometry(.102, .62, .035), mat({ color: ['#8e2f3f', '#a23c46', '#7a2436', '#b0563f'][i % 4] }), Math.sin(t) * .58, 1.02, Math.cos(t) * .58, pr); m.rotation.y = t; }
[.84, 1.17].forEach(y => { const a = malla(new T.CylinderGeometry(.608, .608, .075, 48, 1, true), Object.assign(fierro.clone(), { side: T.DoubleSide }), 0, y, 0, pr); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; malla(new T.SphereGeometry(.013, 6, 5), fierro, Math.sin(t) * .612, y, Math.cos(t) * .612, pr); } });
malla(new T.CylinderGeometry(.55, .55, .5, 40), mat({ color: hondo }), 0, .98, 0, pr);
{ const n = 900, o = new T.InstancedMesh(new T.IcosahedronGeometry(.02, 0), new T.MeshPhongMaterial({ specular: '#c08aa8', shininess: 40 }), n); for (let i = 0; i < n; i++) { const r = Math.sqrt(rnd()) * .54, t = rnd() * 6.283; d.position.set(Math.cos(t) * r, 1.235 + (1 - r / .54) * .07 + rnd() * .02, Math.sin(t) * r); d.rotation.set(rnd() * 3, rnd() * 3, 0); d.scale.setScalar(entre(.6, 1.3)); d.updateMatrix(); o.setMatrixAt(i, d.matrix); o.setColorAt(i, new T.Color(['#5a1c44', '#7a2a58', '#40122f', '#8d3a60'][i % 4])); } d.scale.setScalar(1); pr.add(o); }
malla(new T.CylinderGeometry(.045, .045, 1.1, 14), fierro, 0, 1.7, 0, pr); for (let i = 0; i < 16; i++) { const a = malla(new T.TorusGeometry(.047, .011, 5, 16), fierro, 0, 1.3 + i * .055, 0, pr); a.rotation.x = Math.PI / 2 + .12; }
malla(new T.CylinderGeometry(.78, .72, .1, 48), fierro, 0, .66, 0, pr); malla(new T.CylinderGeometry(.72, .72, .02, 48), new T.MeshPhongMaterial({ color: '#6d1238', specular: '#ffb0c8', shininess: 90 }), 0, .712, 0, pr);
[0, 1, 2].forEach(i => { const t = i / 3 * 6.283 + .55; malla(new T.BoxGeometry(.09, .62, .09), mViga, Math.sin(t) * .6, .31, Math.cos(t) * .6, pr); });
const pico = malla(new T.BoxGeometry(.13, .05, .2), fierro, .0, .66, .84, pr); pico.rotation.x = .25;
const chorro = malla(new T.CylinderGeometry(.013, .008, .42, 8), new T.MeshPhongMaterial({ color: '#a01846', specular: '#ffb0c8', shininess: 80 }), 0, .43, .955, pr);
malla(new T.CylinderGeometry(.2, .16, .28, 28, 1, true), new T.MeshLambertMaterial({ color: '#d9cdbd', side: T.DoubleSide }), 0, .15, .955, pr); const mosto = malla(new T.CylinderGeometry(.185, .185, .01, 28), new T.MeshPhongMaterial({ color: '#8d1743', specular: '#ffc0d4', shininess: 90 }), 0, .22, .955, pr);

/* Piso mojado: una copia invertida hace de reflejo */
const espejo = casa.clone(); espejo.scale.y = -1; esc.add(espejo);
const piso = new T.Mesh(new T.PlaneGeometry(6, L + 4), new T.MeshLambertMaterial({ color: '#7a4b2a', transparent: true, opacity: .8 })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, .001, -L / 2 + 8); esc.add(piso);

/* Recorrido */
const PASOS = [
  ['La prensa', 'En marzo la uva entra a una prensa de canasto y se aprieta despacio, sin romper la pepa.'],
  ['Las barricas', 'Los tintos pasan doce meses en roble, en un túnel que se mantiene a 14 grados todo el año.'],
  ['El acero', 'El Sauvignon Blanc no toca madera: fermenta frío en cubas de acero para guardar su fruta.']
];
$('pasos').innerHTML = PASOS.map(([t, x]) => `<article><h2>${t}</h2><p>${x}</p></article>`).join('');
const arts = [...$('pasos').children]; let alto = 1, ancho = 1, suave = null, corre = false, antes = 0, cual = -1;
function medir() { ancho = $('sala').clientWidth; alto = $('sala').clientHeight; if (!gl) return; gl.setPixelRatio(Math.min(devicePixelRatio, 1.6)); gl.setSize(ancho, alto, false); cam.aspect = ancho / alto; cam.fov = cam.aspect < 1 ? 68 : 52; cam.updateProjectionMatrix(); }
function ciclo(t) {
  const r = $('bodega').getBoundingClientRect(), dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t;
  const meta = sat(-r.top / (r.height - alto)); suave = suave === null || quieto ? meta : lerp(suave, meta, 1 - Math.exp(-dt * 8)); const p = suave;
  const a = tramo(p, .18, .5), b = sat((p - .3) / .7), est = ancho / alto < 1;
  cam.position.set(est ? lerp(-.35, 0, a) + Math.sin(a * Math.PI) * 1.25 : lerp(-.95, 0, a) + Math.sin(a * Math.PI) * 1.75, lerp(1.72, 1.5, a), lerp(est ? 5.1 : 4.5, 2.6, a) - b * 17.4);
  const mira = lerp(1, 0, a); cam.lookAt(lerp(0, est ? -.35 : -.95, mira) , lerp(1.55, est ? .95 : .92, mira), cam.position.z - lerp(6, est ? 3 : 2.4, mira));
  if (!quieto) { chorro.scale.x = 1 + Math.sin(t * .02) * .18; chorro.position.x = Math.sin(t * .011) * .003; mosto.scale.setScalar(1); vela.intensity = 7 + Math.sin(t * .012) * .4 + Math.sin(t * .031) * .3; }
  if (gl) gl.render(esc, cam);
  const q = p < .27 ? 0 : p < .74 ? 1 : 2; if (q !== cual) { cual = q; arts.forEach((x, i) => x.classList.toggle('ya', i === q)); }
  const visible = r.bottom > 0 && r.top < innerHeight && !document.hidden;
  if (visible && (!quieto || Math.abs(meta - p) > .001)) requestAnimationFrame(ciclo); else corre = false;
}
const despertar = () => { const r = $('bodega').getBoundingClientRect(); if (!corre && r.bottom > 0 && r.top < innerHeight) { corre = true; requestAnimationFrame(ciclo); } };
addEventListener('scroll', despertar, { passive: true }); document.addEventListener('visibilitychange', despertar); addEventListener('resize', () => { medir(); despertar(); });
medir(); despertar();
