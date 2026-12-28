import { beforeEach, describe, expect, it } from 'vitest';
import { normalizePage, type Node, type Page } from './page';
import { isSafeAttribute, isSafeTag } from './safety';
import { duplicate, insert, locate, move, remove } from './tree';

const el = (id: string, tag: string, children: Node[] = []): Node => ({ id, kind: 'element', tag, children });
let nodes: Node[];

beforeEach(() => {
  nodes = [el('s1', 'section', [el('h', 'h1'), el('p', 'p')]), el('s2', 'section')];
});

describe('árbol', () => {
  it('inserta dentro de un contenedor, tras un elemento o al final', () => {
    insert(nodes, el('a', 'p'), 's1');
    insert(nodes, el('b', 'p'), 'h');
    insert(nodes, el('c', 'section'), null);
    expect(nodes[0].children!.map((n) => n.id)).toEqual(['h', 'b', 'p', 'a']);
    expect(nodes.at(-1)!.id).toBe('c');
  });

  it('mueve entre hermanos y no se sale de los límites', () => {
    move(nodes, 'h', 1);
    move(nodes, 's1', -1);
    expect(nodes[0].children!.map((n) => n.id)).toEqual(['p', 'h']);
    expect(nodes[0].id).toBe('s1');
  });

  it('elimina', () => {
    remove(nodes, 'h');
    expect(locate(nodes, 'h')).toBeNull();
  });

  it('duplica con ids nuevos en todos los niveles', () => {
    const id = duplicate(nodes, 's1')!;
    const copy = locate(nodes, id)!;
    expect(copy.index).toBe(1);
    expect(copy.node.children!.map((n) => n.tag)).toEqual(['h1', 'p']);
    expect(copy.node.children![0].id).not.toBe('h');
  });
});

describe('normalizePage', () => {
  it('pone ids, acepta structure null y conserva campos desconocidos', () => {
    const raw = { title: 'x', futuro: 1, specs: { structure: [{ kind: 'element', tag: 'p' }], styles: {} } };
    const page = normalizePage(raw as unknown as Page);
    expect(page.specs.structure[0].id).toBeTruthy();
    expect(page).toHaveProperty('futuro', 1);
    expect(normalizePage({ specs: { structure: null } } as unknown as Page).specs.structure).toEqual([]);
  });
});

describe('seguridad de la vista previa', () => {
  it('bloquea scripts, eventos y URLs javascript:', () => {
    expect(isSafeTag('script')).toBe(false);
    expect(isSafeTag('section')).toBe(true);
    expect(isSafeAttribute({ name: 'onclick', value: 'x' })).toBe(false);
    expect(isSafeAttribute({ name: 'href', value: ' java\nscript:alert(1)' })).toBe(false);
    expect(isSafeAttribute({ name: 'href', value: '/contacto' })).toBe(true);
  });
});
