// Solo en la app de Android. Avisa al juego que está dentro de la app y conecta guardar, compartir y copiar.
window.APP = 'android';
(() => {
  const P = window.PatitoApp; if (!P) return;
  const letras = b => new Promise((si, no) => { const l = new FileReader(); l.onload = () => si(l.result.split(',')[1]); l.onerror = no; l.readAsDataURL(b); });
  window.claude = { use: async q => { if (q !== 'downloads') throw Error(q); return { save: async ({ filename, data }) => { if (!P.guarda(filename, await letras(data))) throw Error('sin guardar'); } }; } };
  navigator.canShare = () => true;
  navigator.share = async ({ files, text }) => { if (!P.comparte(await letras(files[0]), text || '')) throw Error('sin compartir'); };
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => P.copia(t) }, configurable: true });
  // Botón atrás: cierra lo que esté abierto. Si no hay nada, la app se va al fondo.
  window.PATITO_ATRAS = () => { const c = document.querySelector('#cine:not([hidden]) [data-a=saltar]'), v = document.getElementById('ventana'), s = document.querySelector('#panel [data-a=salir]'); if (c) c.click(); else if (v.open) v.close(); else if (s) s.click(); else return false; return true; };
  addEventListener('DOMContentLoaded', () => { const a = document.createElement('a'); a.className = 'enlace'; a.href = 'https://patitolector.cl/tiendita/?app=privacidad'; a.textContent = 'Privacidad'; document.getElementById('abrir').append(a); });
})();
