import { Clock, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { IllustrativeMap } from "@/components/site/IllustrativeMap";
import { contact } from "@/data/site";

const rows = [
  { icon: Mail, label: "Correo", value: contact.email },
  { icon: Phone, label: "Teléfono", value: contact.phone },
  { icon: MapPin, label: "Ubicación referencial", value: contact.location },
  { icon: Instagram, label: "Instagram", value: contact.instagram },
  { icon: Clock, label: "Horario de visitas", value: contact.hours },
];

export function ContactInfo() {
  return (
    <section className="bg-linen py-24 md:py-32">
      <div className="mx-auto grid max-w-[92rem] gap-14 px-6 lg:grid-cols-2 lg:gap-24 lg:px-10">
        <div>
          <p className="eyebrow text-terracotta">Contacto</p>
          <h2 className="mt-6 font-display text-5xl uppercase text-burgundy md:text-6xl">Conversemos.</h2>
          <dl className="mt-10 divide-y divide-wood/15 border-y border-wood/15">
            {rows.map(({ icon: Icon, label, value }) => (
              <div key={label} className="grid grid-cols-[auto_minmax(0,1fr)] gap-5 py-5">
                <Icon className="mt-1 size-5 text-terracotta" strokeWidth={1.5} />
                <div className="min-w-0">
                  <dt className="eyebrow text-muted-foreground">{label}</dt>
                  <dd className="mt-1 break-words font-display text-2xl text-carbon">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
            Datos demostrativos y ficticios: el correo, el teléfono, la cuenta de Instagram y la ubicación no pertenecen a una empresa real.
          </p>
        </div>
        <IllustrativeMap className="self-center" />
      </div>
    </section>
  );
}
