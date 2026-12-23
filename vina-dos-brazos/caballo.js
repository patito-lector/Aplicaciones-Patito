// Caballo castaño visto desde la montura. El origen queda bajo la persona que monta; el cuello avanza hacia -z.
import * as T from './lib/three.module.min.js';
T.ColorManagement.enabled = false;
let s = 97; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * rnd();
const lerp = (a, b, t) => a + (b - a) * t;

// Cortes del cuello y la cabeza: z, altura del centro, medio ancho, medio alto
const CORTES = [[.34, -.5, .3, .32], [.1, -.37, .235, .3], [-.15, -.245, .185, .27], [-.4, -.14, .148, .235], [-.62, -.06, .122, .195], [-.8, -.005, .108, .158], [-.92, .03, .108, .13], [-1.02, .02, .116, .122], [-1.14, -.055, .112, .12], [-1.3, -.2, .088, .105], [-1.46, -.36, .066, .08], [-1.54, -.45, .05, .05]];
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function corte(z) {
  let i = 0; while (i < CORTES.length - 2 && z < CORTES[i + 1][0]) i++;
  const q = k => CORTES[Math.min(CORTES.length - 1, Math.max(0, k))], t = Math.min(1, Math.max(0, (z - q(i)[0]) / (q(i + 1)[0] - q(i)[0])));
  return [1, 2, 3].map(k => cr(q(i - 1)[k], q(i)[k], q(i + 1)[k], q(i + 2)[k], t));
}
// Punto sobre la piel: a = 0 es la cresta, ±π/2 los costados; e = separación de la piel
function piel(z, a, e = 0) {
  const [y, w, h] = corte(z), fino = z > -.9 ? 1 - .3 * Math.max(0, Math.cos(a)) : 1;
  return new T.Vector3(Math.sin(a) * (w * fino + e), y + Math.cos(a) * (h + e), z);
}
const lona = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };
const malla = (pos, idx, extra = {}) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); for (const k in extra) g.setAttribute(k, new T.Float32BufferAttribute(extra[k][0], extra[k][1])); g.setIndex(idx); g.computeVertexNormals(); return g; };

