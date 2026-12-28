// Datos de ejemplo para usar la app sin servidor. Los negocios son inventados.
// Si existe public/plantillas/sitios.json (local, fuera de git), sus sitios se
// agregan al comienzo; ahí se prueban plantillas reales.
import type { PageStatus } from '../model/page';
import type { Site } from './types';

const DAY = 86_400_000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const page = (id: string, title: string, slug: string, status: PageStatus, days: number) => ({
  id, title, slug, status, updatedAt: daysAgo(days),
});

export const demoSites: Site[] = [
  {
    id: 'floreria', name: 'Florería Aroma', client: { name: 'Camila Rojas', email: 'camila@example.com' },
    pages: [page('floreria', 'Flores frescas a domicilio', 'inicio', 'published', 0), page('floreria-catalogo', 'Ramos y arreglos', 'ramos', 'draft', 3)],
  },
  {
    id: 'taller', name: 'Taller Rueda Libre', client: { name: 'Ignacio Soto', email: 'ignacio@example.com' },
    pages: [page('taller', 'Reparamos tu bicicleta', 'inicio', 'published', 12)],
  },
  {
    id: 'estudio', name: 'Estudio Lienzo', client: { name: 'Paz Herrera', email: 'paz@example.com' },
    pages: [page('estudio', 'Clases de pintura', 'inicio', 'private', 1)],
  },
  {
    id: 'ejemplo', name: 'Sitio en blanco', client: { name: 'Atrévete', email: 'equipo@example.com' },
    pages: [page('ejemplo', 'Tu negocio, en línea', 'inicio', 'draft', 40)],
  },
];

/** Página con la misma forma que envía Go (los nodos no traen id). */
export const demoPage = (title: string, slug: string, status: PageStatus) => ({
  schemaVersion: 1,
  lang: 'es',
  title,
  subtitle: '',
  slug,
  status,
  specs: {
    structure: [
      {
        kind: 'element', tag: 'section', classes: ['px-6', 'py-16', 'bg-stone-100', 'text-center'],
        children: [
          { kind: 'element', tag: 'h1', classes: ['text-5xl', 'font-bold'], children: [{ kind: 'text', value: title }] },
          {
            kind: 'element', tag: 'p', classes: ['mt-4', 'text-xl', 'text-stone-500'],
            children: [{ kind: 'text', value: 'Haz clic en cualquier texto para editarlo.' }],
          },
        ],
      },
    ],
    styles: {},
  },
});
