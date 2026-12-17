import { Link } from "@tanstack/react-router";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { experiences } from "@/data/experiences";
import { brand, contact, navigation } from "@/data/site";
import { wines } from "@/data/wines";
import { NewsletterForm } from "./NewsletterForm";
import { OakMark } from "./OakMark";

const heading = "eyebrow text-terracotta";
const item = "link-line text-sm text-cream/80 hover:text-cream";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-burgundy-deep text-cream">
      <div className="mx-auto max-w-[92rem] px-6 pb-10 pt-20 lg:px-10 lg:pt-28">
        <div className="grid gap-14 border-b border-cream/15 pb-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-24">
          <div>
            <p className="font-display text-[clamp(2.4rem,6vw,5rem)] uppercase leading-[0.95]">
              El vino se comparte. Los momentos perduran.
            </p>
          </div>
          <div className="lg:pt-3">
            <h2 className="font-display text-3xl uppercase">Únete a nuestra mesa.</h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/75">Recibe novedades, nuevas cosechas y experiencias especiales.</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))]">
          <div>
            <Link to="/" className="flex items-center gap-3">
              <OakMark className="size-11" />
              <span className="font-display text-2xl uppercase tracking-[0.2em]">{brand.name}</span>
            </Link>
            <p className="mt-5 font-display text-xl italic text-cream/80">“{brand.slogan}”</p>
          </div>

          <nav aria-label="Navegación del pie">
            <h3 className={heading}>Navegación</h3>
            <ul className="mt-5 space-y-3">
              {navigation.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className={item}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Catálogo de vinos">
            <h3 className={heading}>Vinos</h3>
            <ul className="mt-5 space-y-3">
              {wines.map((w) => (
                <li key={w.slug}>
                  <Link to="/vinos/$slug" params={{ slug: w.slug }} className={item}>
                    {w.variety}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Experiencias">
            <h3 className={heading}>Experiencias</h3>
            <ul className="mt-5 space-y-3">
              {experiences.map((e) => (
                <li key={e.slug}>
                  <Link to="/experiencias/$slug" params={{ slug: e.slug }} className={item}>
                    {e.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className={heading}>Contacto</h3>
            <ul className="mt-5 space-y-3 text-sm text-cream/80">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
                <a href={`mailto:${contact.email}`} className="link-line break-all">
                  {contact.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="link-line">
                  {contact.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
                {contact.location}
              </li>
              <li className="flex items-start gap-3">
                <Instagram className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
                {contact.instagram}
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-cream/15 pt-8 text-xs leading-relaxed text-cream/60 md:flex-row md:justify-between">
          <p className="max-w-2xl">{brand.demoNotice}</p>
          <p>Beber con moderación. Venta solo a mayores de 18 años.</p>
        </div>
      </div>
    </footer>
  );
}
