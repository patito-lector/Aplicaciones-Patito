// Viñedo en 3D. Medidas en metros: las hileras corren hacia la cordillera (eje -z).
import * as T from './lib/three.module.min.js';
T.ColorManagement.enabled = false;

const $ = id => document.getElementById(id);
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const sat = t => Math.min(1, Math.max(0, t));
const tramo = (p, a, b) => { const t = sat((p - a) / (b - a)); return t * t * (3 - 2 * t); };
let semilla = 11;
const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + (b - a) * rnd();
const C = h => new T.Color(h);

/* ---------- Estaciones ---------- */
const ESTACIONES = [
  { n: 'Invierno', t: 'Julio. La parra duerme y se poda a mano.', crece: 0, uva: 0, a: '#8c8f4a', b: '#a08a4a', c: '#8a6a3a', suelo: '#8fa066', cielo: '#8fb0c4', horiz: '#e6e4da', nieve: .3, luz: '#dfe6ee', sol: '#fff6e0', roca: '#7488a0', ub: '#6f8a3a', alto: 54, nube: '#c3cdd4' },
  { n: 'Primavera', t: 'Octubre. Brotan las primeras hojas.', crece: .5, uva: .3, a: '#a9c44a', b: '#c8d765', c: '#8db23c', suelo: '#9dac58', cielo: '#6fb3cf', horiz: '#f3ead0', nieve: .5, luz: '#fff3d6', sol: '#fffbe6', roca: '#7d8fa8', ub: '#9dbb4e', alto: 60, nube: '#ffffff' },
  { n: 'Verano', t: 'Enero. La uva engorda a la sombra de las hojas.', crece: 1, uva: .82, a: '#4f8a35', b: '#77a83f', c: '#33682f', suelo: '#c0a765', cielo: '#4fa3cc', horiz: '#fbe6b8', nieve: .8, luz: '#fff0c4', sol: '#fffdf0', roca: '#8a8397', ub: '#6d4a72', alto: 68, nube: '#ffffff' },
  { n: 'Vendimia', t: 'Marzo. Se cosecha al amanecer, racimo a racimo.', crece: 1, uva: 1, a: '#7d9436', b: '#dc9a2c', c: '#b8401f', suelo: '#c29a5c', cielo: '#a9a3c0', horiz: '#ffc469', nieve: .72, luz: '#ffdca0', sol: '#fff4cf', roca: '#8b6a80', ub: '#3d1a4a', alto: 52, nube: '#d9687a' }
];
let elegida = 3;
const e0 = ESTACIONES[elegida];
const COL = ['a', 'b', 'c', 'suelo', 'cielo', 'horiz', 'luz', 'sol', 'roca', 'ub', 'nube'], NUM = ['crece', 'uva', 'nieve', 'alto'];
const ya = {}; COL.forEach(k => ya[k] = C(e0[k])); NUM.forEach(k => ya[k] = e0[k]);

