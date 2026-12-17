import { images } from "./images";

// Gallery photographs. `span` controls the size of each tile in the editorial grid.
export type GalleryItem = {
  src: string;
  alt: string;
  category: string;
  span: "wide" | "tall" | "big" | "normal";
};

export const gallery: GalleryItem[] = [
  { src: images.sceneCosecha, alt: "Manos cosechando racimos durante la vendimia", category: "Vendimia", span: "big" },
  { src: images.sceneOrigen, alt: "Racimo de uvas tintas con gotas de rocío", category: "Uvas", span: "normal" },
  { src: images.detalleBarricas, alt: "Detalle de barricas de roble en la cava", category: "Barricas", span: "tall" },
  { src: images.vinoEdicion, alt: "Botella Altos del Roble Edición Especial", category: "Botellas", span: "tall" },
  { src: images.sceneCopa, alt: "Vino tinto sirviéndose en una copa de cristal", category: "Copas", span: "wide" },
  { src: images.expGranReserva, alt: "Mesa de cata en la cava de barricas", category: "Catas", span: "normal" },
  { src: images.maridajeTabla, alt: "Tabla de quesos, pan y frutos secos", category: "Gastronomía", span: "tall" },
  { src: images.panorama, alt: "Vista panorámica del valle y sus viñedos", category: "Paisajes", span: "wide" },
  { src: images.lugarBodega, alt: "Casona de la bodega con corredor de pilares", category: "Arquitectura", span: "normal" },
  { src: images.expPicnic, alt: "Picnic al atardecer entre las parras", category: "Aire libre", span: "big" },
  { src: images.panAceitunas, alt: "Pan artesanal, aceitunas y nueces", category: "Gastronomía", span: "normal" },
  { src: images.sceneBodega, alt: "Pasillo de la cava con barricas a ambos lados", category: "Barricas", span: "wide" },
  { src: images.lugarTerraza, alt: "Terraza con mesas de degustación al atardecer", category: "Aire libre", span: "tall" },
  { src: images.maridajeCarnes, alt: "Carne a la parrilla junto al fuego", category: "Gastronomía", span: "normal" },
  { src: images.lugarCamino, alt: "Camino rural con álamos y la cordillera al fondo", category: "Paisajes", span: "normal" },
  { src: images.expCataEsencial, alt: "Tres copas de vino frente a los viñedos", category: "Catas", span: "wide" },
  { src: images.vinoRose, alt: "Botella Altos del Roble Rosé de Temporada", category: "Botellas", span: "normal" },
  { src: images.reservaMesa, alt: "Mesa larga de degustación entre viñedos", category: "Aire libre", span: "normal" },
];
