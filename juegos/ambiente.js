// Sonidos de fondo creados en el momento: no hay archivos de audio que descargar.
const Ambiente = (() => {
  let ctx, salida, actual = 'silencio', nodos = [], reloj, volumen = 0.5;
  function abrir() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      salida = ctx.createGain(); salida.gain.value = volumen; salida.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  // Ruido marrón: grave y parejo, más suave que el ruido blanco.
  function ruido() {
    const n = ctx.sampleRate * 6, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let u = 0;
    for (let i = 0; i < n; i++) { u = (u + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = u * 3.5; }
    // Une el final con el comienzo para que no se note la vuelta.
    const c = ctx.sampleRate / 2;
    for (let i = 0; i < c; i++) d[n - c + i] = d[n - c + i] * (1 - i / c) + d[i] * (i / c);
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.5; return s;
  }
  function capa(tipo, frec, gan) {
    const s = ruido(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = tipo; f.frequency.value = frec;
    g.gain.value = 0; g.gain.linearRampToValueAtTime(gan, ctx.currentTime + 2);
    s.connect(f).connect(g).connect(salida); s.start(); nodos.push({ s, g });
  }
  function chasquido(frec, gan, dura) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(frec, t); o.frequency.exponentialRampToValueAtTime(frec / 3, t + dura);
    g.gain.setValueAtTime(gan, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    o.connect(g).connect(salida); o.start(); o.stop(t + dura);
  }
  function parar() {
    clearTimeout(reloj);
    for (const { s, g } of nodos) {
      const t = ctx.currentTime;
      g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.3); s.stop(t + 1.5);
    }
    nodos = [];
  }
  function poner(cual) {
    actual = cual;
    document.body.classList.toggle('llueve', cual === 'lluvia');
    if (cual === 'silencio') { if (ctx) parar(); return; }
    abrir(); parar();
    if (cual === 'lluvia') {
      capa('lowpass', 500, 0.5); capa('highpass', 1200, 2.2);
      const gota = () => { chasquido(900 + Math.random() * 1400, 0.012, 0.05); reloj = setTimeout(gota, 80 + Math.random() * 500); };
      gota();
    } else {
      capa('lowpass', 220, 0.9);
      const brasa = () => {
        chasquido(500 + Math.random() * 2500, 0.03 + Math.random() * 0.1, 0.02 + Math.random() * 0.03);
        reloj = setTimeout(brasa, Math.random() < 0.3 ? 50 : 200 + Math.random() * 1300);
      };
      brasa();
    }
  }
  // Campanita suave al encontrar una palabra. Solo suena si hay un ambiente puesto.
  function campana(notas = [523, 784]) {
    if (actual === 'silencio' || !ctx) return;
    notas.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.14;
      o.frequency.value = f; g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g).connect(salida); o.start(t); o.stop(t + 1.5);
    });
  }
  // Al salir de la app el sonido se calla, y vuelve al regresar.
  document.addEventListener('visibilitychange', () => {
    if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
  });
  return { poner, campana, get actual() { return actual; }, get volumen() { return volumen; },
    set volumen(v) { volumen = v; if (salida) salida.gain.setTargetAtTime(v, ctx.currentTime, 0.05); } };
})();
