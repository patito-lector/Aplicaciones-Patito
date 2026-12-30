/* Botón «Descargar la app». Va en la portada y en Lecturas.
   Android (Chrome y parecidos): abre la instalación con un toque. iPhone y los demás: pasos con dibujos, porque ahí la página no puede instalarse sola.
   Instagram, Facebook y TikTok abren los enlaces en un navegador propio que no deja instalar: primero hay que salir de ahí. */
(function () {
  var W = window, D = document, N = navigator, ua = N.userAgent, H = D.documentElement, LINK = 'patitolector.cl/app', pide = null, caja = null;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && N.maxTouchPoints > 1), android = /Android/.test(ua);
  var red = /Instagram/.test(ua) ? 'Instagram' : /FBAN|FBAV|FB_IAB|Messenger/.test(ua) ? 'Facebook' : /TikTok|musical_ly|Bytedance/i.test(ua) ? 'TikTok' : /; wv\)/.test(ua) ? 'otra aplicación' : '';
  var nav = /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox|FxiOS/.test(ua) ? 'firefox' : /CriOS/.test(ua) ? 'chrome' : ios ? 'safari' : 'chrome';
  function puesta() { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || N.standalone === true; }
  function pinta() { H.classList.toggle('ya-app', puesta()); H.classList.toggle('hay-app', !puesta() && (ios || android || !!pide)); }
  function libros() { try { return (JSON.parse(localStorage.getItem('patito-lector:v1') || '{}').books || []).length; } catch (e) { return 0; } }
  var I = {
    compartir: '<svg viewBox="0 0 24 24"><path d="M12 15V3.5M8 7l4-3.8L16 7"/><path d="M8 10.5H5.5v10h13v-10H16"/></svg>',
    mas: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>',
    puntos: '<svg viewBox="0 0 24 24"><g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></g></svg>',
    lado: '<svg viewBox="0 0 24 24"><g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g></svg>',
    lineas: '<svg viewBox="0 0 24 24"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg>',
    listo: '<svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11"/></svg>',
    mundo: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c-5 5.6-5 11.4 0 17 5-5.6 5-11.4 0-17Z"/></svg>'
  };
  function pasos() {
    if (red) return ios
      ? [['lado', 'Toca los <b>tres puntitos</b>, arriba a la derecha'], ['mundo', 'Elige <b>Abrir en el navegador</b>'], ['listo', 'Ahí toca otra vez <b>Descargar la app</b>']]
      : [['mundo', 'Toca <b>Abrir en Chrome</b> aquí abajo'], ['listo', 'Ahí toca otra vez <b>Descargar la app</b>'], ['puntos', '¿No se abrió? Toca los <b>tres puntitos</b> de arriba y elige <b>Abrir en el navegador</b>']];
    if (ios) return nav === 'safari'
      ? [['compartir', 'Toca <b>Compartir</b>, el cuadrito con la flecha<small>¿No lo ves? Toca primero los tres puntitos ··· de abajo</small>'], ['mas', 'Baja y elige <b>Agregar a Inicio</b><small>También puede decir «Añadir a pantalla de inicio»</small>'], ['listo', 'Toca <b>Agregar</b> y ¡listo!']]
      : [['compartir', 'Toca <b>Compartir</b>, el cuadrito con la flecha<small>¿No lo ves? Abre ' + LINK + ' en Safari</small>'], ['mas', 'Baja y elige <b>Agregar a Inicio</b><small>También puede decir «Añadir a pantalla de inicio»</small>'], ['listo', 'Toca <b>Agregar</b> y ¡listo!']];
    if (android) return [nav === 'samsung' ? ['lineas', 'Toca las <b>tres rayitas</b>, abajo a la derecha'] : ['puntos', 'Toca los <b>tres puntitos</b> del navegador, al lado de la dirección'], ['mas', nav === 'samsung' ? 'Elige <b>Agregar página a</b> y luego <b>Pantalla de inicio</b>' : 'Elige <b>Agregar a la pantalla principal</b> o <b>Instalar app</b>'], ['listo', 'Toca <b>Instalar</b> y ¡listo!']];
    return [['mundo', 'En tu celular, abre <b>' + LINK + '</b>'], ['listo', 'Toca <b>Descargar la app</b>']];
  }
  function dibuja() {
    var pasa = libros() && (ios || red), directo = pide && !red, raiz = /\/lecturas\//.test(location.pathname) ? '../' : '';
    caja.innerHTML = '<button class="ins-x" data-ins="cerrar" aria-label="Cerrar">✕</button><img src="' + raiz + 'icons/icon-192.png" alt="" width="76" height="76"><h2 id="insT">' + (red ? 'Un pasito antes' : 'Lleva a Patito contigo') + '</h2>'
      + '<p>' + (red ? 'Estás viendo la app dentro de ' + red + ', y desde ahí no se puede descargar.' : directo ? 'Es gratis, casi no ocupa espacio y abre desde su propio ícono.' : 'Es gratis y no necesitas ' + (ios ? 'App Store' : android ? 'Play Store' : 'ninguna tienda') + '. Son tres toques:') + '</p>'
      + (pasa ? '<div class="ins-ojo"><b>Primero guarda tus libros 💾</b>La app descargada parte vacía: lo que anotaste aquí no se pasa solo. ' + (raiz ? 'Guarda tu copia y después, en la app nueva, ve a <b>Ajustes</b> y toca <b>Importar</b>.<button class="ins-b dos" data-ins="copia">Guardar mi copia</button>' : 'Entra a <b>Lecturas</b>, ve a <b>Ajustes</b> y toca <b>Exportar</b>. Después, en la app nueva, toca <b>Importar</b>.<a class="ins-b dos" href="lecturas/index.html">Ir a Lecturas</a>') + '</div>' : '')
      + (directo ? '' : '<ol>' + pasos().map(function (p) { return '<li><i aria-hidden="true">' + I[p[0]] + '</i><span>' + p[1] + '</span></li>'; }).join('') + '</ol>')
      + (red && android ? '<a class="ins-b" href="intent://' + LINK + '/descargar#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent('https://' + LINK + '/descargar') + ';end">Abrir en Chrome</a>' : '')
      + (directo ? '<button class="ins-b" data-ins="ya">Descargar ahora</button>' : '')
      + (red || (ios && nav !== 'safari') || (!ios && !android) ? '<button class="ins-b dos" data-ins="link">Copiar el enlace</button>' : '')
      + (directo || red ? '' : '<p class="ins-n">Cuando termines, busca a Patito entre tus aplicaciones 🐥</p>');
  }
  function abre() {
    if (!caja) { caja = D.createElement('dialog'); caja.className = 'ins'; caja.setAttribute('aria-labelledby', 'insT'); D.body.appendChild(caja); caja.addEventListener('click', toca); }
    dibuja(); if (!caja.open) caja.showModal(); caja.scrollTop = 0;
  }
  function instala() {
    var p = pide; if (!p) return abre(); pide = null;
    p.prompt(); p.userChoice.then(function (r) { if (r.outcome === 'accepted') { if (caja && caja.open) caja.close(); } else { pide = null; pinta(); } }).catch(function () {});
  }
  function toca(ev) {
    if (ev.target === caja) return caja.close();
    var b = ev.target.closest('[data-ins]'); if (!b) return; var q = b.dataset.ins;
    if (q === 'cerrar') caja.close(); else if (q === 'ya') instala();
    else if (q === 'copia') { var x = D.querySelector('[data-act="export"]'); if (x) { x.click(); b.textContent = 'Copia guardada ✓'; } else { caja.close(); D.querySelector('[data-tab="more"]').click(); } }
    else if (q === 'link') { var ok = function () { b.textContent = 'Enlace copiado ✓'; }, no = function () { b.textContent = LINK; }; N.clipboard ? N.clipboard.writeText('https://' + LINK).then(ok, no) : no(); }
  }
  W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pide = e; pinta(); if (caja && caja.open) dibuja(); });
  W.addEventListener('appinstalled', function () { pide = null; H.classList.add('ya-app'); H.classList.remove('hay-app'); if (!caja) abre(); caja.innerHTML = '<button class="ins-x" data-ins="cerrar" aria-label="Cerrar">✕</button><h2 id="insT">¡Listo! 🎉</h2><p>Busca a Patito entre tus aplicaciones y ábrelo desde ahí.</p>'; if (!caja.open) caja.showModal(); });
  D.addEventListener('click', function (ev) { if (ev.target.closest('[data-instalar]')) { pide && !red ? instala() : abre(); } });
  pinta(); D.addEventListener('DOMContentLoaded', function () { pinta(); if (/[?&]descargar\b/.test(location.search) && !puesta()) abre(); });
})();
