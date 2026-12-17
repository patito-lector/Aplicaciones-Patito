import { images } from "./images";

// Fictional wine catalogue. Edit, add or remove entries here; pages and links follow.
export type Wine = {
  slug: string;
  number: string;
  name: string;
  line: string;
  variety: string;
  year: number;
  notes: string;
  description: string;
  tasting: { vista: string; nariz: string; boca: string };
  pairing: string;
  aging: string;
  serving: string;
  alcohol: string;
  price: number;
  image: string;
};

export const wines: Wine[] = [
  {
    slug: "gran-reserva-cabernet-sauvignon",
    number: "01",
    name: "Altos del Roble Gran Reserva Cabernet Sauvignon",
    line: "Gran Reserva",
    variety: "Cabernet Sauvignon",
    year: 2022,
    notes: "Frutos negros, especias y madera tostada.",
    description:
      "Nuestro tinto más clásico. Nace en los cuarteles altos de la viña, donde las parras maduran lento y concentran fruta, estructura y profundidad.",
    tasting: {
      vista: "Rojo rubí profundo con ribetes violáceos.",
      nariz: "Cassis, mora madura, pimienta negra y un fondo de cedro tostado.",
      boca: "Estructurado y envolvente, de taninos firmes y final largo.",
    },
    pairing: "Carnes rojas a la parrilla, cordero al palo y quesos maduros.",
    aging: "14 meses en barricas de roble francés.",
    serving: "16 – 18 °C",
    alcohol: "14,0 % vol.",
    price: 24900,
    image: images.vinoCabernet,
  },
  {
    slug: "carmenere",
    number: "02",
    name: "Altos del Roble Carménère",
    line: "Varietal de autor",
    variety: "Carménère",
    year: 2023,
    notes: "Ciruelas, pimienta y chocolate.",
    description:
      "La cepa emblemática de Chile, en una versión jugosa y especiada que habla de tardes cálidas y suelos arcillosos.",
    tasting: {
      vista: "Rojo carmín intenso y brillante.",
      nariz: "Ciruela negra, pimienta recién molida y notas de chocolate amargo.",
      boca: "Suave y sedoso, de acidez amable y final especiado.",
    },
    pairing: "Preparaciones especiadas, carnes asadas y pastel de choclo.",
    aging: "8 meses en barricas de roble de segundo uso.",
    serving: "15 – 17 °C",
    alcohol: "13,5 % vol.",
    price: 18900,
    image: images.vinoCarmenere,
  },
  {
    slug: "reserva-merlot",
    number: "03",
    name: "Altos del Roble Reserva Merlot",
    line: "Reserva",
    variety: "Merlot",
    year: 2022,
    notes: "Frutos rojos, vainilla y especias suaves.",
    description:
      "Un Merlot redondo y amable, criado con paciencia en la cava para lograr una textura aterciopelada.",
    tasting: {
      vista: "Rojo cereza con reflejos granates.",
      nariz: "Frambuesa, guinda y un toque dulce de vainilla.",
      boca: "Redondo, de taninos suaves y final fresco.",
    },
    pairing: "Pastas con salsas de tomate, aves asadas y quesos semimaduros.",
    aging: "10 meses en barricas de roble francés y americano.",
    serving: "15 – 17 °C",
    alcohol: "13,5 % vol.",
    price: 19900,
    image: images.vinoMerlot,
  },
  {
    slug: "sauvignon-blanc",
    number: "04",
    name: "Altos del Roble Sauvignon Blanc",
    line: "Varietal de autor",
    variety: "Sauvignon Blanc",
    year: 2024,
    notes: "Cítricos, hierbas frescas y notas minerales.",
    description:
      "Un blanco vibrante, cosechado de madrugada para conservar toda su frescura y tensión.",
    tasting: {
      vista: "Amarillo pálido con destellos verdosos.",
      nariz: "Lima, pomelo, hierba recién cortada y piedra mojada.",
      boca: "Fresco y nítido, de acidez viva y final mineral.",
    },
    pairing: "Pescados, mariscos, ceviches y quesos frescos.",
    aging: "4 meses sobre sus lías en acero inoxidable.",
    serving: "8 – 10 °C",
    alcohol: "12,5 % vol.",
    price: 16900,
    image: images.vinoSauvignon,
  },
  {
    slug: "rose-de-temporada",
    number: "05",
    name: "Altos del Roble Rosé de Temporada",
    line: "Temporada",
    variety: "Rosé",
    year: 2024,
    notes: "Frutillas, flores y frutos frescos.",
    description:
      "Una partida pequeña que elaboramos cada verano: delicado, floral y pensado para las tardes largas en la terraza.",
    tasting: {
      vista: "Rosa pálido con matices salmón.",
      nariz: "Frutilla fresca, pétalos de rosa y durazno blanco.",
      boca: "Ligero y refrescante, con un final frutal y seco.",
    },
    pairing: "Ensaladas, tablas de verano, sushi y postres con frutos rojos.",
    aging: "Sin paso por madera, para conservar la fruta.",
    serving: "8 – 10 °C",
    alcohol: "12,0 % vol.",
    price: 15900,
    image: images.vinoRose,
  },
  {
    slug: "edicion-especial",
    number: "06",
    name: "Altos del Roble Edición Especial",
    line: "Edición limitada",
    variety: "Ensamblaje de autor",
    year: 2021,
    notes: "Frutos maduros, cacao y especias.",
    description:
      "El vino más personal de la casa: un ensamblaje de nuestras mejores barricas, embotellado en una partida numerada.",
    tasting: {
      vista: "Rojo granate profundo, casi opaco.",
      nariz: "Higos, mora en compota, cacao y clavo de olor.",
      boca: "Amplio y complejo, de taninos pulidos y un final que perdura.",
    },
    pairing: "Carnes de cocción lenta, caza, chocolate amargo y quesos azules.",
    aging: "20 meses en barricas nuevas de roble francés.",
    serving: "17 – 18 °C",
    alcohol: "14,5 % vol.",
    price: 32900,
    image: images.vinoEdicion,
  },
];

export const getWine = (slug: string) => wines.find((w) => w.slug === slug);
