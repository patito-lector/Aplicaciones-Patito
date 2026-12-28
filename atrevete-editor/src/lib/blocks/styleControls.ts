// Controles visuales de estilo. Cada uno es un grupo de clases de Tailwind
// excluyentes entre sí: elegir una reemplaza a las demás del grupo.
// Lo que no cubran estos controles se escribe a mano en "Clases".

export interface StyleControl {
  label: string;
  options: { label: string; value: string }[];
}

const options = (map: Record<string, string>) => Object.entries(map).map(([label, value]) => ({ label, value }));

export const styleControls: StyleControl[] = [
  {
    label: 'Tamaño de texto',
    options: options({ Pequeño: 'text-sm', Normal: 'text-base', Grande: 'text-xl', Título: 'text-3xl', Enorme: 'text-5xl' }),
  },
  { label: 'Alineación', options: options({ Izquierda: 'text-left', Centro: 'text-center', Derecha: 'text-right' }) },
  { label: 'Grosor', options: options({ Normal: 'font-normal', Medio: 'font-medium', Negrita: 'font-bold' }) },
  {
    label: 'Color de texto',
    options: options({ Negro: 'text-stone-900', Gris: 'text-stone-500', Blanco: 'text-white' }),
  },
  {
    label: 'Fondo',
    options: options({ Blanco: 'bg-white', Claro: 'bg-stone-100', Oscuro: 'bg-stone-900' }),
  },
  { label: 'Espacio vertical', options: options({ Ninguno: 'py-0', Poco: 'py-6', Medio: 'py-16', Mucho: 'py-28' }) },
];

export const currentOption = (control: StyleControl, classes: string[] = []) =>
  control.options.find((o) => classes.includes(o.value))?.value ?? '';

export function applyOption(control: StyleControl, classes: string[] = [], value: string): string[] {
  const rest = classes.filter((c) => !control.options.some((o) => o.value === c));
  return value ? [...rest, value] : rest;
}
