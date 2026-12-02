/**
 * Shared profile avatar helpers.
 * Renders only the single starting alphabet of a user's name across the app.
 */

export function getStartingAlphabet(name?: string | null): string {
  const clean = (name || '').trim().replace(/^[^a-zA-Z0-9]+/, '');
  return (clean[0] || 'U').toUpperCase();
}

const AVATAR_BG_CLASSES = [
  'bg-blue-600 text-white',
  'bg-indigo-600 text-white',
  'bg-emerald-600 text-white',
  'bg-violet-600 text-white',
  'bg-amber-600 text-white',
  'bg-teal-600 text-white',
  'bg-slate-800 text-white',
];

export function getAlphabetBadgeColor(name?: string | null): string {
  const letter = getStartingAlphabet(name);
  const idx = letter.charCodeAt(0) % AVATAR_BG_CLASSES.length;
  return AVATAR_BG_CLASSES[idx];
}
