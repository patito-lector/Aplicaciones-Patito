// La cafetería del rincón de lectura: la taza que se va llenando y los pasos para prepararla.
const Cafe = (() => {
  const Y0 = 168, ALTO = 118, mezcla = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const color = m => { const b = m.b ? TAZA.bebida[m.b].c : '#ffffff', l = m.leche && TAZA.leche[m.leche].c; return l ? mezcla(b, l, .5) : b; };
  const encima = { crema: y => `<path d="M58 ${y + 4}q4-20 22-16 6-18 22-14 16-4 20 14 18-2 20 16z" fill="#fffaf0"/>`, malva: y => [[64, 2, -12], [92, -3, 10], [118, 2, -8], [80, 7, 20], [106, 7, 5]].map(([x, d, r]) => `<rect x="${x}" y="${y - 8 + d}" width="17" height="13" rx="4" fill="${x % 4 ? '#fbd3df' : '#fff'}" transform="rotate(${r} ${x + 8} ${y})"/>`).join(''), canela: y => Array.from({ length: 16 }, (_, i) => `<circle cx="${62 + i * 47 % 78}" cy="${y - 2 + i * 5 % 7}" r="1.9" fill="#a5521f"/>`).join(''), limon: y => `<g transform="translate(140 ${Math.min(y, 62)})"><circle r="17" fill="#f5d327"/><circle r="13.5" fill="#fff6b8"/>${[0, 60, 120].map(a => `<path d="M-13 0H13" stroke="#f5d327" stroke-width="2.5" transform="rotate(${a})"/>`).join('')}</g>`, menta: y => `<g fill="#5fa652" transform="translate(98 ${y})"><path d="M0 2C-22 4-28-10-26-18-10-18 0-10 0 2z"/><path d="M2 2C22 6 30-6 29-14 14-16 4-8 2 2z"/><path d="M1 0C-6-14 0-24 4-26 12-16 8-4 1 0z" fill="#76bd68"/></g>`, nada: () => '' };
  const taza = (m, marcas, humo) => { const y = Y0 - m.v * ALTO; return `<svg viewBox="0 0 210 196" role="img" aria-label="Tu taza${m.b ? `: ${TAZA.bebida[m.b].n.toLowerCase()}` : ', vacía'}"><defs><clipPath id="copa"><path d="M44 42H156L146 158Q145 168 134 168H66Q55 168 54 158z"/></clipPath></defs>
      <ellipse cx="100" cy="182" rx="76" ry="9" fill="#e9c9a6"/><path d="M152 72q38-4 36 30t-44 34" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M40 38H160L149 160Q148 174 134 174H66Q52 174 51 160z" fill="#fff"/><path d="M44 42H156L146 158Q145 168 134 168H66Q55 168 54 158z" fill="#eaf4f8"/>
      <g clip-path="url(#copa)"><rect id="liquido" x="40" y="${y}" width="120" height="${ALTO + 20}" fill="${color(m)}"/>${m.leche && m.leche !== 'sola' && m.v ? `<ellipse cx="100" cy="${y + 3}" rx="56" ry="5" fill="#ffffff66"/>` : ''}</g>
      ${m.v && m.toque ? encima[m.toque](y) : ''}${marcas ? Object.values(TAZA.nivel).map(n => `<path d="M46 ${Y0 - n.v * ALTO}H154" stroke="#7d3459" stroke-width="2" stroke-dasharray="5 5"/>`).join('') : ''}${humo ? '<path class="humo" d="M80 26q-8-10 0-18M104 24q-8-10 0-18M128 26q-8-10 0-18" fill="none" stroke="#cdb9a6" stroke-width="5" stroke-linecap="round"/>' : ''}</svg>`; };
  let corre = null;
  const nivelDe = v => Object.keys(TAZA.nivel).find(k => Math.abs(TAZA.nivel[k].v - v) <= .095);
  return {
    revisa(c) { const m = c.mia, T = TAZA, niv = Math.abs(m.v - T.nivel[c.nivel].v) <= .095; return [
      [m.b === c.b, `Pidió ${T.bebida[c.b].n.toLowerCase()}`], [niv, `Taza: ${T.nivel[c.nivel].n.toLowerCase()}`], [m.leche === c.leche, T.leche[c.leche].n], [m.dulce === c.dulce, c.dulce ? `${c.dulce} de azúcar` : 'Sin azúcar'], [m.toque === c.toque, c.toque === 'nada' ? 'Sin nada encima' : `Encima: ${T.toque[c.toque].n.toLowerCase()}`]]; },
    // Primer toque: empieza a servir. Segundo toque: se detiene.
    vierte(m, listo) {
      const bt = document.querySelector('[data-a=vierte]'); if (corre) { cancelAnimationFrame(corre); corre = null; listo(true); return; }
      let t0 = performance.now(); const de = m.v; if (bt) bt.textContent = '¡Ahí está!';
      const paso = t => { const q = document.querySelector('#liquido'); if (!q) { corre = null; return; } m.v = de + Math.max(0, t - t0) / 3400; if (m.v > 1.04) { m.v = 0; corre = null; listo(false); return; } q.setAttribute('y', Y0 - m.v * ALTO); corre = requestAnimationFrame(paso); }; corre = requestAnimationFrame(paso);
    },
    panel({ S, marco, placa, cli, plural }) {
      if (corre) { cancelAnimationFrame(corre); corre = null; }
      const c = S.cafe, m = c.mia, T = TAZA, nombre = cli(c.id).n, op = (o, a, sel) => `<div class="rejilla">${Object.entries(o).map(([k, x]) => `<button class="op" aria-pressed="${sel === k}" data-a="${a}" data-v="${k}">${x.n}</button>`).join('')}</div>`, dentro = h => `<div class="cafe" style="display:grid;gap:12px">${h}</div>`;
      if (c.res) return marco(placa(c.id), dentro(`<div class="dice"><p>${c.res.frase}</p></div><div class="barista">${taza(m, false, true)}</div><div class="saldo">${c.res.f.map(x => `<div class="${x[0] ? '' : 'no'}"><span>${x[1]}</span><b>${x[0] ? 'Sí' : 'No'}</b></div>`).join('')}<div class="tot"><span>Propina</span><b>${plural(c.res.mon, 'moneda', 'monedas')}${c.res.cor ? ` y ${plural(c.res.cor, 'corazón', 'corazones')}` : ''}</b></div></div>`), `<button class="b" data-a="alee">${S.cola.length ? 'Que disfrute su libro' : 'Dejar que lea tranquilamente'}</button>`);
      if (!c.paso) return marco(placa(c.id), `<div class="dice">${c.lineas.map(t => `<p>${t}</p>`).join('')}</div><p class="nota">Fíjate bien en lo que pide. Si lo olvidas, puedes volver a preguntar.</p><button class="enlace" data-a="sincafe">Hoy no alcanzo, que lea tranquilamente</button>`, '<button class="b" data-a="prepara">Preparar su taza</button>');
      const niv = m.v && nivelDe(m.v), P = [null,
        ['¿Qué le preparas?', op(T.bebida, 'bebe', m.b), m.b],
        ['Sírvelo hasta donde pidió', `<p class="nota">Las líneas marcan la mitad, casi llena y hasta arriba. Toca una vez para servir y otra para parar.</p>${m.v ? `<p><b>${niv ? T.nivel[niv].n : 'Entre dos líneas'}</b></p>` : ''}`, m.v],
        ['¿Con leche?', op(T.leche, 'leche', m.leche), m.leche],
        ['¿Cuánta azúcar?', `<div class="azucar"><button data-a="azucar" data-v="-1" aria-label="Quitar una cucharadita">−</button><b role="status">${m.dulce ? plural(m.dulce, 'cucharadita', 'cucharaditas') : 'Sin azúcar'}</b><button data-a="azucar" data-v="1" aria-label="Agregar una cucharadita">+</button></div>`, true],
        ['El toque final', op(T.toque, 'toque', m.toque), m.toque]][c.paso];
      const pie = c.paso === 2 ? (m.v ? '<button class="b claro" data-a="vacia">De nuevo</button><button class="b" data-a="pasocafe">Seguir</button>' : '<button class="b" data-a="vierte">Servir</button>') : `<button class="b" data-a="${c.paso === 5 ? 'sirve' : 'pasocafe'}" ${P[2] ? '' : 'disabled'}>${c.paso === 5 ? 'Llevarle su taza' : 'Seguir'}</button>`;
      return marco(placa(c.id), dentro(`<h3>${P[0]}</h3><div class="barista">${taza(m, c.paso === 2)}</div>${P[1]}<button class="enlace" data-a="quepidio">¿Qué me pidió ${nombre}?</button>`), pie);
    }
  };
})();

