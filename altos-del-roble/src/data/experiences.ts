import { images } from "./images";

// Fictional experiences. Prices are in Chilean pesos (CLP).
export type PriceUnit = "persona" | "pareja";

export type Experience = {
  slug: string;
  number: string;
  name: string;
  price: number;
  unit: PriceUnit;
  duration: string;
  summary: string;
  includes: string[];
  ideal: string;
  cta: string;
  featured: boolean;
  image: string;
  imageAlt: string;
};

export const experiences: Experience[] = [
  {
    slug: "cata-esencial",
    number: "01",
    name: "Cata Esencial",
    price: 24900,
    unit: "persona",
    duration: "60 minutos",
    summary:
      "La puerta de entrada a la viña: un recorrido breve y una degustación guiada para descubrir nuestras variedades.",
    includes: [
      "Recorrido introductorio por la viña.",
      "Degustación de tres vinos.",
      "Explicación de variedades y aromas.",
      "Copa de regalo de la experiencia.",
    ],
    ideal: "Primeras visitas y grupos de amigos.",
    cta: "Reservar cata",
    featured: false,
    image: images.expCataEsencial,
    imageAlt: "Tres copas de vino sobre una mesa rústica con viñedos al fondo",
  },
  {
    slug: "experiencia-gran-reserva",
    number: "02",
    name: "Experiencia Gran Reserva",
    price: 39900,
    unit: "persona",
    duration: "90 minutos",
    summary:
      "Un recorrido por la bodega y la cava de barricas que termina en una degustación de nuestros vinos premium.",
    includes: [
      "Visita guiada por la bodega.",
      "Recorrido por la cava de barricas.",
      "Degustación de cuatro vinos premium.",
      "Tabla de quesos y frutos secos.",
      "Explicación de técnicas de degustación.",
    ],
    ideal: "Quienes quieren conocer el proceso a fondo.",
    cta: "Reservar experiencia",
    featured: false,
    image: images.expGranReserva,
    imageAlt: "Mesa de degustación elegante en una cava de barricas",
  },
  {
    slug: "picnic-entre-vinedos",
    number: "03",
    name: "Picnic entre Viñedos",
    price: 54900,
    unit: "pareja",
    duration: "2 horas",
    summary:
      "Un espacio privado entre las parras, una canasta gourmet y el atardecer del valle solo para dos.",
    includes: [
      "Espacio privado entre las parras.",
      "Canasta gourmet.",
      "Selección de quesos y productos locales.",
      "Una botella de vino de la casa.",
      "Decoración rústica.",
      "Vista panorámica de los viñedos.",
    ],
    ideal: "Parejas, aniversarios y celebraciones íntimas.",
    cta: "Reservar picnic",
    featured: false,
    image: images.expPicnic,
    imageAlt: "Picnic con mantel de lino, copas y botella de vino entre las parras",
  },
  {
    slug: "cata-privada-premium",
    number: "04",
    name: "Cata Privada Premium",
    price: 79900,
    unit: "persona",
    duration: "2 horas",
    summary:
      "Nuestra experiencia más exclusiva: una mesa privada en la cava, añadas seleccionadas y maridaje gourmet.",
    includes: [
      "Cata guiada personalizada.",
      "Selección de cinco vinos de edición especial.",
      "Degustación de añadas seleccionadas.",
      "Maridaje gourmet.",
      "Acceso exclusivo a la cava.",
      "Atención personalizada.",
    ],
    ideal: "Conocedores y ocasiones muy especiales.",
    cta: "Solicitar reserva",
    featured: true,
    image: images.expPrivada,
    imageAlt: "Mesa privada en una cava de lujo con iluminación cálida",
  },
];

export const getExperience = (slug: string) => experiences.find((e) => e.slug === slug);
