// Lo que cambia en el mundo durante un día con evento: el clima, los adornos y el gorrito de Patito.
// EVENTOS3D(kit) recibe las ayudas de mundo.js y devuelve arma(evento) → { g, gorro, mueve }.
const EVENTOS3D = kit => {
  const { T, V, G, M, B, caja, cil, aro, cono, tubo, memo, mat, instancias, libro3, brillo, az, NEG } = kit;
  // Cosas que caen: n copias que bajan, se mecen y vuelven a empezar arriba
  const cae = (g, geo, m, n, o) => {
    const k = new T.InstancedMesh(geo, m, n), d = new T.Object3D(), c = new T.Color(); k.frustumCulled = false; g.add(k);
    const ps = Array.from({ length: n }, (_, i) => { k.setColorAt(i, c.set(o.cs[i % o.cs.length])); return { x: az(-7, 7), y: az(0, 7), z: az(-3.4, 6), v: az(...o.v), a: az(6.28), t: az(...o.t) }; });
    return (t, dt) => { ps.forEach((p, i) => { p.y -= p.v * dt; if (p.y < 0) { p.y = 7; p.x = -7 + (p.x * 7.13 + 57) % 14; } d.position.set(p.x + Math.sin(t * .9 + p.a) * o.m, p.y, p.z); d.rotation.set(o.gira * (t + p.a), o.gira * (t * .7 + p.a), o.gira ? p.a : 0); d.scale.setScalar(p.t); if (o.largo) d.scale.y = p.t * o.largo; d.updateMatrix(); k.setMatrixAt(i, d.matrix); }); k.instanceMatrix.needsUpdate = true; };
  };
  const corazon = () => memo('corazonE', () => { const s = new T.Shape(); s.moveTo(0, -.1); s.bezierCurveTo(-.17, .02, -.1, .14, 0, .06); s.bezierCurveTo(.1, .14, .17, .02, 0, -.1); return new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false, curveSegments: 6 }); });
  const cono2 = (g, r, h, c, y, o = {}) => M(g, cono(r, h, 24), c, 0, y, 0, o);
  const E = {
    lluvia(g, h) {
      const gota = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55 });
      const f = cae(g, memo('gota', () => new T.CylinderGeometry(.007, .007, .3, 4)), gota, 420, { cs: ['#dcecf8', '#c3dcef'], v: [7, 9], t: [.7, 1.2], m: 0, gira: 0 });
      const on = [], mo = i => { const m = new T.MeshBasicMaterial({ color: '#eaf5fc', transparent: true, depthWrite: false }), a = new T.Mesh(memo('onda', () => new T.RingGeometry(.8, 1, 24)), m); a.rotation.x = -Math.PI / 2; a.position.set(az(-4, 4), .09, az(1.4, 4.6)); g.add(a); on.push([a, i / 9]); }; for (let i = 0; i < 9; i++) mo(i);
      // un paraguas para Patito, apoyado en el hombro
      const p = G(.36, .35, -.12); p.rotation.set(-.16, 0, -.12); h.add(p); p.position.y -= .5; M(p, cil(.016, .016, 1.35, 8), '#8a4f2f', 0, .3, 0);
      for (let i = 0; i < 8; i++) M(p, new T.SphereGeometry(.62, 6, 10, i * .7854, .7854, 0, 1.15), mat(i % 2 ? '#fff6ea' : '#e07fa8', { side: T.DoubleSide }), 0, .5, 0, { e: [1, .8, 1] }); B(p, '#f5c518', 0, 1.01, 0, .035);
      return (t, dt) => { f(t, dt); on.forEach(([a, q]) => { const k = (t * .8 + q * 3) % 1; a.scale.setScalar(.04 + k * .2); a.material.opacity = (1 - k) * .7; }); };
    },
    navidad(g, h) {
      const f = cae(g, memo('copo', () => new T.SphereGeometry(.03, 6, 5)), new T.MeshBasicMaterial({ color: '#fff' }), 260, { cs: ['#ffffff'], v: [.5, .9], t: [.6, 1.4], m: .25, gira: 0 });
      const a = G(-3.1, 0, -.35); a.scale.setScalar(.98); g.add(a); M(a, cil(.12, .14, .3), '#8a4f2f', 0, .15, 0); [0, 1, 2, 3].forEach(i => cono2(a, .72 - i * .15, .75, i % 2 ? '#3f8a5e' : '#4b9a6b', .6 + i * .38));
      const lz = []; for (let i = 0; i < 34; i++) { const y = .38 + i / 34 * 1.5, r = .68 - i / 34 * .52, an = i * 2.1; const m = B(a, ['#e0394a', '#f5c518', '#fff6e6', '#6fb7d6'][i % 4], Math.cos(an) * r, y, Math.sin(an) * r, .05); lz.push(m); }
      const e = B(a, brillo, 0, 2.16, 0, .1); e.rotation.z = .8;
      [['#e0394a', '#fff6e6', .42, .5, .3], ['#8ed6f5', '#7d3459', -.35, .62, .24], ['#f5c518', '#c0405a', .12, .78, .2]].forEach(([c, d, x, z, k]) => { M(a, caja(k, k * .8, k, .02), c, x, k * .4, z); M(a, caja(k * .2, k * .82, k * 1.03, .01), d, x, k * .4, z); M(a, caja(k * 1.03, k * .82, k * .2, .01), d, x, k * .4, z); });
      M(h, aro(.27, .065), '#fffaf4', 0, .38, -.02, { r: [1.5, 0, 0] }); M(h, tubo([V(0, .38, -.02), V(.02, .56, -.03), V(.12, .7, -.04), V(.27, .66, -.02)], .13), '#d8323f'); M(h, new T.SphereGeometry(.25, 20, 12, 0, 6.3, 0, 1.6), '#d8323f', 0, .39, -.02); B(h, '#fffaf4', .33, .6, -.01, .085);
      return (t, dt) => { f(t, dt); lz.forEach((m, i) => m.scale.setScalar(.045 + .014 * Math.sin(t * 3 + i * 1.7))); };
    },
    terror(g, h) {
      const cal = (x, z, k, r) => { const c = G(x, 0, z, r); c.scale.setScalar(k); g.add(c); for (let i = 0; i < 8; i++) B(c, i % 2 ? '#f08a36' : '#e67a2a', Math.cos(i * .785) * .13, .2, Math.sin(i * .785) * .13, .17, .2, .17); M(c, cil(.025, .04, .14), '#5b7a3c', 0, .44, 0, { r: [0, 0, .2] }); [-.09, .09].forEach(s => M(c, cono(.045, .07, 3), brillo, s, .25, .29, { r: [-.15, 0, 0], s: false })); M(c, caja(.17, .035, .03, .01), brillo, 0, .14, .295, { s: false }); };
      cal(-1.62, 1.7, .8, .2); cal(-4.1, .7, 1.05, .5); cal(3.0, 1.35, .75, -.4); cal(2.55, -.75, .6, -.2); cal(-3.0, 3.6, .9, .3);
      const mu = [0, 1, 2, 3, 4].map(i => { const m = G(); g.add(m); B(m, '#3a2a44', 0, 0, 0, .08, .07, .06); const al = [-1, 1].map(s => { const w = G(s * .05, 0, 0), sh = new T.Shape(); sh.moveTo(0, .05); sh.quadraticCurveTo(s * .16, .13, s * .3, .03); sh.quadraticCurveTo(s * .22, .02, s * .19, -.05); sh.quadraticCurveTo(s * .12, 0, s * .08, -.06); sh.lineTo(0, -.04); M(w, new T.ShapeGeometry(sh, 6), mat('#4a3557', { side: T.DoubleSide }), 0, 0, 0, { s: false }); m.add(w); return w; }); [-1, 1].forEach(s => B(m, '#ffd98a', s * .03, .015, .055, .012)); return { m, al, i }; });
      // un fantasmita curioso
      const fa = G(-3.05, .5, -.3); g.add(fa); const F = mat('#fdfaff', { emissive: '#b9a6ff', emissiveIntensity: .35 }); B(fa, F, 0, .3, 0, .22, .24, .2); M(fa, cil(.215, .26, .32, 18), F, 0, .13, 0); for (let i = 0; i < 6; i++) B(fa, F, Math.cos(i * 1.05) * .19, -.03, Math.sin(i * 1.05) * .19, .08); [-.075, .075].forEach(x => B(fa, NEG, x, .32, .185, .026, .036, .015)); B(fa, NEG, 0, .23, .205, .022, .028, .012); [-.14, .14].forEach(x => B(fa, '#f3a9c6', x, .25, .165, .03, .02, .015));
      M(h, cil(.42, .44, .03, 28), '#5b3a6e', 0, .4, -.03, { r: [-.08, 0, 0] }); cono2(h, .25, .5, '#6b4682', .65, { r: [-.12, 0, -.14] }); M(h, cil(.235, .25, .07, 24), '#f08a36', 0, .45, -.03, { r: [-.1, 0, -.03] }); M(h, caja(.1, .09, .03, .01), '#f5c518', 0, .45, .215);
      return t => { mu.forEach(({ m, al, i }) => { const a = t * (.35 + i * .05) + i * 1.3; m.position.set(Math.cos(a) * (2.6 + i * .35), 2.5 + Math.sin(t * 1.3 + i) * .3 + i * .12, -1.2 + Math.sin(a) * 1.6); m.rotation.y = Math.sin(a) * .5; al.forEach((w, j) => w.rotation.y = (j ? -1 : 1) * Math.sin(t * 13 + i) * .8); }); fa.position.y = .52 + Math.sin(t * 1.4) * .12; fa.rotation.y = .3 + Math.sin(t * .7) * .4; };
    },
    amor(g, h) {
      const f = cae(g, corazon(), new T.MeshBasicMaterial({ color: '#fff', side: T.DoubleSide }), 110, { cs: ['#e0487e', '#f3a9c6', '#fff1f5', '#f08ca5'], v: [.35, .7], t: [.5, 1.1], m: .4, gira: .9 });
      const gl = [[-3.1, -.3, '#e0487e'], [-3.4, -.1, '#f3a9c6'], [-2.85, 0, '#fff1f5'], [3.0, -.3, '#f3a9c6'], [3.25, -.1, '#e0487e']].map(([x, z, c], i) => { const q = G(x, 0, z), y = 1.75 + i % 3 * .28; g.add(q); const b = G(0, y, 0); q.add(b); M(b, corazon(), mat(c, { roughness: .3 }), 0, .1, 0, { e: [2.6, 2.6, 5] }); M(q, cil(.006, .006, y, 5), '#fff6ea', 0, y / 2, 0, { s: false }); return q; });
      [-1, 1].forEach(s => B(h, '#e0487e', s * .13, .47, .05, .12, .085, .06, { r: [0, 0, s * .35] })); B(h, '#f7a9c8', 0, .465, .08, .05);
      return (t, dt) => { f(t, dt); gl.forEach((q, i) => { q.rotation.z = Math.sin(t * .8 + i) * .05; q.rotation.x = Math.cos(t * .6 + i) * .03; }); };
    },
    libro(g, h) {
      const f = cae(g, memo('papelito', () => new T.PlaneGeometry(.09, .06)), new T.MeshBasicMaterial({ color: '#fff', side: T.DoubleSide }), 190, { cs: ['#e0487e', '#f5c518', '#6fb7d6', '#8fbf6f', '#b9a1e0', '#fff6e6'], v: [.6, 1.1], t: [.8, 1.4], m: .35, gira: 2.4 });
      const vu = ['romance', 'misterio', 'romantasy', 'historica'].map((k, i) => { const b = libro3(k); b.scale.setScalar(.8); g.add(b); return { b, i }; });
      cono2(h, .2, .46, '#6fb7d6', .62, { r: [0, 0, -.12] }); [[.47, .19], [.57, .14], [.67, .095]].forEach(([y, r], i) => M(h, aro(r, .018), ['#f5c518', '#fff6e6', '#e0487e'][i], (y - .4) * .1, y, 0, { r: [1.57, .12, 0] })); B(h, '#f5c518', .035, .87, 0, .065);
      return (t, dt) => { f(t, dt); vu.forEach(({ b, i }) => { const a = i * 1.57 + t * .22; b.position.set(Math.cos(a) * 2.7, 2.15 + Math.sin(t * 1.1 + i * 2) * .16, -.7 + Math.sin(a) * .7); b.rotation.set(Math.sin(t + i) * .15, Math.sin(t * .6 + i) * .5, Math.sin(t * .9 + i * 2) * .14); }); };
    }
  };
  // Gorritos que se ganan con las historias
  const H = {
    detective(h) { const c = '#b98a5a', d = '#8a5f3a'; M(h, new T.SphereGeometry(.31, 24, 12, 0, 6.3, 0, 1.45), c, 0, .26, -.02, { e: [1.12, 1, 1.05] }); [-1, 1].forEach(s => M(h, cil(.17, .17, .025, 20), d, 0, .3, s * .3, { e: [1.1, 1, .85], r: [s * .22, 0, 0] })); [-.12, 0, .12].forEach(x => M(h, aro(.335, .008, Math.PI), d, x, .27, -.02, { r: [0, Math.PI / 2, 0], s: false })); B(h, d, 0, .585, -.02, .045); [-1, 1].forEach(s => B(h, d, s * .06, .6, -.02, .06, .025, .035)); },
    flores(h) { for (let i = 0; i < 12; i++) { const a = i * .5236, x = Math.cos(a) * .31, z = Math.sin(a) * .3 - .01; B(h, '#6fae55', x, .37, z, .06, .03, .05); const c = ['#f7a9c8', '#fff', '#f5c518', '#b9a1f0'][i % 4]; for (let k = 0; k < 5; k++) B(h, c, x + Math.cos(k * 1.257) * .035, .405 + Math.sin(k * 1.257) * .02, z + Math.sin(k * 1.257) * .035, .03); B(h, i % 4 === 2 ? '#fff' : '#f5a03a', x, .425, z, .022); } },
    graduado(h) { M(h, cil(.27, .29, .15, 24), '#3c4a78', 0, .43, -.02); M(h, caja(.74, .035, .74, .015), '#3c4a78', 0, .53, -.02, { r: [0, .6, 0] }); B(h, '#f5c518', 0, .56, -.02, .03); M(h, tubo([V(0, .555, -.02), V(.18, .56, .1), V(.3, .5, .18), V(.31, .34, .19)], .012), '#f5c518'); M(h, cono(.035, .1, 10), '#f5c518', .31, .3, .19); },
    boina(h) { const c = '#a8577f'; B(h, c, .05, .46, -.03, .37, .12, .34, { r: [0, 0, -.18] }); M(h, aro(.27, .035), '#8c4468', 0, .39, -.01, { r: [1.57, 0, 0] }); M(h, cil(.012, .016, .08, 8), c, .07, .59, -.03, { r: [0, 0, -.18] }); },
    marino(h) { M(h, cil(.36, .29, .15, 28), '#ffffff', 0, .49, -.02, { r: [-.08, 0, 0] }); M(h, cil(.285, .285, .1, 28), '#34507f', 0, .4, -.02, { r: [-.06, 0, 0] }); M(h, cil(.2, .2, .022, 24), '#26365a', 0, .37, .2, { r: [.28, 0, 0], e: [1.2, 1, .8] }); B(h, '#f5c518', 0, .42, .27, .05, .05, .02); },
    lana(h) { M(h, new T.SphereGeometry(.335, 24, 14, 0, 6.3, 0, 1.5), '#f3b0cb', 0, .22, -.02, { e: [1.06, 1.05, 1.02] }); M(h, aro(.335, .055), '#fff1da', 0, .28, -.02, { r: [1.57, 0, 0] }); for (let i = 0; i < 8; i++) { const a = i * .785; B(h, '#fff1da', Math.cos(a) * .285, .43, Math.sin(a) * .275 - .02, .03); } for (let i = 0; i < 9; i++) B(h, '#fff1da', Math.cos(i * 2.4) * .05, .6 + i % 3 * .025, Math.sin(i * 2.4) * .05 - .02, .06); },
    explora(h) { const c = '#d9b57c'; M(h, cil(.5, .52, .028, 32), c, 0, .37, -.02, { r: [-.06, 0, 0] }); M(h, new T.SphereGeometry(.29, 24, 12, 0, 6.3, 0, 1.57), c, 0, .37, -.02, { e: [1, .92, 1] }); M(h, cil(.293, .297, .07, 28), '#7a5236', 0, .41, -.02); B(h, '#6fae55', .27, .47, .08, .03, .1, .05, { r: [0, 0, -.3] }); }
  };
  const arma = id => { const g = G(), gorro = G(); return { g, gorro, mueve: E[id](g, gorro) }; };
  arma.gorro = id => { const h = G(); H[id] ? H[id](h) : E[id](G(), h); return h; };
  return arma;
};
