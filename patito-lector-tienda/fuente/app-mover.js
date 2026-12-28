  /* ---------- Marcar varios libros como leídos ---------- */
  function moverVarios() {
    const l = db.books.filter(b => b.status === 'tbr').sort((a, b) => a.title.localeCompare(b.title, 'es'));
    if (!l.length) return;
    viewing = editing = null;
    $('#sheet').innerHTML = `<div class="grip"></div><h2 class="serif">¿Cuáles ya leíste?</h2><p class="hint" style="margin:0 0 10px">Marca los que ya leíste y pasarán a Leídos. Tus notas se conservan.</p>
      <input class="in" id="mvBusca" type="search" placeholder="Buscar por título o autor" autocomplete="off"><label class="cl-o" style="border:0"><b id="mvTexto">Marcar todos (${l.length})</b><input type="checkbox" id="mvTodos"></label>
      <div id="mvLista">${l.map(b => `<label class="cl-o" data-t="${esc(llano(b.title + ' ' + b.author))}"><span><b>${esc(b.title)}</b><br><small style="color:var(--muted)">${esc(b.author)}</small></span><input type="checkbox" value="${esc(b.id)}"></label>`).join('')}</div>
      <div class="actions" style="position:sticky;bottom:0;background:var(--bg);padding:10px 0 4px"><button class="btn ghost" data-act="cancel">Cancelar</button><button class="btn primary" id="mvOk" disabled>Pasar a Leídos</button></div>`;
    $('#sheet').scrollTop = 0; $('#sheetBg').classList.add('open'); $('#sheet').classList.add('open');
    const filas = [...document.querySelectorAll('#mvLista label')], visibles = () => filas.filter(f => !f.hidden && f.style.display !== 'none'), caja = f => f.querySelector('input');
    const pinta = () => { const n = filas.filter(f => caja(f).checked).length, v = visibles(); $('#mvOk').disabled = !n; $('#mvOk').textContent = n ? `Pasar ${n} a Leídos` : 'Pasar a Leídos'; $('#mvTodos').checked = !!v.length && v.every(f => caja(f).checked); $('#mvTexto').textContent = `Marcar todos (${v.length})`; };
    $('#mvBusca').oninput = ev => { const q = llano(ev.target.value); filas.forEach(f => { f.style.display = f.dataset.t.includes(q) ? '' : 'none'; }); pinta(); };
    $('#mvTodos').onchange = ev => { visibles().forEach(f => { caja(f).checked = ev.target.checked; }); pinta(); };
    $('#mvLista').onchange = pinta;
    $('#mvOk').onclick = () => {
      const ids = new Set(filas.filter(f => caja(f).checked).map(f => caja(f).value)); let n = 0;
      db.books.forEach(b => { if (ids.has(b.id) && b.status === 'tbr') { b.status = 'read'; b.priority = false; n++; } });
      save(); $('#sheet').classList.remove('open'); $('#sheetBg').classList.remove('open');
      tab = 'read'; allYears = true; query = ''; $('#search').value = ''; render(); window.scrollTo(0, 0);
      aviso(`${n} libro${n === 1 ? ' pasó' : 's pasaron'} a Leídos 🐥`, 'Quedaron <b>sin fecha de término</b>, porque no la sé. Para que cuenten en tu reto y en Mi año, abre el libro, toca <b>Editar</b> y pon la fecha.');
    };
  }
  main.addEventListener('click', ev => { if (ev.target.closest('[data-mover]')) moverVarios(); });

