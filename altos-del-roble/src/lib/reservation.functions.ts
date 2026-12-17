import { experiences } from "@/data/experiences";
import { makeReference, newsletterSchema, reservationSchema, toISODate, type ReservationInput } from "@/lib/reservation";

/*
 * Static version of the site: there is no server, so requests are kept in this browser's
 * localStorage. This file is the single swap point: to receive real requests, replace the
 * bodies of submitReservation / subscribeNewsletter with a call to a form service or API
 * (Formspree, Supabase, a Google Apps Script, etc.).
 */

const RESERVATIONS_KEY = "altos-del-roble:reservas";
const NEWSLETTER_KEY = "altos-del-roble:newsletter";

function readList<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, list: T[]) {
  window.localStorage.setItem(key, JSON.stringify(list));
}

function cryptoRandom(): number {
  const bytes = new Uint8Array(1);
  crypto.getRandomValues(bytes);
  return (bytes[0] ?? 0) / 256;
}

export type ReservationReceipt = { reference: string };

/** Stores a reservation request after validating it again. */
export async function submitReservation({ data }: { data: ReservationInput }): Promise<ReservationReceipt> {
  const today = toISODate(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const request = reservationSchema(today).parse(data);
  const experience = experiences.find((e) => e.slug === request.experience);
  if (!experience) throw new Error("La experiencia elegida ya no está disponible.");

  const reference = makeReference(cryptoRandom);
  const list = readList<ReservationInput & { reference: string; createdAt: string }>(RESERVATIONS_KEY);
  list.push({ ...request, reference, createdAt: new Date().toISOString() });
  writeList(RESERVATIONS_KEY, list);
  return { reference };
}

/** Stores a newsletter address. A repeated address is kept once instead of failing. */
export async function subscribeNewsletter({ data }: { data: { email: string } }) {
  const { email } = newsletterSchema.parse(data);
  const list = readList<string>(NEWSLETTER_KEY);
  if (!list.includes(email.toLowerCase())) {
    list.push(email.toLowerCase());
    writeList(NEWSLETTER_KEY, list);
  }
  return { ok: true as const };
}
