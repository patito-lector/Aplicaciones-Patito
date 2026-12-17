import { z } from "zod";
import { experiences, type Experience } from "@/data/experiences";
import { timeSlots } from "@/data/site";

export type ReservationInput = {
  name: string;
  email: string;
  phone: string;
  experience: string;
  date: string;
  time: string;
  attendees: number;
  comments: string;
};

export const MAX_ATTENDEES = 20;

/** Local calendar date as YYYY-MM-DD. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Estimated total: per-person experiences multiply by attendees, per-couple
 * experiences by the number of couples (an odd guest counts as one more couple).
 */
export function estimateTotal(experience: Pick<Experience, "price" | "unit">, attendees: number): number {
  const people = Math.max(1, Math.floor(attendees));
  const units = experience.unit === "pareja" ? Math.ceil(people / 2) : people;
  return experience.price * units;
}

/** Validation rules for a reservation request. `today` is the earliest date allowed. */
export function reservationSchema(today: string) {
  return z.object({
    name: z.string().trim().min(3, "Ingresa tu nombre completo.").max(100, "El nombre es demasiado largo."),
    email: z.string().trim().max(255, "El correo es demasiado largo.").email("Ingresa un correo electrónico válido."),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[\d\s()-]{8,20}$/, "Ingresa un teléfono válido."),
    experience: z
      .string()
      .refine((slug) => experiences.some((e) => e.slug === slug), "Elige una experiencia."),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Elige una fecha.")
      .refine((value) => value >= today, "La fecha no puede ser anterior a hoy."),
    time: z.string().refine((value) => timeSlots.includes(value), "Elige un horario."),
    attendees: z
      .number({ message: "Indica cuántas personas asistirán." })
      .int("Indica un número entero de personas.")
      .min(1, "Debe asistir al menos una persona.")
      .max(MAX_ATTENDEES, `Para grupos de más de ${MAX_ATTENDEES} personas, escríbenos directamente.`),
    comments: z.string().trim().max(1000, "El comentario no puede superar los 1000 caracteres."),
  });
}

const REFERENCE_ALPHABET = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Human-friendly booking reference, e.g. ADR-7F2K9Q. Ambiguous letters (I, O) are left out
 * so a code read aloud or typed by hand stays correct. `rand` is injectable for tests.
 */
export function makeReference(rand: () => number = Math.random): string {
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += REFERENCE_ALPHABET.charAt(Math.floor(rand() * REFERENCE_ALPHABET.length));
  }
  return `ADR-${suffix}`;
}

export const newsletterSchema = z.object({
  email: z.string().trim().max(255).email("Ingresa un correo electrónico válido."),
});