/* ---------- Escena ---------- */
let gl;
try { gl = new T.WebGLRenderer({ canvas: $('lienzo'), antialias: true, powerPreference: 'high-performance' }); gl.outputColorSpace = T.LinearSRGBColorSpace; }
catch { $('lienzo').remove(); } // sin WebGL queda el fondo pintado y los textos
const escena = new T.Scene(), cam = new T.PerspectiveCamera(48, 1, .05, 900);
const chico = Math.min(innerWidth, screen.width) < 760;
const PARED = -12, FONDO = 6.4;
const corte = new T.Plane(new T.Vector3(0, 0, -1), 50); // recorta el terreno para abrir la calicata
const neblina = new T.Fog(0xffffff, 18, 120); escena.fog = neblina;
const sol = new T.DirectionalLight(0xffffff, 2.2); sol.position.set(9, 12, -8); escena.add(sol);
const relleno = new T.DirectionalLight(0xffffff, 1.5); relleno.position.set(-4, 5, 10); escena.add(relleno);
escena.add(new T.HemisphereLight(0xffffff, 0x9a8a78, 1.5));
const sobre = o => Object.assign(new T.MeshLambertMaterial(o), { clippingPlanes: [corte] });
const U = { a: { value: ya.a }, b: { value: ya.b }, c: { value: ya.c }, crece: { value: 1 }, t: { value: 0 }, corte: { value: 50 }, horiz: { value: ya.horiz }, cielo: { value: ya.cielo }, sol: { value: ya.sol }, luz: { value: ya.luz }, roca: { value: ya.roca }, nube: { value: ya.nube }, nieve: { value: .7 }, alto: { value: e0.alto } };
const ruido = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}`;

/* Cielo y sol */
const cielo = new T.Mesh(new T.PlaneGeometry(1800, 700), new T.ShaderMaterial({ uniforms: U, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 q;uniform vec3 horiz,cielo,sol;uniform float alto,t;uniform vec3 nube;${ruido}void main(){float y=q.y;vec3 c=mix(horiz,cielo,smoothstep(0.,230.,y));float d=length(q-vec2(150.,alto*2.6));c=mix(c,sol,smoothstep(21.,19.5,d));c+=sol*.24*exp(-d*.014);float nb=fbm(vec2(q.x*.0062+t*.004,q.y*.03)),nc=fbm(vec2(q.x*.0062+t*.004,q.y*.03-.16));float m=smoothstep(.5,.68,nb)*smoothstep(50.,120.,y);c=mix(c,mix(nube,horiz*1.05,clamp((nb-nc)*4.+.35,0.,1.)),m*.8);gl_FragColor=vec4(c,1.);}` }));
cielo.position.z = -430; escena.add(cielo);

