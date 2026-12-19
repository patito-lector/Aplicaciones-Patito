// @ts-nocheck
/* 3D wine-bottle intro: a refractive bottle pinned over four screens, with the
   SOLAR / TINTO switch. Ported from the standalone page to run inside the site:
   everything is scoped to `root`, scrolling comes from the site's Lenis and the
   render loop rides gsap's ticker. initHelio resolves to a cleanup function. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';

export async function initHelio(root, opts) {
  const $ = (id) => root.querySelector('#hx-' + id);
  /* ---------------- constants ---------------- */

  const C = { stage: '#14120b', mustard: '#8c1c2e' /* burgundy accent */, slate: '#626a8a', ink: '#eeede8', label: '#b98a72', divider: '#3f4145', badge: '#606485' };

  const FL = {
    SOLAR: {
      word: 'SOLAR', bg: '#14120b', wordC: '#8c1c2e', copyC: '#eeede8', badge: '#5b1420', badgeTx: '#f3e9e4',
      nav: '#c9b9a6', logo: '#8c1c2e', pillBg: '#8c1c2e', pillTx: '#f3e9e4',
      copy: ['Fruta negra. Taninos firmes. Solar es nuestro tinto insignia,', 'criado en barrica para disfrutar cada copa sin prisa.'],
      sauce: '#22040a', att: '#0e0103', em: '#5a0812', attD: 0.4, ink: '#1b1712', varietal: 'Cabernet Sauvignon', year: 'COSECHA 2021',
    },
    FLARE: {
      word: 'TINTO', bg: '#8c1c2e', wordC: '#14120b', copyC: '#f3e9e4', badge: '#14120b', badgeTx: '#f3e9e4',
      nav: '#f0cfd2', logo: '#14120b', pillBg: '#14120b', pillTx: '#f3e9e4',
      copy: ['Fruta roja y especias. Tinto es nuestro Carménère más vivo,', 'hecho para descorchar en buena compañía.'],
      sauce: '#2a050c', att: '#110104', em: '#640a16', attD: 0.45, ink: '#1b1712', varietal: 'Carménère', year: 'COSECHA 2022',
    },
  };
  const OTHER = { SOLAR: 'FLARE', FLARE: 'SOLAR' };

  // object sheet cells: x, y, w, h (normalised, from top-left)
  const CELLS = [[0.079, 0.114, 0.358, 0.308], [0.586, 0.136, 0.341, 0.286], [0.160, 0.617, 0.213, 0.219], [0.584, 0.649, 0.324, 0.171]];

  const DESK = {
    W: 1440, H: 900,
    logo: { x: 56, y: 58, cap: 34 },
    nav: { cap: 17, y: 58 },
    cart: { x: 1270, y: 58, w: 114, h: 48, cap: 14 },
    order0: { x: 1225, y: 775, w: 159, h: 52, cap: 15 },
    word: { w: 1209, cx: 725, cy: 453 },
    copy0: { x: 55, size: 23, base: [770, 803] },
    badge: { x: 137, y: 252, r: 70 },
    s1: {
      outline: { cap: 163, x: 55, ys: [222, 412, 603] }, copy: { x: 55, size: 23, base: [754, 789] },
      slow: { right: 1338, y: 222, cap: 163 }, burn: { right: 1388, y: 417, cap: 160 },
      pill: { cx: 840, y: 676, w: 160, h: 52, cap: 15 },
    },
    s2: {
      outline: { cap: 124, x: 55, ys: [203, 354, 506] }, copy: { x: 55, size: 23, base: [686, 721] },
      taco: { x: 763, w: 622, h: 555, cy: 453, r: 40 },
    },
    s3: {
      outline: { cap: 124, x: 55, ys: [177, 321, 456] },
      allgood: { right: 1384, y: 244, cap: 132 }, heat: { left: 1036, y: 401, cap: 139 },
      pill: { x: 1226, y: 616, w: 158, h: 50, cap: 15 },
      blurbs: { xs: [55, 477, 825], titleY: [587, 587, 587], bodyY: [[618, 647], [618, 647], [618, 647]], size: 16, oneLine: false },
      dividers: { xs: [420, 768], y0: 572, y1: 664 },
    },
    bottle: { len: 864, cx: 735, cy: 450 },
    objects: [],
  };

  const MOB = {
    W: 390, H: 844, mobile: true,
    logo: { x: 20, y: 34, cap: 20 },
    nav: null,
    cart: { x: 300, y: 34, w: 70, h: 34, cap: 12 },
    order0: { x: 20, y: 760, w: 130, h: 42, cap: 13 },
    word: { w: 350, cx: 195, cy: 470 },
    copy0: { x: 20, size: 17, base: [650], lead: 26, wrap: 350 },
    badge: { x: 300, y: 300, r: 40 },
    s1: {
      outline: { cap: 66, x: 20, ys: [190, 270, 350] }, copy: { x: 20, size: 15, base: [730, 754] },
      slow: { right: 370, y: 585, cap: 66 }, burn: { right: 370, y: 662, cap: 66 },
      pill: { x: 20, y: 800, w: 130, h: 42, cap: 13 },
    },
    s2: {
      outline: { cap: 50, x: 20, ys: [120, 180, 240] }, copy: { x: 20, size: 15, base: [300, 324] },
      taco: { x: 20, w: 350, h: 300, cy: 610, r: 26 },
    },
    s3: {
      outline: { cap: 50, x: 20, ys: [120, 180, 240] },
      allgood: { right: 370, y: 330, cap: 54 }, heat: { right: 370, y: 392, cap: 54 },
      pill: { x: 20, y: 795, w: 130, h: 42, cap: 13 },
      blurbs: { xs: [20, 20, 20], titleY: [600, 660, 720], bodyY: [[620], [680], [740]], size: 15, oneLine: true },
      dividers: null,
    },
    bottle: { len: 330, cx: 195, cy: 470 },
    objects: [],
  };

  const R = 90, LEN = 686;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  /* ---------------- helpers ---------------- */
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const loadImage = (src) => new Promise((res, rej) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async'; im.onload = () => res(im); im.onerror = rej; im.src = src; });

  /* ---------------- state ---------------- */
  let vw = 0, vh = 0, S = 1, OX = 0, OY = 0, L = DESK, CAMZ = 1, KZ = 1;
  let capRatio = 0.735, capCentreFrac = 0.5; // cap-centre distance from line-box top, in em
  let cur = 'SOLAR', sw = null, pw = 0, slide = 0, bottleVisible = true;
  let wordBaseUv = 0.5, wordCapUv = 0.3;
  let timerStart = performance.now();


  /* ---------------- fonts and images ---------------- */
  await Promise.all([document.fonts.load('100px "Anton"'), document.fonts.load('23px "Newsreader"'), document.fonts.load('600 13px "Archivo Narrow"')]);
  {
    const m = document.createElement('canvas').getContext('2d');
    m.font = '100px "Anton"';
    capRatio = m.measureText('H').actualBoundingBoxAscent / 100;
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;font:100px/1 "Anton";white-space:nowrap';
    probe.innerHTML = 'H<span style="display:inline-block;width:0;height:0"></span>';
    document.body.appendChild(probe);
    const baseline = probe.lastChild.offsetTop / 100; // baseline below line-box top, in em
    probe.remove();
    capCentreFrac = baseline - capRatio / 2;
  }
  const imgTaco = await loadImage(opts.photo);
  if (opts.isCancelled()) return () => {};

  /* ---------------- renderer, scene, camera ---------------- */
  const canvas = $('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.stage);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const dir = new THREE.DirectionalLight(0xffffff, 2.2);
  dir.position.set(-0.6, 1, 0.9);
  scene.add(dir, new THREE.AmbientLight(0xffffff, 0.35));
  const camera = new THREE.PerspectiveCamera(18, 1, 1, 20000);

  /* ---------------- page layers ---------------- */
  const unitPlane = new THREE.PlaneGeometry(1, 1);
  const heroUniforms = {
    tA: { value: null }, tB: { value: null }, wA: { value: null }, wB: { value: null }, oA: { value: null }, oB: { value: null },
    cwA: { value: new THREE.Color() }, cwB: { value: new THREE.Color() }, pw: { value: 0 }, baseUv: { value: 0.5 }, capUv: { value: 0.3 },
  };
  const heroMat = new THREE.ShaderMaterial({
    uniforms: heroUniforms,
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tA, tB, wA, wB, oA, oB;
      uniform vec3 cwA, cwB;
      uniform float pw, baseUv, capUv;
      varying vec2 vUv;
      float mask(sampler2D t, vec2 uv){ if (uv.x < 0.0 || uv.x > 1.0) return 0.0; return texture2D(t, uv).a; }
      void main(){
        vec2 uv = vUv;
        float wave = 0.045 * sin(uv.y * 7.0 + pw * 6.28318530718) + 0.025 * sin(uv.y * 15.0 - pw * 9.0);
        float edge = mix(1.12, -0.12, pw) + wave * smoothstep(0.0, 0.15, pw) * (1.0 - smoothstep(0.85, 1.0, pw));
        float onNew = step(edge, uv.x);
        float d = (uv.x - edge) / 0.16;
        float near = exp(-d * d);
        float s = sin((uv.y - baseUv) / capUv * 6.28318530718 + 1.2);
        float bend = 0.07 * near * s * smoothstep(0.0, 0.12, pw) * (1.0 - smoothstep(0.88, 1.0, pw));
        vec3 col = mix(texture2D(tA, uv).rgb, texture2D(tB, uv).rgb, onNew);
        float mOld = mask(wA, uv + vec2(pw * 0.30 + bend, 0.0));
        float mNew = mask(wB, uv + vec2(-(1.0 - pw) * 0.22 + bend, 0.0));
        col = mix(col, cwA, mOld * (1.0 - onNew));
        col = mix(col, cwB, mNew * onNew);
        vec4 ov = onNew > 0.5 ? texture2D(oB, uv) : texture2D(oA, uv);
        col = col * (1.0 - ov.a) + ov.rgb;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sectionMats = [heroMat, new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()];
  const sectionPlanes = sectionMats.map((m) => { const p = new THREE.Mesh(unitPlane, m); p.position.z = -1100; scene.add(p); return p; });

  /* floating objects */
  const sheetTex = new THREE.CanvasTexture(document.createElement('canvas')); // no floating props
  sheetTex.colorSpace = THREE.SRGBColorSpace;
  sheetTex.anisotropy = 4;
  sheetTex.needsUpdate = true;
  const cellMats = CELLS.map(([x, y, w, h]) => {
    const t = sheetTex.clone();
    t.repeat.set(w, h);
    t.offset.set(x, 1 - y - h);
    t.needsUpdate = true;
    return new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide });
  });
  let objects = [];
  function buildObjects() {
    objects.forEach((o) => scene.remove(o.mesh));
    objects = L.objects.map(([sec, cell, x, y, w, rot, par]) => {
      const mesh = new THREE.Mesh(unitPlane, cellMats[cell]);
      scene.add(mesh);
      const [, , cw, ch] = CELLS[cell];
      return { mesh, sec, x, y, w, h: w * (ch / cw), rot, par, phase: Math.random() * Math.PI * 2 };
    });
  }

  /* shadow */
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 256;
  {
    const g = shadowCanvas.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(0,0,0,0.85)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.35)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  }
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadow = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false }));
  shadow.position.z = -1097;
  scene.add(shadow);

  /* ---------------- the bottle ---------------- */
  // Bordeaux-style wine bottle profile: u runs from the base (0) to the lip (686), r in the same units.
  const PU = [0, 2, 4, 8, 14, 22, 32, 400, 418, 436, 452, 466, 480, 494, 510, 530, 600, 652, 656, 660, 680, 684, 686];
  const PR = [0.1, 40, 66, 80, 87, 89.5, 90, 90, 88.5, 84, 76, 66, 55, 45, 38, 35, 34, 33.5, 35.5, 37.5, 37.5, 36, 34];
  const UMAX = 686, FILL = 594; // the wine fills the bottle up to the start of the neck
  function linProfile(u) {
    if (u <= 0) return PR[0];
    for (let i = 1; i < PU.length; i++) if (u <= PU[i]) { const t = (u - PU[i - 1]) / (PU[i] - PU[i - 1]); return PR[i - 1] + t * (PR[i] - PR[i - 1]); }
    return PR[PR.length - 1];
  }
  const raw = []; for (let u = 0; u <= UMAX; u += 2) raw.push(linProfile(u));
  // Gaussian smoothing (sigma 6) rounds the shoulder; the heel and the lip keep their shape.
  const sm = raw.map((r, i) => {
    const u = i * 2;
    if (u < 20 || u > 640) return r;
    let s = 0, w = 0;
    for (let j = i - 10; j <= i + 10; j++) {
      const jj = Math.min(raw.length - 1, Math.max(0, j));
      const d = (j - i) * 2, k = Math.exp(-(d * d) / (2 * 36));
      s += raw[jj] * k; w += k;
    }
    return s / w;
  });
  const prof = (u) => {
    if (u >= UMAX) return sm[sm.length - 1];
    const f = Math.max(0, u) / 2, i = Math.floor(f), t = f - i;
    return sm[i] + t * ((sm[i + 1] ?? sm[i]) - sm[i]);
  };
  // deep wine-bottle punt: the base dome rises 30 units over a 62-unit radius
  const PUNT_R = 62;
  const punt = (r) => 4 + 26 * 0.5 * (1 + Math.cos(Math.PI * Math.min(1, r / PUNT_R)));

  // glass shell: punt, then the outer profile up to the lip
  const glassPts = [];
  for (let k = 0; k <= 20; k++) { const r = PUNT_R * k / 20; glassPts.push(new THREE.Vector2(Math.max(0.01, r), punt(r))); }
  for (let u = 6; u <= UMAX; u += 2) glassPts.push(new THREE.Vector2(prof(u), u));
  const glassGeo = new THREE.LatheGeometry(glassPts, 128);

  // wine: the profile inset by 2.2, resting on the punt, filled up to FILL, closed
  const saucePts = [];
  const sBase = prof(12) - 2.2;
  for (let k = 0; k <= 28; k++) { const r = sBase * k / 28; saucePts.push(new THREE.Vector2(Math.max(0.01, r), Math.max(12, r < PUNT_R ? punt(r) + 2.2 : 12))); }
  for (let u = 14; u < FILL; u += 2) saucePts.push(new THREE.Vector2(prof(u) - 2.2, u));
  saucePts.push(new THREE.Vector2(prof(FILL) - 2.2, FILL));
  saucePts.push(new THREE.Vector2(0.01, FILL));
  const sauceGeo = new THREE.LatheGeometry(saucePts, 128);

  // foil capsule over the neck and lip, with a crimped lower edge and a flat, rounded top
  const CAP_START = 598;
  function buildCapsule() {
    const pts = [];
    pts.push(new THREE.Vector2(prof(CAP_START) + 0.6, CAP_START));
    for (let u = CAP_START + 2; u <= 682; u += 2) {
      const crimp = u < CAP_START + 8 ? 0.8 * Math.sin(((u - CAP_START) / 8) * Math.PI) : 0;
      pts.push(new THREE.Vector2(prof(u) + 1.6 + crimp, u));
    }
    const top = prof(682) + 1.6;
    for (let k = 1; k <= 6; k++) { const a = (k / 6) * (Math.PI / 2); pts.push(new THREE.Vector2(top - 4 + 4 * Math.cos(a), 684 + 4 * Math.sin(a))); }
    pts.push(new THREE.Vector2(0.01, 688));
    return new THREE.LatheGeometry(pts, 128);
  }

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x000000, roughness: 0.02, metalness: 0, transparent: true, opacity: 1,
    blending: THREE.AdditiveBlending, envMapIntensity: 0.55, depthWrite: false,
  });
  const sauceMat = new THREE.MeshPhysicalMaterial({
    transmission: 0.96, roughness: 0.06, ior: 1.38, thickness: 2 * R,
    color: new THREE.Color(FL.SOLAR.sauce), attenuationColor: new THREE.Color(FL.SOLAR.att), attenuationDistance: FL.SOLAR.attD * R,
    specularIntensity: 1, envMapIntensity: 0.35, emissive: new THREE.Color(FL.SOLAR.em), emissiveIntensity: 0.12,
  });
  sauceMat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= pow(clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);',
    );
  };
  const waxMat = new THREE.MeshPhysicalMaterial({
    color: '#141414', metalness: 0.15, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.8,
  });
  // white paper wine label, drawn on canvas (u = around the bottle, v = along it)
  function wineLabel(f) {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 1360;
    const g = c.getContext('2d');
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, 2048, 1360);
    const cx = 1024, ink = FL[f].ink, wine = '#5c0b16';
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    // sun emblem
    g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 6;
    g.beginPath(); g.arc(cx, 230, 34, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, r0 = 52, r1 = i % 2 ? 78 : 96;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, 230 + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, 230 + Math.sin(a) * r1); g.stroke();
    }
    // house
    g.font = '600 56px "Archivo Narrow"';
    const house = 'ALTOS DEL ROBLE';
    g.letterSpacing = '10px';
    g.fillText(house, cx + 5, 410);
    g.fillRect(cx - 300, 450, 600, 4);
    // wine name, fitted to width
    g.letterSpacing = '0px';
    g.font = '100px "Anton"';
    const m = g.measureText(FL[f].word), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    g.save(); g.translate(cx, 800); g.scale(640 / w, 1);
    g.font = '330px "Anton"'; g.scale(100 / 330, 1);
    g.fillStyle = ink; g.fillText(FL[f].word, 0, 0);
    g.restore();
    // varietal + details
    g.fillStyle = wine;
    g.font = 'italic 70px "Newsreader"';
    g.fillText(FL[f].varietal, cx, 945);
    g.fillStyle = ink;
    g.font = '600 40px "Archivo Narrow"';
    g.letterSpacing = '10px';
    g.fillText('VINO TINTO · RESERVA', cx + 5, 1050);
    g.fillRect(cx - 300, 1100, 600, 3);
    g.font = '500 34px "Archivo Narrow"';
    g.fillText(FL[f].year + ' · 750 ML · 14% VOL', cx + 5, 1170);
    g.letterSpacing = '0px';
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  const labelPaper = { SOLAR: wineLabel('SOLAR'), FLARE: wineLabel('FLARE') };
  const labelMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: labelPaper.SOLAR, roughness: 0.85, envMapIntensity: 0.6 });

  const yawG = new THREE.Group(), tiltG = new THREE.Group(), orientG = new THREE.Group(), rollG = new THREE.Group();
  orientG.rotation.z = -Math.PI / 2;
  yawG.add(tiltG); tiltG.add(orientG); orientG.add(rollG);
  const sauceMesh = new THREE.Mesh(sauceGeo, sauceMat);
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  const waxMesh = new THREE.Mesh(buildCapsule(), waxMat);
  // red wine band showing just below the capsule, as in the neck of a real bottle
  const bandPts = []; for (let u = 576; u <= 598; u += 2) bandPts.push(new THREE.Vector2(prof(u) - 1.2, u));
  const bandMesh = new THREE.Mesh(new THREE.LatheGeometry(bandPts, 96), new THREE.MeshPhysicalMaterial({ color: '#5e0912', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.9 }));
  const labelGeo = new THREE.CylinderGeometry(R + 0.8, R + 0.8, 230, 128, 1, true, THREE.MathUtils.degToRad(-125), THREE.MathUtils.degToRad(250));
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 190;
  glassMesh.renderOrder = 2;
  rollG.add(sauceMesh, bandMesh, waxMesh, labelMesh, glassMesh);
  scene.add(yawG);

  function applyFlavourMaterials(f) {
    const F = FL[f];
    sauceMat.color.set(F.sauce);
    sauceMat.attenuationColor.set(F.att);
    sauceMat.attenuationDistance = F.attD * R;
    sauceMat.emissive.set(F.em);
    labelMat.map = labelPaper[f];
  }

  /* ---------------- canvas textures for the page ---------------- */
  const X = (x) => OX + x * S;
  const Y = (y) => OY + y * S;
  function makeCanvas() {
    const c = document.createElement('canvas');
    c.width = Math.round(vw * DPR); c.height = Math.round(vh * DPR);
    const g = c.getContext('2d');
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    return [c, g];
  }
  function toTex(c, premult = false) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.premultiplyAlpha = premult;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    return t;
  }
  const antonPx = (cap) => (cap * S) / capRatio;
  function antonLine(g, text, cap, x, cy, { align = 'left', stroke = false, color = C.ink, maxW } = {}) {
    g.font = `${antonPx(cap)}px "Anton"`;
    g.textAlign = align;
    g.textBaseline = 'alphabetic';
    const by = Y(cy) + (cap * S) / 2;
    if (stroke) {
      g.lineWidth = 1.7 * S; g.lineJoin = 'round'; g.strokeStyle = color;
      maxW ? g.strokeText(text, X(x), by, maxW) : g.strokeText(text, X(x), by);
    } else {
      g.fillStyle = color;
      maxW ? g.fillText(text, X(x), by, maxW) : g.fillText(text, X(x), by);
    }
  }
  function serifLines(g, lines, size, x, baselines, color) {
    g.font = `${size * S}px "Newsreader"`;
    g.fillStyle = color; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    lines.forEach((t, i) => g.fillText(t, X(x), Y(baselines[i])));
  }
  function wrap(g, text, maxW) {
    const words = text.split(' '), out = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    }
    if (line) out.push(line);
    return out;
  }
  function spaced(g, text, x, y, ls) {
    let cx = x;
    for (const ch of text) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + ls; }
  }
  function fill(g, color) { g.fillStyle = color; g.fillRect(0, 0, vw, vh); }
  function outlineBlock(g, o, lines) {
    const maxW = L.mobile ? (L.W - 2 * o.x) * S : undefined;
    lines.forEach((t, i) => antonLine(g, t, o.cap, o.x, o.ys[i], { stroke: true, color: C.ink, maxW }));
  }

  let heroTex = {}, secTex = [];
  function buildHeroTextures(f) {
    const F = FL[f];
    // 1. static: background + copy
    const [c1, g1] = makeCanvas();
    fill(g1, F.bg);
    const cp = L.copy0;
    if (L.mobile) {
      g1.font = `${cp.size * S}px "Newsreader"`;
      const lines = wrap(g1, F.copy.join(' '), cp.wrap * S);
      serifLines(g1, lines, cp.size, cp.x, lines.map((_, i) => cp.base[0] + i * cp.lead), F.copyC);
    } else serifLines(g1, F.copy, cp.size, cp.x, cp.base, F.copyC);
    // 2. word mask, ink width fitted exactly
    const [c2, g2] = makeCanvas();
    g2.font = '100px "Anton"';
    const m0 = g2.measureText(F.word);
    const ink0 = m0.actualBoundingBoxLeft + m0.actualBoundingBoxRight;
    const fs = (100 * L.word.w * S) / ink0;
    g2.font = `${fs}px "Anton"`;
    const m = g2.measureText(F.word);
    const cap = capRatio * fs;
    const baseY = Y(L.word.cy) + cap / 2;
    g2.fillStyle = '#fff'; g2.textBaseline = 'alphabetic'; g2.textAlign = 'left';
    g2.fillText(F.word, X(L.word.cx) - (L.word.w * S) / 2 + m.actualBoundingBoxLeft, baseY);
    wordBaseUv = 1 - baseY / vh;
    wordCapUv = cap / vh;
    // 3. overlay: NEW starburst
    const [c3, g3] = makeCanvas();
    const b = L.badge, r = b.r * S, bx = X(b.x), by = Y(b.y), N = 22;
    g3.beginPath();
    for (let i = 0; i < N * 2; i++) {
      const a = (i / (N * 2)) * Math.PI * 2 - Math.PI / 2, rr = i % 2 === 0 ? r : r * (1 - 0.14);
      g3[i ? 'lineTo' : 'moveTo'](bx + Math.cos(a) * rr, by + Math.sin(a) * rr);
    }
    g3.closePath();
    g3.fillStyle = F.badge; g3.fill();
    g3.font = `${0.52 * r}px "Anton"`;
    g3.fillStyle = F.badgeTx; g3.textAlign = 'center'; g3.textBaseline = 'alphabetic';
    g3.fillText('NUEVO', bx, by + 0.2 * r);
    return { st: toTex(c1), word: toTex(c2), ov: toTex(c3, true) };
  }
  function buildSectionTextures() {
    const out = [];
    // section 1
    {
      const [c, g] = makeCanvas(); fill(g, C.stage);
      const s = L.s1;
      outlineBlock(g, s.outline, ['CADA', 'COPA', 'CUENTA.']);
      serifLines(g, ['Uvas cosechadas a mano. Roble francés.', 'Un final largo que invita a otra copa.'], s.copy.size, s.copy.x, s.copy.base, C.ink);
      out.push(toTex(c));
    }
    // section 2
    {
      const [c, g] = makeCanvas(); fill(g, C.stage);
      const s = L.s2;
      outlineBlock(g, s.outline, ['CATAS ENTRE', 'BARRICAS, EN', 'LA BODEGA.']);
      serifLines(g, ['Recorre la bodega y prueba cada añada.', 'Te guiamos copa a copa, sin apuro.'], s.copy.size, s.copy.x, s.copy.base, C.ink);
      const t = s.taco, x = X(t.x), w = t.w * S, h = t.h * S, y = Y(t.cy) - h / 2;
      g.save();
      g.beginPath(); g.roundRect(x, y, w, h, t.r * S); g.clip();
      const k = Math.max(w / imgTaco.naturalWidth, h / imgTaco.naturalHeight);
      const iw = imgTaco.naturalWidth * k, ih = imgTaco.naturalHeight * k;
      g.drawImage(imgTaco, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
      g.restore();
      out.push(toTex(c));
    }
    // section 3
    {
      const [c, g] = makeCanvas(); fill(g, C.stage);
      const s = L.s3;
      outlineBlock(g, s.outline, ['HECHO', 'SIN', 'ATAJOS.']);
      const B = [
        ['COSECHA A MANO', ['Racimo por racimo,', 'sin atajos.']],
        ['GUARDA EN BARRICA', ['Roble francés que suma', 'capas de sabor.']],
        ['CATAS GUIADAS', ['Visita la bodega y', 'prueba cada añada.']],
      ];
      const bl = s.blurbs;
      B.forEach(([title, body], i) => {
        g.font = `600 ${13 * S}px "Archivo Narrow"`;
        g.fillStyle = C.label; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        spaced(g, title, X(bl.xs[i]), Y(bl.titleY[i]), 1.4 * S);
        const lines = bl.oneLine ? [body.join(' ')] : body;
        serifLines(g, lines, bl.size, bl.xs[i], bl.bodyY[i], C.ink);
      });
      if (s.dividers) {
        g.fillStyle = C.divider;
        s.dividers.xs.forEach((dx) => g.fillRect(Math.round(X(dx)), Y(s.dividers.y0), 1, (s.dividers.y1 - s.dividers.y0) * S));
      }
      out.push(toTex(c));
    }
    return out;
  }
  function rebuildTextures() {
    Object.values(heroTex).forEach((h) => Object.values(h).forEach((t) => t.dispose()));
    secTex.forEach((t) => t.dispose());
    heroTex = { SOLAR: buildHeroTextures('SOLAR'), FLARE: buildHeroTextures('FLARE') };
    secTex = buildSectionTextures();
    secTex.forEach((t, i) => { sectionMats[i + 1].map = t; sectionMats[i + 1].needsUpdate = true; });
    heroUniforms.baseUv.value = wordBaseUv;
    heroUniforms.capUv.value = wordCapUv;
    bindHero(cur, sw ? sw.to : cur);
  }
  function bindHero(a, b) {
    const A = heroTex[a], B = heroTex[b], u = heroUniforms;
    u.tA.value = A.st; u.wA.value = A.word; u.oA.value = A.ov; u.cwA.value.set(FL[a].wordC);
    u.tB.value = B.st; u.wB.value = B.word; u.oB.value = B.ov; u.cwB.value.set(FL[b].wordC);
  }

  /* ---------------- DOM layer ---------------- */
  const secs = [0, 1, 2, 3].map((i) => $('s' + i));
  const navLinks = [...root.querySelectorAll('.hx-nav')];
  const heroColourEls = []; // { el, kind, cx, flavour }
  function placeAnton(el, cap, { x, right, cy }) {
    const fs = antonPx(cap);
    el.style.fontSize = fs + 'px';
    el.style.top = Y(cy) - capCentreFrac * fs + 'px';
    if (right !== undefined) { el.style.left = 'auto'; el.style.right = vw - X(right) + 'px'; } else { el.style.right = 'auto'; el.style.left = X(x) + 'px'; }
  }
  function placePill(el, p) {
    const w = p.w * S, h = p.h * S, fs = antonPx(p.cap);
    const left = p.cx !== undefined ? X(p.cx) - w / 2 : X(p.x);
    Object.assign(el.style, { left: left + 'px', top: Y(p.y) - h / 2 + 'px', width: w + 'px', height: h + 'px', fontSize: fs + 'px' });
    el.firstElementChild.style.transform = `translateY(${(0.5 - capCentreFrac) * fs}px)`;
    return left + w / 2;
  }
  function layoutDOM() {
    secs.forEach((s) => (s.style.height = vh + 'px'));
    placeAnton($('logo'), L.logo.cap, { x: L.logo.x, cy: L.logo.y });
    heroColourEls.length = 0;
    heroColourEls.push({ el: $('logo'), kind: 'logo', cx: X(L.logo.x) + $('logo').offsetWidth / 2 });
    navLinks.forEach((a) => {
      if (!L.nav) { a.style.display = 'none'; return; }
      a.style.display = '';
      placeAnton(a, L.nav.cap, { x: +a.dataset.x, cy: L.nav.y });
      heroColourEls.push({ el: a, kind: 'nav', cx: X(+a.dataset.x) + a.offsetWidth / 2 });
    });
    heroColourEls.push({ el: $('cart'), kind: 'pill', cx: placePill($('cart'), L.cart) });
    heroColourEls.push({ el: $('order0'), kind: 'pill', cx: placePill($('order0'), L.order0) });
    placePill($('order1'), L.s1.pill);
    placePill($('order3'), L.s3.pill);
    placeAnton($('slow'), L.s1.slow.cap, { right: L.s1.slow.right, cy: L.s1.slow.y });
    placeAnton($('burn'), L.s1.burn.cap, { right: L.s1.burn.right, cy: L.s1.burn.y });
    placeAnton($('allgood'), L.s3.allgood.cap, { right: L.s3.allgood.right, cy: L.s3.allgood.y });
    const h = L.s3.heat;
    placeAnton($('heat'), h.cap, h.left !== undefined ? { x: h.left, cy: h.y } : { right: h.right, cy: h.y });
    const wb = $('wordBtn'), ww = L.word.w * S, wh = 0.4 * ww;
    Object.assign(wb.style, { left: X(L.word.cx) - ww / 2 + 'px', top: Y(L.word.cy) - wh / 2 + 'px', width: ww + 'px', height: wh + 'px' });
    heroColourEls.forEach((e) => paintEl(e, sw ? (e.flavour || cur) : cur));
  }
  function paintEl(e, f) {
    e.flavour = f;
    const F = FL[f];
    if (e.kind === 'logo') e.el.style.color = F.logo;
    else if (e.kind === 'nav') e.el.style.color = F.nav;
    else { e.el.style.backgroundColor = F.pillBg; e.el.style.color = F.pillTx; }
  }
  function setScreenReaderCopy(f) {
    $('srWord').textContent = FL[f].word;
    $('srCopy').textContent = FL[f].copy.join(' ');
  }

  /* ---------------- layout ---------------- */
  function resize() {
    vw = window.innerWidth; vh = window.innerHeight;
    L = vw < 820 || vw / vh < 0.9 ? MOB : DESK;
    S = Math.min(vw / L.W, vh / L.H);
    OX = (vw - L.W * S) / 2; OY = (vh - L.H * S) / 2;
    renderer.setSize(vw, vh);
    camera.aspect = vw / vh;
    CAMZ = vh / 2 / Math.tan(THREE.MathUtils.degToRad(9));
    camera.position.set(0, 0, CAMZ);
    camera.near = 10; camera.far = CAMZ + 4000;
    camera.updateProjectionMatrix();
    KZ = (CAMZ + 1100) / CAMZ;
    sectionPlanes.forEach((p) => p.scale.set(vw * KZ, vh * KZ, 1));
    buildObjects();
    rebuildTextures();
    layoutDOM();
    root.style.setProperty('--hx-vh', vh + 'px');
  }

  /* ---------------- flavour switch ---------------- */
  function startSwitch() {
    if (sw || reduced) return;
    const to = OTHER[cur];
    sw = { t0: performance.now() / 1000, to, swapped: false };
    bindHero(cur, to);
  }
  $('wordBtn').addEventListener('click', startSwitch);
  function updateSwitch(t) {
    if (!sw) { pw = 0; slide = 0; bottleVisible = true; return; }
    const e = t - sw.t0, D = vw * 0.5 + 0.8 * L.bottle.len * S;
    if (e < 0.43) { const q = e / 0.43; slide = -D * q * q * q; bottleVisible = true; }
    else if (e < 0.9) bottleVisible = false;
    else { const q = Math.min(1, (e - 0.9) / 0.45); slide = D * Math.pow(1 - q, 3); bottleVisible = true; }
    if (e >= 0.43 && !sw.swapped) { applyFlavourMaterials(sw.to); setScreenReaderCopy(sw.to); sw.swapped = true; }
    pw = e < 0.23 ? 0 : e > 1.07 ? 1 : easeInOut((e - 0.23) / 0.84);
    const edgePx = (1.12 - 1.24 * pw) * vw;
    heroColourEls.forEach((el) => { if (el.flavour !== sw.to && edgePx <= el.cx) paintEl(el, sw.to); });
    if (e >= 1.35) {
      cur = sw.to; sw = null; pw = 0; slide = 0; bottleVisible = true;
      bindHero(cur, cur);
      heroColourEls.forEach((el) => paintEl(el, cur));
      timerStart = performance.now();
    }
  }

  /* ---------------- frame ---------------- */
  let first = true;
  function frame(now) {
    const top = root.getBoundingClientRect().top + window.scrollY;
    const raw = window.scrollY - top;
    if (raw > 4 * vh || raw < -vh) return; // off screen: skip the GPU work
    const scroll = Math.min(Math.max(raw, 0), 3 * vh);
    const t = now / 1000;
    const sc = scroll / vh;

    // autoplay
    if (!reduced) {
      if (sw || sc >= 0.25 || document.visibilityState !== 'visible') timerStart = now;
      else if (now - timerStart > 4000) startSwitch();
    }
    updateSwitch(performance.now() / 1000);
    heroUniforms.pw.value = pw;

    // page planes
    sectionPlanes.forEach((p, i) => { p.position.y = -(i * vh - scroll) * KZ; });

    // objects
    const kO = (CAMZ + 1099) / CAMZ;
    for (const o of objects) {
      const d = scroll - o.sec * vh;
      let sy = Y(o.y) + o.sec * vh - scroll - d * (o.par - 1);
      let rot = o.rot;
      if (o.par > 1) rot += d * 0.00045;
      else if (!reduced) { sy += Math.sin(t * 0.9 + o.phase) * 3; rot += Math.sin(t * 0.6 + o.phase) * 0.02; }
      const w = o.w * S, h = o.h * S;
      const visible = sy > -300 - h && sy < vh + 300 + h;
      o.mesh.visible = visible;
      if (!visible) continue;
      o.mesh.position.set((X(o.x) - vw / 2) * kO, (vh / 2 - sy) * kO, -1099);
      o.mesh.scale.set(w * kO, h * kO, 1);
      o.mesh.rotation.z = rot;
    }

    // bottle
    const len = L.bottle.len * S, bs = len / LEN;
    const z = R * bs + 30, mag = CAMZ / (CAMZ - z);
    const cx = X(L.bottle.cx), cy = Y(L.bottle.cy);
    const baseX = cx - len / 2 + slide;
    yawG.visible = bottleVisible;
    yawG.position.set((baseX - vw / 2) / mag, (vh / 2 - cy) / mag, z);
    yawG.scale.setScalar(bs / mag);
    const yawP = smooth(2.25, 3.0, sc);
    yawG.rotation.y = 0.7 * yawP;
    tiltG.rotation.z = -0.087 * (1 - smooth(0, 0.9, sc));
    rollG.rotation.y = 0.55 + sc * Math.PI;

    // shadow
    const kS = (CAMZ + 1097) / CAMZ;
    shadow.visible = bottleVisible;
    shadow.position.set((cx + 10 * S + slide - vw / 2) * kS, (vh / 2 - (cy + 0.95 * R * bs)) * kS, -1097);
    shadow.scale.set(len * (1.05 - 0.3 * yawP) * kS, 1.2 * R * bs * kS, 1);

    renderer.render(scene, camera);
    if (first) { first = false; $('veil').style.opacity = '0'; }
  }

  let resizeTimer = 0;
  // Phones change the height while the address bar shows and hides: ignore those small
  // height-only changes so the scene isn't rebuilt (and the page doesn't shift) mid-scroll.
  const onResize = () => {
    if (window.innerWidth === vw && Math.abs(window.innerHeight - vh) < 160) return;
    clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 120);
  };
  window.addEventListener('resize', onResize);
  setScreenReaderCopy(cur);
  resize();
  // gsap's ticker runs after Lenis has moved the page, so canvas and DOM stay in step
  const tick = () => frame(performance.now());
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener('resize', onResize);
    clearTimeout(resizeTimer);
    $('wordBtn').removeEventListener('click', startSwitch);
    scene.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => { Object.values(x).forEach((v) => v?.isTexture && v.dispose()); x.dispose(); }); });
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
