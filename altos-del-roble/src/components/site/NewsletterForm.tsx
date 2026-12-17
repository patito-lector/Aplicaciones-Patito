import { useState, type FormEvent } from "react";
import { newsletterSchema } from "@/lib/reservation";
import { subscribeNewsletter } from "@/lib/reservation.functions";

/** Newsletter sign-up: the address is stored once per address. */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const result = newsletterSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Revisa el correo.");
      setDone(false);
      return;
    }

    setSending(true);
    try {
      await subscribeNewsletter({ data: { email: result.data.email } });
      setError("");
      setDone(true);
      setEmail("");
    } catch {
      setError("No pudimos registrar tu correo. Vuelve a intentarlo.");
      setDone(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] border-b border-cream/40 focus-within:border-cream">
        <label htmlFor="newsletter-email" className="sr-only">
          Correo electrónico
        </label>
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="Tu correo electrónico"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby="newsletter-msg"
          className="min-w-0 bg-transparent py-3 text-base text-cream placeholder:text-cream/50 focus:outline-hidden"
        />
        <button
          type="submit"
          disabled={sending}
          className="min-h-12 pl-4 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-cream transition-colors hover:text-terracotta disabled:opacity-60"
        >
          {sending ? "Enviando…" : "Suscribirme"}
        </button>
      </div>
      <p id="newsletter-msg" role="status" className="mt-3 min-h-5 text-xs text-cream/80">
        {error || (done ? "¡Gracias por unirte a nuestra mesa! Te escribiremos con novedades." : "")}
      </p>
    </form>
  );
}
