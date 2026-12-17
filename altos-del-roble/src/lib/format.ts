/** Formats an amount in Chilean pesos, e.g. 24900 -> "$24.900 CLP". */
export function formatCLP(amount: number): string {
  const digits = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `$${digits} CLP`;
}
