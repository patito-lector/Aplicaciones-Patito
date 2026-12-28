import { expect, it } from 'vitest';
import { contentOf, fieldsOf, listContents, summaryOf } from './content';
import type { Node } from './page';

const text = (id: string, value: string): Node => ({ id, kind: 'text', value });
const el = (id: string, tag: string, children: Node[] = [], attributes: Record<string, string> = {}): Node => ({
  id, kind: 'element', tag, children,
  attributes: Object.entries(attributes).map(([name, value]) => ({ name, value })),
});

const page = [
  el('section', 'section', [
    el('h1', 'h1', [text('t1', 'Sabor a '), el('em', 'em', [text('t2', 'vainilla')])]),
    el('card', 'a', [el('img', 'img', [], { alt: 'Cono' }), text('t3', ' '), el('span', 'span', [text('t4', 'Ver')])], { href: '#x' }),
    el('deco', 'div', [text('t5', 'adorno')], { 'aria-hidden': 'true' }),
  ]),
];

it('lista los contenidos sin repetir los internos ni los decorativos', () => {
  expect(listContents(page).map((n) => n.id)).toEqual(['h1', 'card']);
});

it('al tocar una palabra destacada elige el título completo', () => {
  expect(contentOf(page, 'em')!.id).toBe('h1');
  expect(contentOf(page, 'img')!.id).toBe('card');
  expect(contentOf(page, 'section')).toBeNull();
});

it('ofrece textos, foto y enlace, y omite los espacios sueltos', () => {
  expect(fieldsOf(page[0].children![0]).map((f) => f.id)).toEqual(['t1', 't2']);
  expect(fieldsOf(page[0].children![1]).map((f) => (f.kind === 'text' ? f.id : f.name))).toEqual(['src', 'alt', 't4', 'href']);
  expect(summaryOf(page[0].children![0])).toBe('Sabor a vainilla');
});

it('resume un botón con íconos solo con su texto', () => {
  const icon = el('i', 'svg', [el('path', 'path')]);
  expect(summaryOf(el('b', 'a', [icon, text('t', 'Pedir online'), icon]))).toBe('Pedir online');
  expect(summaryOf(el('n', 'a', [text('t', 'Inicio'), el('s', 'span', [text('u', '01')])]))).toBe('Inicio 01');
  expect(summaryOf(el('l', 'a', [icon]))).toBe('Enlace');
});
