// Qué partes de un nodo se pueden mostrar en la vista previa.
// OJO: esto protege solo al editor. El servidor Go debe aplicar sus propias
// reglas al guardar, porque cualquiera puede enviarle JSON sin pasar por aquí.
import type { Attribute } from './page';

const BLOCKED_TAGS = new Set([
  'script', 'style', 'html', 'head', 'body', 'base', 'meta', 'link', 'title', 'object', 'embed', 'noscript',
  'animate', 'set',
]);
const URL_ATTRIBUTES = new Set(['href', 'xlink:href', 'src', 'action', 'formaction', 'poster']);

export const isSafeTag = (tag = '') => /^[a-z][a-z0-9-]*$/i.test(tag) && !BLOCKED_TAGS.has(tag.toLowerCase());

export function isSafeAttribute({ name, value }: Attribute): boolean {
  const key = name.toLowerCase();
  if (!/^[a-z_][\w:.-]*$/.test(key)) return false;
  // class va en Node.classes; on* son eventos; srcdoc es HTML incrustado.
  if (key === 'class' || key === 'srcdoc' || key.startsWith('on')) return false;
  // Los navegadores ignoran espacios y caracteres de control en el protocolo.
  const compact = value.replace(/[\u0000-\u0020]/g, '');
  return !(URL_ATTRIBUTES.has(key) && /^(javascript|vbscript):/i.test(compact));
}
