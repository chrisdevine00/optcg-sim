/**
 * What the app build leaves out of two JSON files the AI imports (DECISIONS 2026-12-18, "Room in the Play
 * route"). Both files are also read whole from disk by scripts and tests; only the app's bundle is slimmed,
 * in `app/vite.config.ts`, for the page and the workers alike.
 *
 * - `cards/data/play-frequency.json`: `ai/src/knowledge.ts` reads `asOf`, `leaderColors` and, per card, the
 *   fields of its `FrequencyRow`. `window`, `events`, `decks`, `leaders` and each card's `share` are for the
 *   meta report and the coverage measure, which read the file from disk.
 * - `ai/playbooks/*.json`: `notes` (where each choice comes from) and `assertions` (the game-plan checks the
 *   AI tests run) are read by people and tests, never by the app.
 */

/** The per-card fields `FrequencyRow` in `ai/src/knowledge.ts` declares. */
export const FREQUENCY_ROW_FIELDS = [
  'id',
  'decks',
  'copies',
  'colors',
  'category',
  'standard',
  'limit',
] as const;

/** The top-level fields of the play-frequency table the app reads. */
export const FREQUENCY_FIELDS = ['asOf', 'cards', 'leaderColors'] as const;

/** Playbook fields the app never reads. */
export const PLAYBOOK_DROPPED = ['notes', 'assertions'] as const;

const pick = (o: Record<string, unknown>, keys: readonly string[]): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in o) out[k] = o[k];
  return out;
};

export function slimPlayFrequency(data: Record<string, unknown>): Record<string, unknown> {
  const out = pick(data, FREQUENCY_FIELDS);
  if (Array.isArray(out.cards))
    out.cards = (out.cards as Record<string, unknown>[]).map((r) => pick(r, FREQUENCY_ROW_FIELDS));
  return out;
}

export function slimPlaybook(data: Record<string, unknown>): Record<string, unknown> {
  const dropped: readonly string[] = PLAYBOOK_DROPPED;
  return Object.fromEntries(Object.entries(data).filter(([k]) => !dropped.includes(k)));
}

/** The slimmer for a module id, or null for a file left whole. */
export function slimmerFor(
  id: string,
): ((data: Record<string, unknown>) => Record<string, unknown>) | null {
  const path = id.split('?')[0]!.split('\\').join('/');
  if (path.endsWith('/cards/data/play-frequency.json')) return slimPlayFrequency;
  if (/\/ai\/playbooks\/[^/]+\.json$/.test(path)) return slimPlaybook;
  return null;
}