/* Cordillera: tres cordones */
[[-330, 96, .010, 3, 0], [-250, 46, .016, 9, .35], [-180, 17, .022, 21, .65]].forEach(([z, alto, f, s, br]) => {
  const N = 260, W = 1300, pos = [], idx = [];
  const cresta = x => { let y = 0, a = 1, w = f; for (let k = 0; k < 6; k++) { const v = Math.sin(x * w + s * (k + 1.7)) * .6 + Math.sin(x * w * 1.71 + s * 2.3 * k) * .4; y += (1 - Math.abs(v)) * a; a *= .48; w *= 2.1; } return alto * (.28 + y * .42); };
  for (let i = 0; i <= N; i++) { const x = (i / N - .5) * W; pos.push(x, -6, 0, x, cresta(x), 0); if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, H: { value: alto }, br: { value: br } }, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;uniform vec3 roca,horiz,sol;uniform float H,br,nieve;${ruido}
    void main(){vec2 p=vec2(q.x+q.y*.55,q.y*.55)*(2.2/H);float a=fbm(p*2.),b=fbm(p*2.+vec2(.07,.03));float l=clamp(.5+(a-b)*7.,0.,1.);
    vec3 c=roca*mix(.62,1.12,l);float s=smoothstep(nieve-.05,nieve+.08,q.y/H*.86+(a-.5)*.55)*step(br,.1);c=mix(c,mix(roca*1.25,vec3(1.,.98,.95),l*.75+.25),s);
    c=mix(c,mix(roca,horiz,.35)*.92,br);c=mix(horiz,c,smoothstep(-.12,.62,q.y/H)*.82+.06);gl_FragColor=vec4(c,1.);}` }));
  m.position.z = z; escena.add(m);
});

/* Suelo entre hileras */
const lona = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };
const tSuelo = lona(256, 1024, (x, w, h) => {
  x.fillStyle = '#d8d4c0'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const px = rnd() * w, d = Math.abs(px / w - .5) * 2; const hilera = d > .72; // la hilera cae en el borde de la baldosa
    x.fillStyle = hilera ? ['#8d7355', '#a58a66', '#6f5840', '#c5b596'][i % 4] : ['#e6e8c4', '#b9c48c', '#cfd2a4', '#f4efd6'][i % 4];
    x.globalAlpha = .65; x.fillRect(px, rnd() * h, hilera ? entre(2, 6) : 1.6, hilera ? entre(2, 5) : entre(5, 14)); }
  x.globalAlpha = .3; x.fillStyle = '#7b6446'; x.fillRect(w * .24, 0, w * .09, h); x.fillRect(w * .67, 0, w * .09, h);
});
tSuelo.wrapS = tSuelo.wrapT = T.RepeatWrapping; tSuelo.repeat.set(80, 26);
const mSuelo = sobre({ map: tSuelo, side: T.FrontSide });
const suelo = new T.Mesh(new T.PlaneGeometry(200, 200), mSuelo); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, 0, -88); escena.add(suelo);

/* ---------- Parras ---------- */
const HILERAS = []; for (let i = 0; i < (chico ? 6 : 10); i++) HILERAS.push(1.25 + i * 2.5, -1.25 - i * 2.5);
const Z0 = 4.5, Z1 = -78, M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
const poner = (mesh, i, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => mesh.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)));
const varios = (g, m, n) => { const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; escena.add(o); return o; };

const madera = sobre({ color: '#5d4433' });
const gTronco = new T.CylinderGeometry(.028, .05, .9, 7, 6); { const p = gTronco.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 7) * .035); p.setZ(i, p.getZ(i) + Math.cos(y * 5) * .03); } gTronco.translate(0, .45, 0); gTronco.computeVertexNormals(); }
const troncos = [], postes = [], canas = [];
HILERAS.forEach(x => {
  const largo = Math.abs(x) < 6 ? 52 : 26;
  for (let k = 0; k < largo; k++) troncos.push([x, 3 - k * 1.5]);
  for (let z = 3.75; z > -70; z -= 6) postes.push([x, z]);
  if (Math.abs(x) < 6) for (let z = 4; z > (Math.abs(x) < 2 ? -30 : -18); z -= .16) canas.push([x, z]);
});
const oT = varios(gTronco, madera, troncos.length); troncos.forEach(([x, z], i) => poner(oT, i, x, 0, z, 0, rnd() * 6, 0, 1, 1, 1));
const oP = varios(new T.BoxGeometry(.08, 2.05, .08), sobre({ color: '#9a8a76' }), postes.length); postes.forEach(([x, z], i) => poner(oP, i, x, 1.02, z, 0, 0, 0, 1));
const oC = varios(new T.CylinderGeometry(.004, .008, 1, 4), sobre({ color: '#8a5a38' }), canas.length); canas.forEach(([x, z], i) => { const l = entre(.5, 1); poner(oC, i, x + entre(-.03, .03), .86 + l / 2, z, entre(-.12, .12), 0, entre(-.16, .16), 1, l, 1); });
const oB = varios(new T.CylinderGeometry(.022, .022, 1, 6), madera, HILERAS.length); HILERAS.forEach((x, i) => poner(oB, i, x, .87, (Z0 + Z1) / 2, Math.PI / 2, 0, 0, 1, Z0 - Z1, 1));
const oA = varios(new T.BoxGeometry(.006, .006, 1), sobre({ color: '#c9c9c4' }), HILERAS.length * 2); HILERAS.forEach((x, i) => { poner(oA, i * 2, x, 1.3, (Z0 + Z1) / 2, 0, 0, 0, 1, 1, Z0 - Z1); poner(oA, i * 2 + 1, x, 1.75, (Z0 + Z1) / 2, 0, 0, 0, 1, 1, Z0 - Z1); });

/* Hojas: palma de cinco lóbulos */
const borde = [[-90, .32], [-62, .78], [-40, .86], [-22, .7], [-4, .92], [16, 1], [38, .72], [62, .98], [90, 1.14], [118, .98], [142, .72], [164, 1], [184, .92], [202, .7], [220, .86], [242, .78]];
const gHoja = new T.BufferGeometry(); { const v = [0, 0, .12], ix = []; borde.forEach(([a, r], i) => { const t = a * Math.PI / 180; v.push(Math.cos(t) * r, Math.sin(t) * r, [1, 2, 5, 8, 11, 14, 15].includes(i) ? -.16 : .04); ix.push(0, i + 1, (i + 1) % borde.length + 1); }); gHoja.setAttribute('position', new T.Float32BufferAttribute(v, 3)); gHoja.setIndex(ix); }
const follaje = [];
HILERAS.forEach(x => {
  const c = Math.abs(x) < 2, m = Math.abs(x) < 4, k = chico ? .6 : 1;
  const siembra = (z0, z1, porM, r0, r1) => { const n = Math.round((z0 - z1) * porM * k); for (let i = 0; i < n; i++) { const y = .78 + Math.pow(rnd(), .85) * 1.22, g = .13 + Math.sin((y - .75) * 2.4) * .16; follaje.push([x + (rnd() < .5 ? -1 : 1) * g * entre(.45, 1.15), y + entre(-.05, .06), entre(z1, z0), entre(r0, r1) / (chico ? .85 : 1)]); } };
  if (c) { siembra(Z0, -26, 210, .06, .115); siembra(-26, Z1, 55, .13, .2); }
  else if (m) { siembra(Z0, -22, 105, .08, .14); siembra(-22, Z1, 34, .16, .24); }
  else siembra(0, Z1, Math.abs(x) < 9 ? 38 : 24, .16, .27);
});
const mHoja = new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: `attribute float r;uniform float crece,t;varying vec3 w;varying float vr,vl,vd;
void main(){vr=r;float s=smoothstep(r*.8,r*.8+.2,crece)*mix(.55,1.,crece);vec4 p=instanceMatrix*vec4(position*s,1.);float v=sin(t*1.3+p.x*1.7+p.z*.6)*.5+sin(t*2.9+r*40.)*.5;p.x+=v*.022*(p.y-.5);p.y+=v*.012;w=p.xyz;
vec3 n=normalize(mat3(instanceMatrix)*vec3(position.xy*.7,1.));if(n.y<0.)n=-n;vl=n.y*.5+.35+.35*abs(dot(n,normalize(vec3(.5,.4,-.75))));vec4 m=viewMatrix*p;vd=-m.z;gl_Position=projectionMatrix*m;}`,
  fragmentShader: `uniform vec3 a,b,c,horiz,luz;uniform float corte;varying vec3 w;varying float vr,vl,vd;void main(){if(w.z>corte)discard;float k=fract(vr*7.31),j=fract(vr*23.7);vec3 q=mix(a,b,smoothstep(.45,.95,k));q=mix(q,c,step(.74,j)*.85);
q*=mix(.42,1.12,smoothstep(.7,1.95,w.y))*mix(.62,1.22,vl);q*=mix(vec3(1.),luz,.5);q=mix(q,horiz*.93,smoothstep(14.,95.,vd)*.72);gl_FragColor=vec4(q,1.);}` });
const oH = varios(gHoja, mHoja, follaje.length); { const r = new Float32Array(follaje.length); follaje.forEach(([x, y, z, s], i) => { r[i] = rnd(); poner(oH, i, x, y, z, entre(-1, .5), entre(-1.4, 1.4) + (rnd() < .3 ? Math.PI / 2 : 0), entre(-1, 1) + Math.PI, s); }); gHoja.setAttribute('r', new T.InstancedBufferAttribute(r, 1)); }

/* Racimos en las dos hileras cercanas */
const uvas = []; [1.25, -1.25].forEach(x => { for (let z = 3.2; z > (chico ? -10 : -17); z -= entre(.3, .5)) { const cx = x - Math.sign(x) * entre(.16, .27), cy = entre(.86, 1.02); for (let k = 0; k < 30; k++) { const h = k / 30, a = k * 2.4, r = .058 * (1 - h * .8) * (.75 + rnd() * .4); uvas.push([cx + Math.cos(a) * r, cy - h * .2, z + Math.sin(a) * r, entre(.0135, .0175)]); } } });
const mUva = Object.assign(new T.MeshPhongMaterial({ shininess: 50, specular: 0x8a7fa0 }), { clippingPlanes: [corte] });
const oU = varios(new T.IcosahedronGeometry(1, chico ? 1 : 2), mUva, uvas.length);
let uvaPuesta = -1;
function racimos() { if (Math.abs(uvaPuesta - ya.uva) < .002) return; uvaPuesta = ya.uva; uvas.forEach(([x, y, z, s], i) => poner(oU, i, x, y, z, 0, 0, 0, Math.max(.0001, s * ya.uva))); oU.instanceMatrix.needsUpdate = true; oU.visible = ya.uva > .02; }

/* ---------- Bajo tierra ---------- */
const CAPAS = [[0, .9, '#7d5532'], [.9, 1.6, '#c99b58'], [1.6, 2.5, '#8d7f6a'], [2.5, 3.6, '#5b4b3e'], [3.6, FONDO, '#123f45']];
const tCorte = lona(2048, 820, (x, w, h) => {
  const e = h / FONDO; CAPAS.forEach(([a, , c], i) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let k = 0; k <= 64; k++) x.lineTo(k / 64 * w, a * e + (i ? (Math.sin(k * .5 + i) + Math.sin(k * 1.3 + i * 3) * .5) * 5 : 0)); x.lineTo(w, h); x.fill(); });
  for (let i = 0; i < 26000; i++) { const y = rnd() * h, d = y / e; if (d > 3.55) continue; x.globalAlpha = entre(.08, .38); x.fillStyle = d < .9 ? ['#4f321b', '#a87a4e', '#6a4526'][i % 3] : d < 1.6 ? ['#ecc98a', '#a87a3c', '#e0b571'][i % 3] : ['#3d3228', '#b0a288', '#6d5f4c'][i % 3]; const s = d > .9 && d < 1.6 ? 1.6 : entre(1.5, 5); x.fillRect(rnd() * w, y, s, s * .7); }
  x.globalAlpha = .5; for (let i = 0; i < 26; i++) { x.strokeStyle = i % 2 ? '#e8c68c' : '#a9793e'; x.lineWidth = entre(1, 2.5); x.beginPath(); const y = entre(.98, 1.54) * e; x.moveTo(0, y); for (let k = 0; k <= 40; k++) x.lineTo(k / 40 * w, y + Math.sin(k * .7 + i) * 3); x.stroke(); }
  x.globalAlpha = 1; x.fillStyle = '#3f3a1c'; for (let k = 0; k < w; k += 3) x.fillRect(k, 0, 3, entre(3, 13));
});
const pared = new T.Mesh(new T.PlaneGeometry(16, FONDO), new T.MeshBasicMaterial({ map: tCorte, fog: false })); pared.position.set(0, -FONDO / 2, PARED); escena.add(pared);
const abajo = new T.Mesh(new T.PlaneGeometry(200, 60), new T.MeshBasicMaterial({ color: '#4a3524', fog: false })); abajo.position.set(0, -30, PARED - .02); escena.add(abajo);

const gPiedra = new T.IcosahedronGeometry(1, 3), mPiedra = new T.MeshLambertMaterial({ fog: false });
const tonos = ['#a9aaa3', '#8b9396', '#c2b9a4', '#73797a', '#9c8573', '#8a6f6a', '#b9bfc0', '#6d7a72', '#d2cbbb'].map(C);
const piedras = [];
for (let i = 0; i < 5000 && piedras.length < 150; i++) { const r = entre(.09, .29), x = entre(-5, 5), y = -entre(2.56, 3.62); if (piedras.every(q => Math.hypot(q[0] - x, (q[1] - y) * 1.25) > (q[2] + r) * .9)) piedras.push([x, y, r]); }
for (let i = 0; i < 420; i++) piedras.push([entre(-4.5, 4.5), -entre(2.5, 3.6), entre(.025, .06)]);
for (let i = 0; i < 900; i++) piedras.push([entre(-4.5, 4.5), -entre(1.62, 2.5), entre(.02, .075)]);
for (let i = 0; i < 46; i++) piedras.push([entre(-4.5, 4.5), -entre(.4, 1.6), entre(.012, .035)]);
for (let i = 0; i < 40; i++) piedras.push([entre(-5, 5), -entre(3.75, 5.6), entre(.05, .16)]);
const oR = varios(gPiedra, mPiedra, piedras.length); piedras.forEach(([x, y, r], i) => { poner(oR, i, x, y, PARED + r * .15, entre(-.3, .3), entre(-.4, .4), entre(-.5, .5), r * entre(.95, 1.25), r * entre(.68, .88), r * .8); const c = tonos[Math.floor(rnd() * tonos.length)].clone(); if (y < -3.7) c.lerp(C('#123f45'), .55); oR.setColorAt(i, c.multiplyScalar(entre(.62, .85))); });

/* Raíces que crecen a medida que se baja */
const raices = [], mRaiz = new T.MeshLambertMaterial({ color: '#d9b48a', fog: false });
[-3.75, -1.25, 1.25, 3.75].forEach(x0 => { for (let k = 0; k < 9; k++) {
  const hasta = k < 3 ? entre(3.3, 3.9) : entre(.7, 2.9), pts = [], lado = entre(-1, 1); let x = x0, y = .02;
  const pasos = Math.ceil(hasta / .16); for (let i = 0; i <= pasos; i++) { pts.push(new T.Vector3(x, y, PARED + .05 + rnd() * .1 + (y < -2.4 ? .16 : 0))); y -= .16 * entre(.7, 1.25); x += lado * .1 * Math.exp(-i * .07) + entre(-.055, .055); }
  const seg = pts.length * 5, g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg, 1, 6), R = k < 3 ? .034 : entre(.009, .02);
  const p = g.attributes.position, cu = g.parameters.path; for (let i = 0; i <= seg; i++) { const c = cu.getPointAt(i / seg), r = R * Math.pow(1 - i / seg, .7) + .003; for (let j = 0; j <= 6; j++) { const q = i * 7 + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * r, c.y + (p.getY(q) - c.y) * r, c.z + (p.getZ(q) - c.z) * r); } }
  const m = new T.Mesh(g, mRaiz); escena.add(m); raices.push([m, g.index.count, hasta]);
} });

/* Agua */
const agua = new T.Mesh(new T.PlaneGeometry(16, 3.4), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 q;uniform float t;${ruido}void main(){float b=1.7-q.y+sin(q.x*2.+t*.8)*.025+sin(q.x*5.-t)*.012-.06;float k=n(vec2(q.x*1.6-t*.35,q.y*9.+sin(q.x+t*.3)));float l=smoothstep(.72,.8,k)*(1.-smoothstep(.2,1.5,b));vec3 c=mix(vec3(.25,.56,.57),vec3(.07,.247,.27),smoothstep(0.,1.3,b));c=mix(c,vec3(.7,.88,.85),l*.55+smoothstep(.03,.0,b)*.6);gl_FragColor=vec4(c,step(0.,b)*mix(.62,1.,smoothstep(.1,1.35,b)));}` }));
agua.position.set(0, -3.6 - 1.7 + .06, PARED + .42); escena.add(agua);

