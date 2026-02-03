export function cellToString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  return String(value);
}
