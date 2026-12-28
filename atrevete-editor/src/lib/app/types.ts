import type { PageStatus } from '../model/page';

export type Role = 'client' | 'admin';

export interface Session {
  name: string;
  email: string;
  role: Role;
}

export interface PageSummary {
  id: string;
  title: string;
  slug: string;
  status: PageStatus;
  /** Fecha ISO del último guardado. */
  updatedAt: string;
}

export interface Site {
  id: string;
  name: string;
  /** Dominio público, si ya tiene. */
  address?: string;
  client: { name: string; email: string };
  pages: PageSummary[];
}

export const STATUS_LABELS: Record<PageStatus, string> = {
  published: 'Publicada',
  private: 'Privada',
  draft: 'Borrador',
};
