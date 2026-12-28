/**
 * The scheduled job's guards (`cards:update --guard`, design 2026-12-24): one bad row, a broken
 * refresh or a source that is down never damages or removes a card we already have, and never stops
 * the new ones.
 */
import type { Card } from '../src/schema.ts';

/** More changed cards than this in one run is a broken source, not errata. */
export const MAX_CHANGED = 25;
/** More of our cards missing than this share, likewise. */
export const MAX_LOST = 0.02;

export interface Guarded {
  cards: Map<string, Card>;
  /** Ours, kept as they were: missing or unreadable upstream. */
  kept: string[];
  /** New and unreadable: left out. */
  skipped: string[];
  /** Scripted cards whose new text waits for a person. */
  heldText: string[];
  /** Why only new cards and printings were taken, or null. */
  degraded: string | null;
  /** Problems that name no card: these still stop the run. */
  fatals: string[];
}

const COMPARED = [
  'name',
  'category',
  'colors',
  'cost',
  'power',
  'counter',
  'life',
  'attributes',
  'types',
  'effectText',
  'triggerText',
] as const;

const differs = (a: Card, b: Card, fields: readonly (typeof COMPARED)[number][] = COMPARED) =>
  fields.some((f) => JSON.stringify(a[f]) !== JSON.stringify(b[f]));

/** A person's override has touched the card since we last wrote it: their word, not upstream's. */
const byHand = (had: Card, now: Card) =>
  (now.verified && !had.verified) || overrides(now) !== overrides(had);
const overrides = (c: Card) =>
  JSON.stringify((c.textFixes ?? []).filter((f) => f.kind === 'override'));

export function guard(input: {
  prev: ReadonlyMap<string, Card>;
  next: ReadonlyMap<string, Card>;
  fatals: readonly string[];
  scripted: ReadonlySet<string>;
}): Guarded {
  const { prev, next, scripted } = input;
  const failing = new Set<string>();
  const fatals: string[] = [];
  for (const f of input.fatals) {
    const id = /^(?:invalid: )?([A-Z]+\d*-\d{3})\b/.exec(f)?.[1];
    if (id) failing.add(id);
    else fatals.push(f);
  }

  let lost = 0;
  let changed = 0;
  for (const [id, had] of prev) {
    const now = next.get(id);
    if (!now || failing.has(id)) lost++;
    else if (!now.preview && !byHand(had, now) && differs(had, now)) changed++;
  }
  const degraded =
    lost > prev.size * MAX_LOST
      ? `${lost} of ${prev.size} cards missing or unreadable upstream`
      : changed > MAX_CHANGED
        ? `${changed} cards changed at once`
        : null;

  const cards = new Map<string, Card>();
  const kept: string[] = [];
  const skipped: string[] = [];
  const heldText: string[] = [];
  for (const [id, had] of prev) {
    const now = next.get(id);
    if (!now || failing.has(id)) {
      cards.set(id, had);
      kept.push(id);
      continue;
    }
    if (degraded && !now.preview && !had.preview && !byHand(had, now)) {
      cards.set(id, { ...had, artworks: now.artworks });
      continue;
    }
    let card = now.block === null && had.block !== null ? { ...now, block: had.block } : now;
    if (
      scripted.has(id) &&
      !now.preview &&
      !byHand(had, now) &&
      differs(had, now, ['effectText', 'triggerText'])
    ) {
      card = { ...card, effectText: had.effectText, triggerText: had.triggerText };
      heldText.push(id);
    }
    cards.set(id, card);
  }
  for (const [id, now] of next) {
    if (prev.has(id)) continue;
    if (failing.has(id)) skipped.push(id);
    else cards.set(id, now);
  }
  return { cards, kept, skipped, heldText, degraded, fatals };
}
