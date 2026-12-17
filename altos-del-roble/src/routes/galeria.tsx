import { createFileRoute } from "@tanstack/react-router";
import { GalleryGrid } from "@/components/sections/GalleryGrid";
import { ReserveCta } from "@/components/sections/ReserveCta";
import { PageHero } from "@/components/site/PageHero";
import { images } from "@/data/images";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/galeria")({
  head: () => ({
    meta: seo("Galería — Altos del Roble", "Recorre el universo de Altos del Roble: vendimia, uvas, barricas, botellas, catas, gastronomía, paisajes y arquitectura."),
  }),
  component: Galeria,
});

function Galeria() {
  return (
    <>
      <PageHero
        image={images.sceneCosecha}
        imageAlt="Vendimia en los viñedos al atardecer"
        eyebrow="Galería inmersiva"
        title={["El universo", "de la viña."]}
        subtitle="Vendimia, cava, mesa y paisaje: un recorrido en imágenes."
      />
      <section className="bg-background px-3 py-16 md:px-5 md:py-24">
        <div className="mx-auto max-w-[110rem]">
          <GalleryGrid />
        </div>
      </section>
      <ReserveCta />
    </>
  );
}
