/**
 * `%q%` for a case-insensitive "contains" search. `%`, `_` and `\` are escaped so the user's text
 * matches literally instead of acting as wildcards.
 */
export function containsPattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}
