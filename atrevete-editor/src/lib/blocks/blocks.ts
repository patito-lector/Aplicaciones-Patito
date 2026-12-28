// Catálogo de bloques del panel izquierdo.
// Para añadir un bloque nuevo basta con agregar una entrada aquí.
import type { IconName } from '../components/Icon.svelte';
import { newId, type Node } from '../model/page';

export interface Block {
  label: string;
  icon: IconName;
  create: () => Node;
}

const text = (value: string): Node => ({ id: newId(), kind: 'text', value });

function element(tag: string, classes: string, children: Node[] = [], attributes: Record<string, string> = {}): Node {
  return {
    id: newId(),
    kind: 'element',
    tag,
    classes: classes.split(' ').filter(Boolean),
    attributes: Object.entries(attributes).map(([name, value]) => ({ name, value })),
    children,
  };
}

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="100%" height="100%" fill="#d6d3d1"/></svg>',
  );

export const blocks: Block[] = [
  { label: 'Sección', icon: 'section', create: () => element('section', 'px-6 py-16') },
  { label: 'Columnas', icon: 'columns', create: () => element('div', 'grid gap-6 md:grid-cols-2', [element('div', ''), element('div', '')]) },
  { label: 'Título', icon: 'heading', create: () => element('h2', 'text-3xl font-bold', [text('Nuevo título')]) },
  { label: 'Párrafo', icon: 'text', create: () => element('p', 'text-base', [text('Escribe aquí tu texto.')]) },
  { label: 'Imagen', icon: 'image', create: () => element('img', 'w-full rounded-lg', [], { src: PLACEHOLDER_IMAGE, alt: '' }) },
  {
    label: 'Botón',
    icon: 'button',
    create: () =>
      element('a', 'inline-block rounded-lg bg-black px-5 py-3 text-white', [text('Contáctanos')], { href: '#' }),
  },
];
