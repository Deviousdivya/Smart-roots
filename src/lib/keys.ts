/** "1" to "5" (top row or numpad, which both report the digit as `key`) pick that rating; anything else, or a modified key press, does not. */
export function keyToRating(key: string, mods: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean } = {}): number | null {
  if (mods.ctrlKey || mods.metaKey || mods.altKey) return null;
  return /^[1-5]$/.test(key) ? Number(key) : null;
}
