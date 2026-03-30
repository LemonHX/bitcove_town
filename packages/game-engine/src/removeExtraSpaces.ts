/** Normalise a string for deduplication comparisons (collapse whitespace). */
export function formatForComparison(s: string): string {
  return s.trim().replace(/\s+/g, " ");
}
