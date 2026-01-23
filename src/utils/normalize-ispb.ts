export function normalizeISPB(value: string | number): string {
  if (value === null || value === undefined) {
    return "";
  }
  // Converte para string
  const raw = String(value);

  // Remove tudo que não for dígito
  const digitsOnly = raw.replace(/\D/g, "");

  // Remove zeros à esquerda
  const normalized = digitsOnly.replace(/^0+/, "");

  return normalized;
}