/* Caballo visto desde la montura: cuello, orejas, crin y cabezada */
const caballo = new T.Group(); escena.add(caballo); caballo.visible = false;
{
  const pelo = new T.MeshPhongMaterial({ color: '#2a201d', specular: '#6a5a58', shininess: 28, fog: false }), oscuro = new T.MeshPhongMaterial({ color: '#1b1719', specular: '#5d6272', shininess: 40, fog: false });
  const add = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); caballo.add(o); return o; };
  const cuello = add(new T.CylinderGeometry(.115, .3, 1.15, 24, 8), pelo, 0, -.17, -.38); cuello.rotation.x = -1.18; cuello.scale.x = .8;
  add(new T.SphereGeometry(.135, 22, 16), pelo, 0, .055, -.93).scale.set(.95, .8, 1.15);
  const cara = add(new T.CylinderGeometry(.115, .075, .55, 18), pelo, 0, -.09, -1.17); cara.rotation.x = 1.0;
  const oreja = new T.LatheGeometry([[.012, 0], [.05, .03], [.062, .085], [.048, .15], [.022, .2], [0, .225]].map(q => new T.Vector2(...q)), 14);
  caballo.userData.orejas = [-1, 1].map(l => { const g = new T.Group(); g.position.set(l * .088, .125, -.92); const o = new T.Mesh(oreja, pelo); o.scale.z = .55; g.add(o); const d = new T.Mesh(oreja, new T.MeshLambertMaterial({ color: '#6b4a40', fog: false })); d.scale.set(.62, .84, .3); d.position.set(0, .012, .022); g.add(d); g.rotation.set(-.16, 0, -l * .1); caballo.add(g); return g; });
  const correa = add(new T.TorusGeometry(.137, .012, 8, 30, Math.PI), new T.MeshLambertMaterial({ color: '#a8765a', fog: false }), 0, .035, -.85); correa.scale.set(1, .92, 1.6);
  // crin: mechones que nacen en la línea del cuello y caen a ambos lados
  const hebra = new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [.06, .035, .03], [.15, -.01, .09], [.215, -.12, .17], [.235, -.25, .25]].map(q => new T.Vector3(...q))), 12, .0055, 4);
  const N = chico ? 750 : 900, crin = new T.InstancedMesh(hebra, oscuro, N); crin.frustumCulled = false;
  for (let i = 0; i < N; i++) { const u = rnd(), l = rnd() < .62 ? 1 : -1, z = lerp(-.98, .14, u), y = lerp(.155, -.16, u) + .035 - u * .02; poner(crin, i, entre(-.012, .012), y, z, entre(-.25, .25), entre(-.5, .3) * l, entre(-.18, .3) * l, l * entre(.55, 1.05) * (.72 + u * .5), entre(.75, 1.15), entre(.7, 1.3)); }
  caballo.add(crin);
}
let montado = 0, monta = false;
$('modo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; monta = b === $('modo').lastElementChild; [...$('modo').children].forEach(x => x.setAttribute('aria-pressed', x === b)); despertar(); });

/* ---------- Estación y recorrido ---------- */
const opciones = $('meses');
opciones.innerHTML = ESTACIONES.map((e, i) => `<button type="button" data-i="${i}">${e.n}</button>`).join('');
const marcar = () => { [...opciones.children].forEach((b, i) => b.setAttribute('aria-pressed', i === elegida)); $('faena').textContent = ESTACIONES[elegida].t; };
opciones.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { elegida = +b.dataset.i; marcar(); despertar(); } });
marcar();

