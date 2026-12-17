import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { experiences, getExperience } from "@/data/experiences";
import { contact, timeSlots } from "@/data/site";
import { formatCLP } from "@/lib/format";
import { submitReservation } from "@/lib/reservation.functions";
import { MAX_ATTENDEES, estimateTotal, reservationSchema, toISODate, type ReservationInput } from "@/lib/reservation";
import { cn } from "@/lib/utils";

type Values = Omit<ReservationInput, "attendees"> & { attendees: string };
type Errors = Partial<Record<keyof Values, string>>;
type Receipt = { reference: string; request: ReservationInput; total: number };

const inputClass =
  "w-full border-0 border-b border-input bg-transparent px-0 py-3 text-base text-carbon placeholder:text-muted-foreground/70 transition-colors focus:border-burgundy focus:outline-hidden aria-invalid:border-destructive";

function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "Por definir";
  return new Date(y, m - 1, d).toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string | undefined; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block text-wood">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function SummaryLine({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-6 border-b border-wood/15 py-3">
      <dt className="eyebrow text-muted-foreground">{label}</dt>
      <dd className={cn("text-right", strong ? "font-display text-3xl text-burgundy" : "text-sm text-carbon")}>{value}</dd>
    </div>
  );
}

function Summary({ values, title }: { values: Pick<Values, "experience" | "date" | "time" | "attendees">; title: string }) {
  const experience = getExperience(values.experience);
  const people = Number(values.attendees);
  const validPeople = Number.isInteger(people) && people >= 1 && people <= MAX_ATTENDEES;
  const couples = Math.ceil(people / 2);

  return (
    <div>
      <h2 className="font-display text-3xl uppercase text-burgundy">{title}</h2>
      <dl className="mt-5">
        <SummaryLine label="Experiencia" value={experience?.name ?? "Por elegir"} />
        <SummaryLine label="Precio" value={experience ? `${formatCLP(experience.price)} por ${experience.unit}` : "—"} />
        <SummaryLine label="Fecha" value={values.date ? longDate(values.date) : "Por definir"} />
        <SummaryLine label="Horario" value={values.time ? `${values.time} h` : "Por definir"} />
        <SummaryLine label="Asistentes" value={validPeople ? `${people} ${people === 1 ? "persona" : "personas"}` : "—"} />
        <SummaryLine label="Total estimado" value={experience && validPeople ? formatCLP(estimateTotal(experience, people)) : "—"} strong />
      </dl>
      {experience?.unit === "pareja" && validPeople ? (
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Esta experiencia se cobra por pareja: {couples} {couples === 1 ? "pareja" : "parejas"} para {people} {people === 1 ? "persona" : "personas"}.
        </p>
      ) : null}
    </div>
  );
}

