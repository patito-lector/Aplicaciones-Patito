// Instalar el juego en el celular. Solo se activa donde hay un manifiesto (el sitio), no en la vista previa.
(() => {
  const man = document.querySelector('link[rel=manifest]'); if (!man) return;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(man.dataset.sw, { scope: man.dataset.sitio }).catch(() => {});
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  const ua = navigator.userAgent, iphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua), dentro = /Instagram|FBAN|FBAV|TikTok|musical_ly|Line\//.test(ua);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'enlace'; b.id = 'instalar'; b.textContent = 'Instalar en mi celular'; b.hidden = !(iphone || android);
  document.getElementById('abrir').append(b);
  let listo = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); listo = e; b.hidden = false; if (!iphone && !android) b.textContent = 'Instalar el juego'; });
  addEventListener('appinstalled', () => { b.hidden = true; });
  const pasos = (titulo, ps, nota) => { const d = document.getElementById('ventana'); d.innerHTML = `<div class="in"><div class="evento instala"><img src="iconos/icono-192.png" alt=""><h2>${titulo}</h2></div><ol class="pasos">${ps.map(p => `<li>${p}</li>`).join('')}</ol>${nota ? `<p class="nota">${nota}</p>` : ''}<button class="b" data-a="cerrar">Entendido</button></div>`; if (!d.open) d.showModal(); d.scrollTop = 0; };
  const ICONO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
  b.addEventListener('click', async () => {
    if (listo) { const e = listo; listo = null; e.prompt(); try { await e.userChoice; } catch (x) { /* cerró el aviso */ } return; }
    if (dentro) return pasos('Primero, abre tu navegador', ['Toca los tres puntos o el menú de esta pantalla.', `Elige “Abrir en ${iphone ? 'Safari' : 'Chrome'}” o “Abrir en el navegador”.`, 'Ahí vuelve a tocar “Instalar en mi celular”.'], 'Desde esta aplicación no se puede instalar.');
    if (iphone) return pasos('Patito en tu pantalla de inicio', [`Toca el botón Compartir ${ICONO}. Si no lo ves, está en el menú de los tres puntos.`, 'Baja y elige “Agregar a inicio”.', 'Toca “Agregar”. ¡Listo!'], 'Ábrelo siempre desde su ícono: en iPhone, el juego instalado guarda su propia partida y empieza de cero.');
    pasos('Patito en tu pantalla de inicio', ['Abre el menú de tu navegador, el de los tres puntos.', 'Elige “Instalar aplicación” o “Agregar a pantalla de inicio”.', 'Confirma. ¡Listo!']);
  });
})();