let mira = 0, miraY = 0, mx = 0, my = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mira = e.clientX / innerWidth - .5; miraY = e.clientY / innerHeight - .5; } }, { passive: true });
let suave = null, ancho = 0, alto = 0, tarjetas = [...$('capas').children], cap = -2;
const progreso = () => { const r = $('campo').getBoundingClientRect(); return sat(-r.top / (r.height - alto)); };
function medir() { ancho = $('escena').clientWidth; alto = $('escena').clientHeight; if (!gl) return; gl.setPixelRatio(Math.min(devicePixelRatio, chico ? 1.6 : 1.75)); gl.setSize(ancho, alto, false); cam.aspect = ancho / alto; cam.fov = cam.aspect < 1 ? 62 : 48; cam.updateProjectionMatrix(); }

function cuadro(dt, ahora) {
  const meta = progreso(); suave = suave === null || quieto ? meta : lerp(suave, meta, 1 - Math.exp(-dt * 9)); const p = suave;
  const angosto = ancho / alto < 1;
  // 0 a .27: caminar · .27 a .42: abrir la calicata · .42 a 1: bajar
  montado = quieto ? +monta : lerp(montado, +monta, 1 - Math.exp(-dt * 4));
  const anda = tramo(p, 0, .3), abre = tramo(p, .27, .42), baja = sat((p - .4) / .56);
  const dist = angosto ? 3.4 : 3.9;
  const z = lerp(3.4, PARED + dist, anda), trote = quieto ? 0 : montado * (1 - abre) * Math.sin(ahora * .0042), y = p < .4 ? lerp(1.6 + montado * .72, .55, abre) + trote * .022 : lerp(.55, -4.75, baja);
  mx = lerp(mx, quieto ? 0 : mira, .06); my = lerp(my, quieto ? 0 : miraY, .06);
  cam.position.set(lerp(0, angosto ? 1.1 : -.75, abre) + mx * .5, y, z);
  const pitch = lerp(lerp(.03, -.05, anda) - montado * .15, -.42, abre) * (1 - tramo(p, .42, .58));
  cam.rotation.set(pitch - my * .05, -mx * .22 * (1 - abre * .8), 0, 'YXZ');
  corte.constant = U.corte.value = lerp(z + 2, PARED, tramo(p, .28, .4)) + (abre > 0 ? 0 : 40);
  const hondo = Math.max(0, -y), baja2 = tramo(p, .2, .29);
  caballo.visible = montado > .02 && baja2 < 1;
  if (caballo.visible) {
    caballo.position.set(cam.position.x * .6, y - .62 - (1 - montado) * .9 - baja2 * 1.3 - trote * .035, z - .28 + baja2 * .6);
    caballo.rotation.set(trote * .035, -mx * .35, 0);
    const [i, d] = caballo.userData.orejas; if (!quieto) { i.rotation.y = Math.max(0, Math.sin(ahora * .0011)) * .7; d.rotation.y = -Math.max(0, Math.sin(ahora * .0009 + 2)) * .7; }
  }
  raices.forEach(([m, n, h]) => m.geometry.setDrawRange(0, Math.floor(n * sat((hondo + 1.15) / h) / 3) * 3));

  if (gl) {
    const e = ESTACIONES[elegida], k = quieto ? 1 : 1 - Math.exp(-dt * 3.2);
    COL.forEach(c => ya[c].lerp(C(e[c]), k)); NUM.forEach(c => ya[c] = lerp(ya[c], e[c], k));
    U.crece.value = ya.crece; U.nieve.value = ya.nieve; U.alto.value = ya.alto; U.t.value = quieto ? 0 : ahora / 1000;
    mSuelo.color.copy(ya.suelo); neblina.color.copy(ya.horiz); sol.color.copy(ya.luz); mUva.color.copy(ya.ub); racimos();
    gl.localClippingEnabled = true; gl.render(escena, cam);
  }
  const o = (id, v) => { const s = $(id).style; s.opacity = v; s.visibility = v > .01 ? 'visible' : 'hidden'; };
  o('portada', 1 - tramo(p, .03, .1)); o('estaciones', 1 - tramo(p, .03, .1)); o('frase', tramo(p, .13, .18) * (1 - tramo(p, .27, .31))); o('regla', tramo(p, .42, .47));
  $('portada').style.transform = `translateY(${-tramo(p, 0, .1) * 60}px)`;
  $('aguja').style.top = $('cm').style.top = sat(hondo / 4.75) * 100 + '%'; $('cm').textContent = Math.round(hondo * 100) + ' cm';
  const c = hondo < .12 ? -1 : hondo < .9 ? 0 : hondo < 1.6 ? 1 : hondo < 2.5 ? 2 : hondo < 3.6 ? 3 : 4;
  if (c !== cap) { cap = c; tarjetas.forEach((t, i) => t.classList.toggle('ya', i === c)); }
  $('barra').classList.toggle('oscura', p > .1);
  return Math.abs(meta - p) > .0004;
}
let corre = false, antes = 0, vivo = 0;
function ciclo(t) {
  const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t;
  const sigue = cuadro(dt, t), r = $('campo').getBoundingClientRect();
  if (r.bottom > 0 && !document.hidden && (!quieto || sigue || t < vivo)) requestAnimationFrame(ciclo); else corre = false;
}
function despertar() { vivo = performance.now() + 200; if (!corre) { corre = true; requestAnimationFrame(ciclo); } }
addEventListener('scroll', despertar, { passive: true });
document.addEventListener('visibilitychange', despertar);
addEventListener('resize', () => { medir(); despertar(); });
medir(); despertar();
