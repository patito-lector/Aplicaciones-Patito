import { Link } from "@tanstack/react-router";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { StatCounter } from "@/components/motion/StatCounter";
import { images } from "@/data/images";
import { stats } from "@/data/site";

export function StatsRow() {
  return (
    <dl className="grid grid-cols-2 gap-y-10 border-t border-border pt-12 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="pr-4">
          <dt className="sr-only">{stat.label}</dt>
          <dd>
            <span className="block font-display text-6xl text-burgundy md:text-7xl">
              <StatCounter value={stat.value} />
            </span>
            <span className="eyebrow mt-3 block text-muted-foreground">{stat.label}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function VinaSection({ showLink = true }: { showLink?: boolean }) {
  return (
    <section className="relative overflow-hidden bg-background py-24 md:py-40">
      <div className="mx-auto max-w-[92rem] px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="eyebrow text-terracotta">Nuestra viña</p>
            <SplitHeading lines={["Una tierra.", "Una historia.", "Una pasión."]} className="mt-6 text-[clamp(2.8rem,8vw,7.5rem)] text-burgundy" />
          </div>
          <Reveal className="lg:col-span-4 lg:col-start-9 lg:pt-24">
            <p className="text-base leading-[1.9] text-wood md:text-lg">
              En Altos del Roble creemos que cada vino comienza mucho antes de llegar a la copa. Nace en la tierra, crece con las estaciones y encuentra su
              carácter en el tiempo. Somos una viña dedicada a crear experiencias que conectan el paisaje, la tradición y el placer de compartir.
            </p>
            {showLink ? (
              <Link to="/nuestra-vina" className="link-line eyebrow mt-8 inline-block bg-[length:100%_1px] pb-2 text-burgundy">
                Conoce nuestra historia →
              </Link>
            ) : null}
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-12 gap-4 md:mt-24 md:gap-8">
          <Reveal variant="mask" className="col-span-12 md:col-span-8">
            <ParallaxImage src={images.panorama} alt="Vista panorámica de los viñedos del valle al amanecer" className="aspect-[16/10]" />
          </Reveal>
          <Reveal variant="right" delay={0.15} className="col-span-7 md:col-span-4 md:mt-32">
            <ParallaxImage src={images.detalleBarricas} alt="Detalle de barricas de roble" className="aspect-[4/5]" strength={7} width={1152} height={1440} />
            <p className="eyebrow mt-4 text-muted-foreground">La cava · roble francés</p>
          </Reveal>
          <Reveal variant="zoom" className="col-span-5 mt-10 md:col-span-5 md:col-start-2 md:-mt-24">
            <ParallaxImage src={images.lugarBodega} alt="Casona tradicional de la bodega con corredor de pilares" className="aspect-[4/5] md:aspect-[3/2]" strength={7} />
            <p className="eyebrow mt-4 text-muted-foreground">La casona</p>
          </Reveal>
          <Reveal className="col-span-12 self-end md:col-span-5 md:col-start-8">
            <p className="font-display text-3xl italic leading-snug text-olive md:text-4xl">“Un paisaje de la zona central de Chile, entre la cordillera y el mar, donde el vino se hace sin apuro.”</p>
          </Reveal>
        </div>

        <div className="mt-20 md:mt-28">
          <StatsRow />
        </div>
      </div>
    </section>
  );
}
