export function dateFormatter(value: unknown): string | null {
  if (!value) return null;

  // Se vier como Date (exceljs pode retornar Date)
  if (value instanceof Date) {
    return value.toISOString(); // já retorna no padrão "2025-05-01T14:26:49.000Z"
  }

  if (typeof value === "string") {
    // "2025-05-01 11:26:49" -> tratar como horário local (UTC-3) e converter para UTC
    const normalized = value.replace(" ", "T");

    const date = new Date(normalized);
    if (isNaN(date.getTime())) return null;

    return date.toISOString();
  }

  return null;
}