// La ventana de música y calma: estaciones, sonidos de ambiente, volúmenes y una pausa para respirar.
const Calma = (() => {
  const EST = { lugar: ['Música del lugar', 'Cambia con cada sucursal y con cada evento'], calma: ['Calma', 'Notas largas y lentas, para soltar los hombros'], foco: ['Concentración', 'Un ritmo suave y parejo, para leer o estudiar'], piano: ['Piano de tarde', 'Un piano blandito y sin apuro'], silencio: ['Sin música', 'Solo los sonidos que elijas abajo'] };
  const AMB = { lluvia: 'Lluvia', fuego: 'Chimenea', olas: 'Olas', pajaros: 'Pajaritos', viento: 'Viento', grillos: 'Grillos' };
  let turno = 0;
  const pon = son => Musica.volumen(son.m * 1.25, son.a * 1.25);
  return {
    abre({ S, ventana }) {
      const d = document.querySelector('#ventana'), y = d.open && d.querySelector('.estaciones') ? d.scrollTop : 0, s = S.son, foco = document.activeElement?.dataset, sel = foco?.a && `[data-a="${foco.a}"]${foco.v ? `[data-v="${foco.v}"]` : ''}`; turno++;
      ventana(`<div class="top"><h2>Música y calma</h2><button class="b claro" data-a="cerrar">Cerrar</button></div>
        <div class="estaciones" role="group" aria-label="Música">${Object.entries(EST).map(([k, [n, t]]) => `<button data-a="estacion" data-v="${k}" aria-pressed="${!S.mudo && s.est === k}"><b>${n}</b><small>${t}</small></button>`).join('')}</div>
        <h3>Súmale un ambiente</h3><div class="fichas" role="group" aria-label="Ambiente">${Object.entries(AMB).map(([k, n]) => `<button class="gen${s.amb.includes(k) ? '' : ' off'}" style="--c:var(--rosa2)" data-a="ambiente" data-v="${k}" aria-pressed="${s.amb.includes(k)}">${n}</button>`).join('')}</div>
        <h3>Volumen</h3><div class="mezcla">${[['m', 'Música'], ['a', 'Ambiente'], ['e', 'Efectos']].map(([k, n]) => `<label for="vol-${k}">${n}</label><input id="vol-${k}" type="range" min="0" max="1" step=".05" value="${s[k]}">`).join('')}</div>
        <div class="pie fija"><button class="b claro" data-a="mudo">${S.mudo ? 'Activar el sonido' : 'Silenciar todo'}</button><button class="b" data-a="respira">Respirar con Patito</button></div>
        <p class="nota">¿No escuchas nada? Revisa que tu teléfono no esté en modo silencio.</p>`);
      d.scrollTop = y; if (y || sel) d.querySelector(sel || 'x-x')?.focus({ preventScroll: true });
      'mae'.split('').forEach(k => { d.querySelector('#vol-' + k).oninput = e => { s[k] = +e.target.value; pon(s); }; });
    },
    // Un minuto: inhala en 4 segundos, exhala en 6. Seis vueltas.
    respira({ S, ventana }) {
      const yo = ++turno, d = document.querySelector('#ventana'); ventana('<div class="top"><h2>Un minuto para ti</h2><button class="b claro" data-a="sonidos">Volver</button></div><div class="respira"><div><img src="portadas/patito-cozy.webp" alt=""></div><p role="status">Suelta los hombros</p></div>');
      const c = d.querySelector('.respira'), dice = t => { c.querySelector('p').textContent = t; }, vivo = () => yo === turno && d.open && c.isConnected; let n = 0;
      const vuelta = () => { if (!vivo()) return; if (n++ === 6) { dice('Qué bien. Aquí seguimos, sin apuro.'); return; } dice('Inhala…'); c.style.setProperty('--t', '4s'); c.style.setProperty('--r', '1'); setTimeout(() => { if (!vivo()) return; dice('Exhala…'); c.style.setProperty('--t', '6s'); c.style.setProperty('--r', '.55'); setTimeout(vuelta, 6000); }, 4000); };
      setTimeout(vuelta, 1800);
    }
  };
})();
