import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { IllustrativeMap } from "@/components/site/IllustrativeMap";
import { images } from "@/data/images";
import { brand } from "@/data/site";

export function PlaceSection() {
  return (
    <section className="bg-olive py-24 text-cream md:py-40">
      <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-linen">El lugar · {brand.location}</p>
            <SplitHeading lines={["Un refugio", "entre viñedos."]} className="mt-6 text-[clamp(2.8rem,8vw,7rem)]" />
          </div>
          <Reveal className="lg:col-span-4 lg:col-start-9 lg:pt-16">
            <p className="font-display text-2xl italic leading-snug md:text-3xl">“Un lugar para detener el tiempo, respirar profundo y disfrutar de los pequeños placeres.”</p>
            <p className="mt-6 text-sm leading-relaxed text-cream/80">
              Caminos rurales bordeados de álamos, la cordillera siempre a la vista, una casona de adobe y teja, terrazas abiertas al atardecer y rincones
              pensados para degustar sin mirar el reloj.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-12 gap-4 md:mt-24 md:gap-8">
          <Reveal variant="mask" className="col-span-12 md:col-span-7">
            <ParallaxImage src={images.lugarCamino} alt="Camino rural con álamos, viñedos y la cordillera nevada" className="aspect-[3/2]" width={1536} height={1024} />
            <p className="eyebrow mt-4 text-linen">Caminos rurales y cordillera</p>
          </Reveal>
          <Reveal variant="mask" delay={0.15} className="col-span-8 md:col-span-4 md:col-start-9 md:mt-28">
            <ParallaxImage src={images.lugarTerraza} alt="Terraza con mesas de degustación frente a los viñedos al atardecer" className="aspect-[4/5]" strength={7} width={1152} height={1440} />
            <p className="eyebrow mt-4 text-linen">Terrazas y espacios de degustación</p>
          </Reveal>
          <Reveal className="col-span-12 md:col-span-6 md:col-start-2 md:-mt-10">
            <IllustrativeMap className="[&_figcaption]:text-cream/70" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
