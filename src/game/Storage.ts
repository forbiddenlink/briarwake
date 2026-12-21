// The game was renamed from Briarwake, and its localStorage keys moved with it.
// Reads try the new key first, then the old one, so saved scores and settings
// carry over. Writes always go to the new key.
export function readStored(key: string, legacyKey: string): string | null {
  return localStorage.getItem(key) ?? localStorage.getItem(legacyKey)
}
