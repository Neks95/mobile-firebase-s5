/**
 * Convertit un prix (nombre, chaîne "59.99", "Gratuit", "Free", "0") en nombre.
 * Renvoie 0 si la valeur est manquante ou non numérique.
 */
export function extrairePrix(prix: unknown): number {
  if (typeof prix === "number") return Number.isFinite(prix) ? prix : 0;
  if (typeof prix !== "string") return 0;

  const texte = prix.trim().toLowerCase();
  if (!texte || texte.includes("gratuit") || texte.includes("free")) return 0;

  const num = parseFloat(texte.replace(",", ".").replace(/[^0-9.]/g, ""));
  return Number.isNaN(num) ? 0 : num;
}
