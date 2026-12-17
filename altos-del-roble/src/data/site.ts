// Brand, contact and navigation content. Everything here is fictional demo data:
// replace these values with the real ones when the brand goes live.

export const brand = {
  name: "Altos del Roble",
  fullName: "Viña Altos del Roble",
  slogan: "El tiempo se transforma en vino.",
  location: "Valle de Colchagua, Región de O'Higgins, Chile",
  shortLocation: "Valle de Colchagua, Chile",
  description:
    "Viña boutique ficticia del Valle de Colchagua: vinos de autor, catas y experiencias entre viñedos, barricas y atardeceres.",
  demoNotice:
    "Sitio demostrativo. Altos del Roble es una marca ficticia: sus vinos, precios, experiencias y datos de contacto son de ejemplo.",
};

export const contact = {
  email: "reservas@altosdelroble.cl",
  phone: "+56 9 6123 4580",
  location: "Valle de Colchagua, Chile",
  instagram: "@altosdelroble.vina",
  hours: "Martes a domingo · 10:30 a 18:30 h",
};

export const stats = [
  { value: 35, label: "hectáreas de viñedos" },
  { value: 12, label: "años de historia" },
  { value: 6, label: "variedades de uva" },
  { value: 4, label: "líneas de vinos" },
];

export const navigation = [
  { label: "Inicio", to: "/" },
  { label: "Nuestra Viña", to: "/nuestra-vina" },
  { label: "Vinos", to: "/vinos" },
  { label: "Experiencias", to: "/experiencias" },
  { label: "Galería", to: "/galeria" },
  { label: "Contacto", to: "/contacto" },
] as const;

export const timeSlots = ["11:00", "12:30", "15:00", "16:30", "18:00"];

export const milestones = [
  { year: "2014", title: "Las primeras parras", text: "Plantamos nuestras primeras hectáreas a los pies de un viejo roble que dio nombre a la casa." },
  { year: "2017", title: "La primera vendimia", text: "Cosechamos a mano nuestro primer Carménère y embotellamos una partida mínima." },
  { year: "2019", title: "Nace la cava", text: "Construimos la cava de barricas bajo la casona, con piedra y madera de la zona." },
  { year: "2022", title: "Abrimos las puertas", text: "Comenzamos a recibir visitantes con catas, recorridos y mesas entre los viñedos." },
  { year: "2026", title: "Cuatro líneas, una tierra", text: "Hoy elaboramos seis variedades en cuatro líneas de vinos de autor." },
];

export const pillars = [
  { title: "La tierra", text: "Suelos de arcilla y granito, mañanas frescas y tardes largas. Trabajamos cada cuartel según lo que la tierra pide." },
  { title: "El tiempo", text: "Cosecha manual, fermentaciones lentas y crianza en roble. Nada se apura; el carácter llega cuando tiene que llegar." },
  { title: "La mesa", text: "El vino se entiende compartiéndolo. Por eso abrimos la casa, la cava y los viñedos a quienes quieran quedarse un rato." },
];