export function crearCaballo(chico) {
  const yo = new T.Group(), tiempo = { value: 0 };
  const bayo = new T.Color('#96502b'), sombra = new T.Color('#4a2414'), negro = new T.Color('#1d1413');

  /* Pelaje: vetas cortas siguiendo el cuello */
  const pelo = lona(512, 512, (x, w, h) => { x.fillStyle = '#e2e2e2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { x.strokeStyle = i % 2 ? '#fff' : '#a9a29c'; x.globalAlpha = entre(.08, .3); x.lineWidth = entre(.5, 1.3); const a = rnd() * w, b = rnd() * h; x.beginPath(); x.moveTo(a, b); x.lineTo(a + entre(-3, 3), b + entre(6, 18)); x.stroke(); } });
  pelo.wrapS = pelo.wrapT = T.RepeatWrapping;
  const mPelo = new T.MeshPhongMaterial({ map: pelo, vertexColors: true, specular: '#4a2c1c', shininess: 14, fog: false });
  {
    const N = 70, K = 40, pos = [], col = [], uv = [], ix = [];
    for (let i = 0; i <= N; i++) { const z = lerp(.34, -1.54, i / N); for (let k = 0; k <= K; k++) { const a = (k / K - .5) * Math.PI * 2, p = piel(z, a); pos.push(p.x, p.y, p.z); uv.push(k / K * 4, i / N * 5);
      const c = bayo.clone().lerp(sombra, Math.min(1, Math.pow(Math.abs(a) / 2.6, 2) + .55 * Math.exp(-a * a * 9))).multiplyScalar(.94 + .06 * Math.sin(z * 23 + a * 5)); col.push(c.r, c.g, c.b);
      if (i < N && k < K) { const q = i * (K + 1) + k; ix.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } }
    yo.add(new T.Mesh(malla(pos, ix, { color: [col, 3], uv: [uv, 2] }), Object.assign(mPelo, { side: T.DoubleSide })));
  }

  /* Orejas: hoja acopada, más ancha al medio, con la punta oscura y vuelta hacia adentro */
  const orejas = [-1, 1].map(l => {
    const N = 26, K = 26, L = .205, pos = [], col = [], uv = [], ix = [];
    for (let i = 0; i <= N; i++) { const u = i / N, r = .054 * Math.pow(Math.sin(Math.PI * Math.min(1, .2 + u * .8)), .78) * (1 - .12 * u) + .0008, cx = l * (.016 * Math.sin(u * 2.4) - .03 * u * u), cz = -.016 * Math.sin(u * Math.PI) + .012 * u * u;
      for (let k = 0; k <= K; k++) { const a = lerp(-2.45, 2.45, k / K), filo = Math.pow(Math.abs(a) / 2.45, 6); pos.push(cx + Math.sin(a) * r * (1 - filo * .18), u * L, cz + Math.cos(a) * r * .72); uv.push(k / K * 1.2, u * .8);
        const c = bayo.clone().lerp(sombra, .25 + .3 * Math.abs(Math.sin(a))).lerp(negro, Math.min(1, Math.pow(u, 3) * .95 + filo * .75)); col.push(c.r, c.g, c.b); if (i < N && k < K) { const q = i * (K + 1) + k; ix.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } }
    const g = new T.Group(); g.add(new T.Mesh(malla(pos, ix, { color: [col, 3], uv: [uv, 2] }), mPelo)); g.position.set(l * .07, .118, -.985); g.rotation.set(-.1, l * .25, -l * .16); yo.add(g); return g;
  });

  /* Crin: cintas con textura de hebras y brillo de cabello */
  const hebras = lona(128, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.lineCap = 'round'; for (let i = 0; i < 95; i++) { const a = entre(8, w - 8), b = w / 2 + (a - w / 2) * entre(.25, .95), g = Math.floor(entre(90, 255)); x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = entre(1.4, 4.2); x.beginPath(); x.moveTo(a, -4); x.quadraticCurveTo(a + entre(-7, 7), h * .5, b, h * entre(.66, .99)); x.stroke(); } });
  const mCrin = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { m: { value: hebras }, t: tiempo },
    vertexShader: `attribute vec3 tangente;attribute vec2 dato;uniform float t;varying vec2 u;varying vec3 vt,vn,ve;varying float vr;
    void main(){u=uv;vr=dato.x;vec3 p=position;float k=uv.y*uv.y;float v=sin(t*1.7+dato.x*9.+p.z*4.)*.6+sin(t*3.1+dato.x*31.)*.4;p.x+=v*.012*k;p.z+=v*.01*k;p.y+=abs(v)*.006*k;
    vt=normalize(mat3(modelMatrix)*tangente);vn=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);ve=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D m;varying vec2 u;varying vec3 vt,vn,ve;varying float vr;
    void main(){vec4 h=texture2D(m,vec2(u.x,1.-u.y));if(h.a<.42)discard;vec3 T=normalize(vt+vn*(h.r-.6)*.22);vec3 L=normalize(vec3(.35,.8,-.45));vec3 H=normalize(L+normalize(ve));
    float s=sqrt(max(0.,1.-pow(dot(T,H),2.)));float d=sqrt(max(0.,1.-pow(dot(T,L),2.)));vec3 c=mix(vec3(.075,.05,.05),vec3(.2,.115,.085),h.r*.7+vr*.3);c=mix(c,vec3(.36,.19,.11),smoothstep(.55,1.,u.y)*.55*vr);
    c*=.55+.65*d;c+=vec3(.62,.44,.34)*pow(s,46.)*(.08+.26*h.r)*(.5+.5*vr);c+=vec3(.3,.34,.42)*pow(s,16.)*.13*h.r;c*=mix(.88,1.,smoothstep(0.,.12,u.y));gl_FragColor=vec4(c,1.);}` });
  {
    const pos = [], nor = [], tan = [], uv = [], dat = [], ix = [], J = 12; let base = 0;
    const cinta = (camino, ancho, dir) => { // camino(j) devuelve [punto, normal]
      const r = rnd(), P = []; for (let j = 0; j <= J; j++) P.push(camino(j / J));
      for (let j = 0; j <= J; j++) { const [p, n] = P[j], t = P[Math.min(J, j + 1)][0].clone().sub(P[Math.max(0, j - 1)][0]).normalize(), b = dir ? dir.clone() : new T.Vector3().crossVectors(n, t).normalize(), w = ancho * (1 - .5 * Math.pow(j / J, 2)) * Math.min(1, .3 + j / J * 4);
        for (const q of [-1, 1]) { pos.push(p.x + b.x * w * q, p.y + b.y * w * q, p.z + b.z * w * q); const nn = n.clone().addScaledVector(b, q * .5).normalize(); nor.push(nn.x, nn.y, nn.z); tan.push(t.x, t.y, t.z); uv.push(q * .5 + .5, j / J); dat.push(r, 0); }
        if (j < J) { const k = base + j * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
      base += (J + 1) * 2; };
    const n = chico ? 300 : 460;
    for (let i = 0; i < n; i++) { // capas: primero las de abajo, más largas
      const cap = i / n, z0 = lerp(.12, -.83, rnd()), l = rnd() < .93 ? 1 : -1, largo = (l < 0 ? entre(.2, .42) : lerp(1.95, 1.35, cap) * entre(.8, 1.08)), cae = l < 0 ? entre(.05, .12) : entre(.2, .36), alza = lerp(.004, .024, cap), onda = entre(0, 6), amp = entre(.004, .016), a0 = entre(-.07, .05);
      cinta(u => { const z = z0 + cae * Math.pow(u, 1.25) + Math.sin(u * 5 + onda) * amp, a = a0 * (1 - u) + l * largo * Math.pow(u, 1.12), e = alza + .02 * Math.sin(Math.min(1, u * 1.6) * Math.PI) * (.5 + cap) + .012 * u, p = piel(z, a, e), c = piel(z, a, e + .02); return [p, c.sub(p).normalize()]; }, l < 0 ? entre(.005, .009) : entre(.018, .032));
    }
    for (let i = 0; i < (chico ? 34 : 52); i++) { // tupé: cae hacia adelante entre las orejas
      const x0 = entre(-.02, .02), g = x0 * 2.2 + entre(-.045, .05), L = entre(.14, .34), alto = entre(.004, .034) * (1 - Math.abs(x0) * 22), sale = entre(-.025, .02);
      cinta(u => { const z = -.925 + sale - L * u, p = piel(z, 0, .004 + alto * Math.sin(Math.min(1, u * 1.5) * Math.PI)); p.x = lerp(x0, g, Math.pow(u, .7)); return [p, new T.Vector3(p.x * 4, 1, .1).normalize()]; }, entre(.006, .012), new T.Vector3(1, entre(-.5, .5), entre(-.3, .3)).normalize());
    }
    const g = new T.BufferGeometry(); [['position', pos, 3], ['normal', nor, 3], ['tangente', tan, 3], ['uv', uv, 2], ['dato', dat, 2]].forEach(([k, v, q]) => g.setAttribute(k, new T.Float32BufferAttribute(v, q))); g.setIndex(ix);
    const crin = new T.Mesh(g, mCrin); crin.frustumCulled = false; yo.add(crin);
  }

  /* Cabezada y riendas */
  const cuero = new T.MeshPhongMaterial({ color: '#8a4a26', specular: '#d99a6a', shininess: 45, side: T.DoubleSide, fog: false }), hilo = new T.MeshBasicMaterial({ color: '#e6c08c', side: T.DoubleSide, fog: false }), bronce = new T.MeshPhongMaterial({ color: '#c99a45', specular: '#fff0c0', shininess: 90, fog: false });
  const correa = (z, ancho, e, m, tope = 2.1, incl = 0) => { const pos = [], ix = [], K = 44; for (let k = 0; k <= K; k++) { const a = lerp(-tope, tope, k / K); for (const q of [-.5, .5]) { const p = piel(z + q * ancho + incl * Math.abs(a), a, e); pos.push(p.x, p.y, p.z); } if (k < K) { const b = k * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } yo.add(new T.Mesh(malla(pos, ix), m)); };
  correa(-.885, .03, .009, cuero, 2.1, -.03); correa(-.874, .0022, .0105, hilo, 2.1, -.03); correa(-.896, .0022, .0105, hilo, 2.1, -.03);
  [-1, 1].forEach(l => {
    const h = new T.Mesh(new T.TorusGeometry(.017, .0042, 8, 20), bronce); h.position.copy(piel(-.922, l * 1.25, .013)); h.rotation.y = l * 1.2; yo.add(h);
    const C = new T.CatmullRomCurve3([[.125, -.3, -1.25], [.17, -.17, -1.0], [.2, -.12, -.72], [.225, -.115, -.42], [.215, -.09, -.15], [.12, -.02, .1], [.03, .02, .3]].map(p => new T.Vector3(p[0] * l, p[1], p[2]))), pos = [], ix = [], hp = [], K = 60;
    for (let k = 0; k <= K; k++) { const p = C.getPoint(k / K); for (const q of [-1, 1]) { pos.push(p.x + q * l * .0035, p.y + q * .0095, p.z); hp.push(p.x + l * .003 + q * l * .0006, p.y + .006 + q * .0009, p.z); } if (k < K) { const b = k * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const r = new T.Mesh(malla(pos, ix), cuero); yo.add(r, new T.Mesh(malla(hp, ix), hilo));
  });

  /* Movimiento de orejas y crin */
  yo.userData.vivir = ms => { const t = ms / 1000; tiempo.value = t; orejas.forEach((o, i) => { const l = i ? 1 : -1, g = Math.max(0, Math.sin(t * (i ? .83 : 1.07) + i * 2)); o.rotation.y = l * (.25 + Math.pow(g, 4) * 1.0); o.rotation.x = -.1 + Math.pow(Math.max(0, Math.sin(t * .61 + i * 3)), 12) * .22; }); };
  yo.scale.setScalar(1.16);
  return yo;
}
