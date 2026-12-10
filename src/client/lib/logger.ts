/**
 * Browser console logger wrapper for non-fatal storage warnings without raw console calls elsewhere.
 * @see CODE_QUALITY.md
 */

/** Log a structured client-side warning. */
export function logClientWarn(message: string, detail?: unknown): void {
  console.warn(message, detail);
}
