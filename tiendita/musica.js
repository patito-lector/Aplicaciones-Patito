// La música y los sonidos de cada lugar. Se componen y tocan en vivo: no hay archivos de audio.
// Musica.toca(lugar, hora, evento, { est, amb }) empieza o cambia con un fundido; Musica.calla() la apaga.
// est: la estación (lugar, calma, foco, piano o silencio). amb: sonidos de ambiente que se suman.
const Musica = (() => {
  const MAYOR = [0, 2, 4, 5, 7, 9, 11], LIDIO = [0, 2, 4, 6, 7, 9, 11], DORICO = [0, 2, 3, 5, 7, 9, 10], MENOR = [0, 2, 3, 5, 7, 8, 11];
  // bpm, tono (nota MIDI), modo, pulsos por compás, acordes (grados), timbre de la melodía y ambiente
  const TEMAS = {
    jardin:    { bpm: 84, tono: 60, modo: MAYOR, p: 3, ac: [0, 5, 3, 4, 0, 2, 3, 4], tim: 'caja', amb: ['pajaros'], s: 11 },
    atardecer: { bpm: 72, tono: 58, modo: MAYOR, p: 4, ac: [0, 5, 1, 4, 2, 5, 3, 4], tim: 'kalimba', amb: ['pajaros'], s: 23 },
    campo:     { bpm: 92, tono: 62, modo: MAYOR, p: 3, ac: [0, 3, 0, 4, 5, 3, 1, 4], tim: 'kalimba', amb: ['pajaros', 'viento'], s: 37 },
    bosque:    { bpm: 70, tono: 57, modo: LIDIO, p: 4, ac: [0, 1, 0, 1, 5, 2, 1, 4], tim: 'flauta', amb: ['pajaros', 'viento'], s: 41 },
    playa:     { bpm: 80, tono: 60, modo: MAYOR, p: 4, ac: [3, 0, 3, 0, 1, 4, 0, 5], tim: 'marimba', amb: ['olas'], s: 53 },
    ciudad:    { bpm: 76, tono: 56, modo: MAYOR, p: 4, ac: [1, 4, 0, 5, 1, 4, 2, 5], tim: 'piano', amb: ['murmullo'], s: 67 },
    nieve:     { bpm: 74, tono: 63, modo: MAYOR, p: 3, ac: [0, 4, 5, 2, 3, 0, 1, 4], tim: 'caja', amb: ['viento', 'cascabel'], s: 71 },
    noche:     { bpm: 62, tono: 57, modo: DORICO, p: 4, ac: [0, 3, 0, 6, 2, 3, 0, 4], tim: 'piano', amb: ['grillos'], s: 83 }
  };
  // Estaciones para bajar el ritmo o concentrarse. No repiten una melodía: eligen notas suaves sobre la marcha.
  const ESTACIONES = {
    calma: { bpm: 46, tono: 57, modo: MAYOR, p: 4, ac: [0, 3, 0, 5, 3, 0, 1, 4], amb: [], estilo: 'calma', s: 5 },
    foco:  { bpm: 68, tono: 55, modo: MAYOR, p: 4, ac: [3, 2, 1, 5, 3, 2, 1, 4], amb: [], estilo: 'foco', s: 7 },
    piano: { bpm: 54, tono: 60, modo: MAYOR, p: 3, ac: [0, 4, 5, 3, 0, 2, 3, 4], amb: [], estilo: 'piano', s: 9 },
    silencio: { bpm: 60, tono: 60, modo: MAYOR, p: 4, ac: [0, 0, 0, 0, 0, 0, 0, 0], amb: [], estilo: 'silencio', s: 3 }
  };
  const TIMBRE = { // [armónico, volumen, duración] de cada parcial
    caja: [[1, 1, 1.5], [4, .22, .5], [9.2, .05, .16]], kalimba: [[1, 1, 1.1], [2.02, .18, .5], [5.4, .12, .12]], marimba: [[1, 1, .7], [3.95, .24, .16]],
    fieltro: [[1, 1, 2.6], [2, .16, 1.4], [3, .04, .6]], piano: [[1, 1, 1.6], [2, .32, 1], [3, .13, .6], [4, .05, .4]], flauta: [[1, 1, .9], [2, .12, .8]]
  };
  // Cómo cambia la música en los días con evento
  const AIRES = { lluvia: { amb: ['lluvia'], bpm: .92, tim: 'piano' }, terror: { modo: MENOR, amb: ['grillos', 'viento'], tim: 'caja', bpm: .9 }, navidad: { amb: ['cascabel'], tim: 'caja' }, amor: { bpm: .95 }, libro: { bpm: 1.1 } };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  // Escribe la melodía de un lugar: frase A, A variada, B y A de nuevo. Con la misma semilla sale siempre igual.
  const compone = T => {
    let s = T.s; const az = () => (s = s * 16807 % 2147483647) / 2147483647, n = T.p * 2;
    const ritmos = n === 8 ? [[0, 3, 4], [0, 2, 4, 6], [0, 4], [0, 3, 6], [2, 4, 5, 6]] : [[0, 2, 4], [0, 4], [0, 3, 4], [0, 2, 3, 4]];
    const cerca = (x, gr) => { for (let d = 0; d < 7; d++) for (const y of [x + d, x - d]) if ([0, 2, 4].includes(((y - gr) % 7 + 7) % 7)) return y; return x; };
    const frase = ini => { let x = ini; return [0, 1, 2, 3].map(c => { const gr = T.ac[c + (ini > 9 ? 4 : 0)], r = c === 3 ? [0] : ritmos[Math.floor(az() * ritmos.length)];
      return r.map((t, i) => { x += Math.round((az() - .5) * 4); if (i === 0 || t === n / 2) x = cerca(x, gr); x = Math.max(5, Math.min(14, x)); if (c === 3) x = cerca(x, gr); return [t, x, (r[i + 1] ?? n) - t]; }); }); };
    const a = frase(8), b = frase(10), a2 = a.map((c, i) => i === 3 ? [[0, cerca(7, T.ac[7]), n]] : c);
    return [...a, ...b, ...a2, ...b.slice(0, 3), [[0, 7, n]]];
  };

  const motor = (ctx, lugar, hora, ev, op = {}) => {
    const es = ESTACIONES[op.est], T0 = es || TEMAS[lugar] || TEMAS.jardin, AI = es ? {} : AIRES[ev] || {}, T = { ...T0, ...AI, bpm: T0.bpm * (AI.bpm || 1) * (es ? 1 : .88), amb: AI.amb ? [...T0.amb.filter(a => a === 'olas' || a === 'murmullo'), ...AI.amb] : T0.amb }, noche = hora === 'noche', mel = compone(T), beat = 60 / (T.bpm * (noche ? .92 : 1)), oct = beat / 2;
    const sal = ctx.createGain(), seco = ctx.createGain(), comp = ctx.createDynamicsCompressor(), mus = ctx.createGain(), aire = ctx.createGain(), tibio = ctx.createBiquadFilter(), eco = ctx.createConvolver(), mojado = ctx.createGain(); sal.gain.value = 0;
    const L = Math.floor(ctx.sampleRate * (es ? 3.6 : 2.6)), ir = ctx.createBuffer(2, L, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / L) ** 3.2; }
    eco.buffer = ir; mojado.gain.value = es ? .5 : .34; tibio.type = 'lowpass'; tibio.frequency.value = es ? 2100 : 3400; tibio.Q.value = .3; seco.connect(comp); seco.connect(eco); eco.connect(mojado).connect(comp); comp.connect(tibio).connect(mus).connect(sal); aire.connect(sal); mus.gain.value = op.m ?? 1; aire.gain.value = op.a ?? 1; sal.connect(ctx.destination);
    const fijos = [];
    const suena = (f, t, v, partes, ata = .006, k = 1) => partes.forEach(([a, q, d]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * a; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * q, t + ata); g.gain.exponentialRampToValueAtTime(.0001, t + ata + d * k); o.connect(g).connect(seco); o.start(t); o.stop(t + ata + d * k + .02); });
    const colchon = (f, t, d, v) => { const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = Math.random() * 8 - 4; l.type = 'lowpass'; l.frequency.value = 700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.linearRampToValueAtTime(0, t + d * 1.15); o.connect(l).connect(g).connect(seco); o.start(t); o.stop(t + d * 1.2); };
    // Ambiente continuo, hecho con ruido filtrado que sube y baja
    const ruido = (tipo, fr, q, v, lento) => { const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = b.getChannelData(0); let u = 0; for (let i = 0; i < d.length; i++) { u = u * .97 + (Math.random() * 2 - 1) * .03; d[i] = u * 6; } for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[d.length - 2000 + i] * (1 - k); }
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), o = ctx.createOscillator(), og = ctx.createGain(); s.buffer = b; s.loop = true; s.loopEnd = 4 - 2000 / ctx.sampleRate; f.type = tipo; f.frequency.value = fr; f.Q.value = q; g.gain.value = v; o.frequency.value = lento; og.gain.value = v * .75; o.connect(og).connect(g.gain); s.connect(f).connect(g).connect(aire); s.start(); o.start(); fijos.push(s, o); };
    const amb0 = noche && lugar !== 'nieve' && !es ? [...T.amb.filter(a => a !== 'pajaros'), ...(T.amb.includes('grillos') ? [] : ['grillos'])] : T.amb, amb = [...new Set([...amb0, ...(op.amb || [])])];
    if (amb.includes('olas')) { ruido('lowpass', 620, .3, .07, .11); ruido('highpass', 1800, .3, .018, .11); } if (amb.includes('lluvia')) { ruido('highpass', 1300, .3, .05, .13); ruido('lowpass', 480, .3, .045, .09); } if (amb.includes('viento')) ruido('bandpass', 420, .7, .05, .07); if (amb.includes('murmullo')) ruido('lowpass', 260, .4, .06, .05); if (amb.includes('fuego')) { ruido('lowpass', 190, .4, .1, .17); ruido('bandpass', 900, .5, .012, .31); }
    const chispa = t => { const n = 60, b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .03), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n); const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 2200; g.gain.value = .02 + Math.random() * .06; s.connect(f).connect(g).connect(aire); s.start(t); };
    const roce = (t, v, fr, d) => { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * d), ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2; const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = .6; g.gain.value = v; s.connect(f).connect(g).connect(seco); s.start(t); };
    const pio = t => { const f = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), g = ctx.createGain(), a = t + i * .13; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f * (1.25 - i % 2 * .4), a + .08); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.011, a + .015); g.gain.linearRampToValueAtTime(0, a + .1); o.connect(g).connect(aire); o.start(a); o.stop(a + .12); } };
    const grillo = t => { for (let i = 0; i < 3; i++) { const o = ctx.createOscillator(), g = ctx.createGain(), a = t + i * .065; o.frequency.value = 4100; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.0055, a + .012); g.gain.linearRampToValueAtTime(0, a + .045); o.connect(g).connect(aire); o.start(a); o.stop(a + .06); } };
    let c = 0;
    return {
      sal, fijos, mus, aire,
      compas(t) { // agenda un compás y devuelve cuánto dura
        const gr = T.ac[c % 8], n = T.p * 2, D = n * oct, nota = i => T.tono + 12 * Math.floor(i / 7) + T.modo[(i % 7 + 7) % 7], vez = c % 24;
        if (es) {
          const PENTA = [0, 1, 2, 4, 5], ac7 = [0, 2, 4, 6].map(k => nota(gr + k)), sorteo = a => a[Math.floor(Math.random() * a.length)], cerca = [0, 2, 4, 7, 9];
          if (T.estilo === 'calma') {
            colchon(hz(nota(gr) - 12), t, D, .03); ac7.slice(0, 3).forEach(m => colchon(hz(m), t, D, .02)); colchon(hz(nota(gr + 4) + 12), t + beat, D * .7, .006);
            [0, 2.5, 5].forEach((k, i) => { if (Math.random() < [.85, .55, .4][i]) suena(hz(nota(gr + sorteo(cerca))), t + k * oct + Math.random() * .12, .045, TIMBRE.fieltro, .03, 1.5); });
            if (c % 4 === 3 && Math.random() < .6) suena(hz(T.tono + 24 + T.modo[sorteo(PENTA)]), t + beat * 2.5, .016, TIMBRE.caja, .01, 1.8);
          } else if (T.estilo === 'foco') {
            const g2 = t + beat * 2; ac7.forEach((m, i) => { suena(hz(m), t + i * .012, .03, TIMBRE.fieltro, .02, .9); suena(hz(m), g2 + oct * 1.12 + i * .012, .018, TIMBRE.fieltro, .02, .7); }); ac7.slice(0, 3).forEach(m => colchon(hz(m), t, D, .008));
            suena(hz(nota(gr) - 24), t, .11, [[1, 1, .9], [2, .25, .5]], .015); suena(hz(nota(gr + 4) - 24), g2 + oct, .06, [[1, 1, .6]], .015);
            [0, 2.5].forEach(k => suena(52, t + k * beat, .1, [[1, 1, .16]], .004)); [1, 3].forEach(k => roce(t + k * beat, .035, 1700, .12)); for (let k = 0; k < 8; k++) roce(t + (k + (k % 2 ? .14 : 0)) * oct, k % 2 ? .008 : .013, 5200, .05);
            if (c % 2 && Math.random() < .5) suena(hz(nota(gr + sorteo(cerca)) + 12), t + beat * (1 + Math.floor(Math.random() * 3)), .018, TIMBRE.kalimba, .01, 1.2);
          } else if (T.estilo === 'piano') {
            suena(hz(nota(gr) - 12), t, .075, TIMBRE.fieltro, .02, 1.2); [4, 7, 9, 7, 4].forEach((k, i) => { if (i < 3 || Math.random() < .6) suena(hz(nota(gr + k) - 12), t + (i + 1) * oct + Math.random() * .02, .034, TIMBRE.fieltro, .02, .9); });
            if (c % 8 !== 7) suena(hz(nota(gr + sorteo([0, 2, 4])) + 12), t + Math.random() * .02, .05, TIMBRE.fieltro, .02, 1.3); if (Math.random() < .4) suena(hz(nota(gr + sorteo([1, 2, 4])) + 12), t + beat * 2, .036, TIMBRE.fieltro, .02, 1.1);
            colchon(hz(nota(gr)), t, D, .01); colchon(hz(nota(gr + 4)), t, D, .008);
          }
        } else {
        suena(hz(nota(gr) - 24 + (gr > 4 ? -12 : 0) + 12), t, .1, [[1, 1, 1.5], [2, .2, .8]], .012); if (T.p === 4) suena(hz(nota(gr + 4) - 12), t + beat * 2, .05, [[1, 1, 1]], .012);
        [0, 2, 4].forEach(k => colchon(hz(nota(gr + k)), t, D, .016));
        const dib = n === 8 ? [0, 2, 4, 6, 4, 2, 4, 2] : [0, 4, 2, 6, 4, 2];
        for (let i = 1; i < n; i++) if (i % 2 === 0 || (c + i) % 3) suena(hz(nota(gr + dib[i])), t + (i + (i % 2 ? .12 : 0)) * oct + Math.random() * .012, .028 + (i % 2 ? 0 : .008), TIMBRE.kalimba, .006, .8);
        // La melodía descansa un tercio del tiempo
        if (vez < 16) mel[vez].forEach(([k, x, d]) => suena(hz(nota(x)), t + (k + (k % 2 ? .12 : 0)) * oct + Math.random() * .01, noche ? .05 : .066, TIMBRE[T.tim], T.tim === 'flauta' ? .07 : .006, .8 + d * .14));
        }
        if (amb.includes('pajaros') && Math.random() < .3) pio(t + Math.random() * D); if (amb.includes('grillos')) for (let b = 0; b < T.p; b++) if (Math.random() < .55) grillo(t + b * beat + Math.random() * .1);
        if (amb.includes('fuego')) for (let k = 0; k < D * 5; k++) if (Math.random() < .5) chispa(t + Math.random() * D);
        if (amb.includes('cascabel')) for (let b = 0; b < T.p; b++) suena(5200 + b * 170, t + b * beat, .006, [[1, 1, .12], [1.34, .8, .1]], .003);
        c++; return D;
      }
    };
  };

  let ctx = null, act = null, vol = { m: 1, a: 1 }, sig = 0, clave = '', reloj = 0;
  const suelta = (m, t) => { m.sal.gain.cancelScheduledValues(ctx.currentTime); m.sal.gain.setTargetAtTime(0, ctx.currentTime, t / 4); setTimeout(() => { m.fijos.forEach(f => { try { f.stop(); } catch (e) { /* ya paró */ } }); m.sal.disconnect(); }, t * 1000 + 300); };
  const late = () => { if (act && ctx.state === 'running') while (sig < ctx.currentTime + 1.4) { if (sig < ctx.currentTime) sig = ctx.currentTime + .05; sig += act.compas(sig); } };
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : act && ctx.resume(); });
  return {
    TEMAS, motor,
    // De 0 a 1, para la música y el ambiente por separado
    volumen(m, a) { vol = { m, a }; if (act) { act.mus.gain.setTargetAtTime(m, ctx.currentTime, .08); act.aire.gain.setTargetAtTime(a, ctx.currentTime, .08); } },
    toca(lugar, hora, ev, op = {}) {
      const k = lugar + (hora === 'noche' ? ' noche' : '') + (ev || '') + '/' + (op.est || '') + '/' + (op.amb || []).join(); if (k === clave) return;
      try {
        ctx = ctx || new (window.AudioContext || webkitAudioContext)(); if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); if (act) suelta(act, 1.6);
        clave = k; act = motor(ctx, lugar, hora, ev, { ...op, ...vol }); sig = ctx.currentTime + .25; act.sal.gain.setTargetAtTime(1.1, ctx.currentTime, .9); late(); if (!reloj) reloj = setInterval(late, 300);
      } catch (e) { /* sin audio */ }
    },
    calla() { if (act) suelta(act, .6); act = null; clave = ''; clearInterval(reloj); reloj = 0; }
  };
})();
