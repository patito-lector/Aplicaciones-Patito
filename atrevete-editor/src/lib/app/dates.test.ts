import { expect, it } from 'vitest';
import { formatDay } from './dates';

it('cuenta días de calendario y no periodos de 24 horas', () => {
  const now = new Date(2026, 11, 28, 9, 0);
  expect(formatDay(new Date(2026, 11, 28, 0, 5).toISOString(), now)).toBe('hoy');
  expect(formatDay(new Date(2026, 11, 27, 23, 0).toISOString(), now)).toBe('ayer');
  expect(formatDay(new Date(2026, 11, 20).toISOString(), now)).toBe('hace 8 días');
  expect(formatDay(new Date(2026, 9, 1).toISOString(), now)).toBe('1 oct 2026');
});