export function ReservationForm({ initialExperience, initialComments }: { initialExperience?: string | undefined; initialComments?: string | undefined }) {
  const uid = useId();
  const id = (name: keyof Values) => `${uid}-${name}`;
  const receiptRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Values>({
    name: "",
    email: "",
    phone: "",
    experience: getExperience(initialExperience ?? "")?.slug ?? "",
    date: "",
    time: "",
    attendees: "2",
    comments: initialComments ?? "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [today, setToday] = useState("");
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  // The earliest selectable day depends on the visitor's clock.
  useEffect(() => setToday(toISODate(new Date())), []);

  useEffect(() => {
    if (receipt) receiptRef.current?.focus();
  }, [receipt]);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const describe = (name: keyof Values) => (errors[name] ? { "aria-invalid": true as const, "aria-describedby": `${id(name)}-error` } : {});

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const result = reservationSchema(toISODate(new Date())).safeParse({
      ...values,
      attendees: values.attendees.trim() === "" ? Number.NaN : Number(values.attendees),
    });

    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof Values | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      const first = (Object.keys(values) as (keyof Values)[]).find((k) => next[k]);
      if (first) document.getElementById(id(first))?.focus();
      return;
    }

    setErrors({});
    setSending(true);
    setSubmitError("");
    try {
      const request = result.data;
      const { reference } = await submitReservation({ data: request });
      const experience = getExperience(request.experience);
      setReceipt({ reference, request, total: experience ? estimateTotal(experience, request.attendees) : 0 });
    } catch {
      setSubmitError(`No pudimos enviar tu solicitud. Vuelve a intentarlo o escríbenos a ${contact.email}.`);
    } finally {
      setSending(false);
    }
  };

  if (receipt) {
    const { request } = receipt;
    return (
      <div ref={receiptRef} tabIndex={-1} role="status" className="mx-auto max-w-3xl animate-fade-up bg-linen p-8 focus:outline-hidden md:p-14">
        <CheckCircle2 className="size-12 text-olive" strokeWidth={1.25} />
        <p className="eyebrow mt-6 text-terracotta">Solicitud recibida · Ref. {receipt.reference}</p>
        <h2 className="mt-4 font-display text-4xl uppercase text-burgundy md:text-5xl">Gracias, {request.name.split(" ")[0]}.</h2>
        <p className="mt-4 text-base leading-relaxed text-wood">
          Recibimos tu solicitud de reserva. Es una solicitud, no una confirmación: te escribiremos a <strong className="font-semibold">{request.email}</strong> para
          confirmar la disponibilidad.
        </p>
        <div className="mt-8">
          <Summary title="Resumen de tu solicitud" values={{ experience: request.experience, date: request.date, time: request.time, attendees: String(request.attendees) }} />
        </div>
        {request.comments ? (
          <p className="mt-6 text-sm leading-relaxed text-wood">
            <span className="eyebrow mb-2 block text-muted-foreground">Comentarios</span>
            {request.comments}
          </p>
        ) : null}
        <button type="button" onClick={() => setReceipt(null)} className="btn mt-8 border border-burgundy text-burgundy hover:bg-burgundy hover:text-cream">
          Hacer otra solicitud
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-14 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-20">
      <form onSubmit={onSubmit} noValidate aria-label="Solicitud de reserva" className="space-y-10">
        <fieldset>
          <legend className="eyebrow text-wood">Experiencia que deseas reservar</legend>
          <div id={id("experience")} tabIndex={-1} className="mt-4 grid gap-3 sm:grid-cols-2">
            {experiences.map((exp) => {
              const checked = values.experience === exp.slug;
              return (
                <label
                  key={exp.slug}
                  className={cn(
                    "relative flex min-h-24 cursor-pointer flex-col justify-between gap-3 border p-5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terracotta",
                    checked ? "border-burgundy bg-burgundy text-cream" : "border-input bg-cream text-carbon hover:border-burgundy",
                  )}
                >
                  <input type="radio" name="experience" value={exp.slug} checked={checked} onChange={() => set("experience", exp.slug)} className="sr-only" />
                  <span className="font-display text-2xl leading-tight">{exp.name}</span>
                  <span className={cn("text-sm", checked ? "text-cream/85" : "text-wood")}>
                    {formatCLP(exp.price)} por {exp.unit} · {exp.duration}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.experience ? (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {errors.experience}
            </p>
          ) : null}
        </fieldset>

        <div className="grid gap-8 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field id={id("name")} label="Nombre completo" error={errors.name}>
              <input id={id("name")} type="text" autoComplete="name" maxLength={100} value={values.name} onChange={(e) => set("name", e.target.value)} className={inputClass} {...describe("name")} />
            </Field>
          </div>
          <Field id={id("email")} label="Correo electrónico" error={errors.email}>
            <input id={id("email")} type="email" autoComplete="email" maxLength={255} value={values.email} onChange={(e) => set("email", e.target.value)} className={inputClass} {...describe("email")} />
          </Field>
          <Field id={id("phone")} label="Teléfono" error={errors.phone}>
            <input id={id("phone")} type="tel" autoComplete="tel" placeholder="+56 9 …" maxLength={20} value={values.phone} onChange={(e) => set("phone", e.target.value)} className={inputClass} {...describe("phone")} />
          </Field>
          <Field id={id("date")} label="Fecha deseada" error={errors.date}>
            <input id={id("date")} type="date" min={today || undefined} value={values.date} onChange={(e) => set("date", e.target.value)} className={inputClass} {...describe("date")} />
          </Field>
          <Field id={id("time")} label="Horario preferido" error={errors.time}>
            <select id={id("time")} value={values.time} onChange={(e) => set("time", e.target.value)} className={inputClass} {...describe("time")}>
              <option value="">Elige un horario</option>
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot} h
                </option>
              ))}
            </select>
          </Field>
          <Field id={id("attendees")} label="Número de asistentes" error={errors.attendees} hint={`Entre 1 y ${MAX_ATTENDEES} personas.`}>
            <input
              id={id("attendees")}
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_ATTENDEES}
              step={1}
              value={values.attendees}
              onChange={(e) => set("attendees", e.target.value)}
              className={inputClass}
              {...describe("attendees")}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field id={id("comments")} label="Comentarios adicionales" error={errors.comments} hint="Opcional: celebraciones, restricciones alimentarias, consultas.">
              <textarea id={id("comments")} rows={4} maxLength={1000} value={values.comments} onChange={(e) => set("comments", e.target.value)} className={cn(inputClass, "resize-y")} {...describe("comments")} />
            </Field>
          </div>
        </div>

        <div className="lg:hidden">
          <div className="bg-linen p-6">
            <Summary title="Resumen de la reserva" values={values} />
          </div>
        </div>

        <div className="space-y-5">
          {submitError ? (
            <p role="alert" className="text-sm leading-relaxed text-destructive">
              {submitError}
            </p>
          ) : null}
          <button type="submit" disabled={sending} className="btn w-full bg-burgundy text-cream hover:bg-terracotta sm:w-auto">
            {sending ? "Enviando solicitud…" : "Enviar solicitud de reserva"}
          </button>
        </div>
      </form>

      <aside aria-label="Resumen de la reserva" className="hidden lg:block">
        <div className="sticky top-28 bg-linen p-10">
          <Summary title="Resumen de la reserva" values={values} />
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">El total es una estimación. La reserva queda sujeta a confirmación de disponibilidad.</p>
        </div>
      </aside>
    </div>
  );
}
