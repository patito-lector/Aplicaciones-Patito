import { createFileRoute } from "@tanstack/react-router";
import { ContactInfo } from "@/components/sections/ContactInfo";
import { ReservationForm } from "@/components/sections/ReservationForm";
import { PageHero } from "@/components/site/PageHero";
import { images } from "@/data/images";
import { getWine } from "@/data/wines";
import { seo } from "@/lib/seo";

type ContactSearch = { experiencia?: string; vino?: string };

export const Route = createFileRoute("/contacto")({
  // `experiencia` preselects an experience; `vino` starts a question about a wine.
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    const result: ContactSearch = {};
    const experiencia = search["experiencia"];
    const vino = search["vino"];
    if (typeof experiencia === "string") result.experiencia = experiencia;
    if (typeof vino === "string") result.vino = vino;
    return result;
  },
  head: () => ({
    meta: seo("Reserva tu experiencia — Altos del Roble", "Elige tu experiencia, fecha y número de asistentes, y envía tu solicitud de reserva a Altos del Roble."),
  }),
  component: Contacto,
});

function Contacto() {
  const { experiencia, vino } = Route.useSearch();
  const wine = vino ? getWine(vino) : undefined;

  return (
    <>
      <PageHero
        image={images.reservaMesa}
        imageAlt="Mesa de degustación entre viñedos al atardecer"
        eyebrow="Reserva tu experiencia"
        title={["Tu próxima experiencia", "comienza aquí."]}
        subtitle="Elige tu experiencia y déjanos preparar un momento especial."
      />
      <section className="bg-background py-20 md:py-28">
        <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
          <ReservationForm key={`${experiencia ?? ""}-${vino ?? ""}`} initialExperience={experiencia} initialComments={wine ? `Consulta por el vino: ${wine.name}.` : undefined} />
        </div>
      </section>
      <ContactInfo />
    </>
  );
}
