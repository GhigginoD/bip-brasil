export function formatISPB(value: string | number): string {
  if (value === null || value === undefined) {
    return "";
  }

  const digits = String(value).replace(/\D/g, "");

  if (digits.length > 8) {
    return digits;
  }

  return digits.padStart(8, "0");
}
