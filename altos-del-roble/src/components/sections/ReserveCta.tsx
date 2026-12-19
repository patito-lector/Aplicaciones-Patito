import { Link } from "@tanstack/react-router";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { ExpandFrame } from "@/components/motion/ExpandFrame";
import { Reveal } from "@/components/motion/Reveal";
import { images } from "@/data/images";

export function ReserveCta() {
  return (
    <section className="bg-background">
      <ExpandFrame className="relative isolate overflow-hidden bg-carbon text-cream">
        <ParallaxImage src={images.reservaMesa} alt="Mesa de degustación entre viñedos al atardecer" className="absolute inset-0 -z-10" strength={12} width={1792} height={1008} />
        <div className="absolute inset-0 -z-10 bg-carbon/60" />
        <Reveal className="mx-auto max-w-4xl px-6 py-32 text-center md:py-48">
          <p className="eyebrow text-linen">Reserva tu experiencia</p>
          <h2 className="mt-6 font-display text-[clamp(2.6rem,7vw,6.5rem)] uppercase">Tu mesa entre los viñedos te espera.</h2>
          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-cream/85">Elige tu experiencia y déjanos preparar un momento especial.</p>
          <Link to="/contacto" className="btn mt-10 bg-cream text-carbon hover:bg-terracotta hover:text-cream">
            Reservar experiencia
          </Link>
        </Reveal>
      </ExpandFrame>
    </section>
  );
}
