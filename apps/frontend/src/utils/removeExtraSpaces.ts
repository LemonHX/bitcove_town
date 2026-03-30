export function removeExtraSpaces(text: string, trim?: boolean): string {
  let result = text.replace(/\s+/g, " ");
  if (trim) {
    result = result.trim();
  }
  return result;
}

export function formatForComparison(text: string, noLowerCase?: boolean): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (noLowerCase) return trimmed;
  return trimmed.toLowerCase();
}
