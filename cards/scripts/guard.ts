/**
 * The scheduled job's guards (`cards:update --guard`, design 2026-12-24): one bad row, a broken
 * refresh or a source that is down never damages or removes a card we already have, and never stops
 * the new ones.
 */
import { isDeepStrictEqual } from 'node:util';
import type { Card, Manifest } from '../src/schema.ts';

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

/**
 * A person has verified the card, or an override has given it a new value: their word, not
 * upstream's. A note alone is no sign: it records what upstream said, and comes and goes with it.
 */
const byHand = (had: Card, now: Card) => {
  const before = overrides(had);
  return (
    (now.verified && !had.verified) ||
    overrides(now).some(
      (f) =>
        !before.some((b) => b.field === f.field && b.to === f.to) &&
        !isDeepStrictEqual(had[f.field as keyof Card], now[f.field as keyof Card]),
    )
  );
};
const overrides = (c: Card) => (c.textFixes ?? []).filter((f) => f.kind === 'override');

const bare = (s: string) => s.replace(/['‘’\s]/g, '');

/** `had`, when `now` is only `had` with line breaks or apostrophes lost; otherwise `now`. */
export function unflattened<T extends string | null>(had: T, now: T): T {
  if (had === null || now === null || bare(had) !== bare(now)) return now;
  return [/\n/g, /['‘’]/g].some((m) => (now.match(m)?.length ?? 0) < (had.match(m)?.length ?? 0))
    ? had
    : now;
}

/** The card with what the source merely lost put back. */
function restore(had: Card, now: Card): Card {
  const list = (a: string[], b: string[]) =>
    a.length === b.length ? b.map((v, i) => unflattened(a[i]!, v)) : b;
  return {
    ...now,
    name: unflattened(had.name, now.name),
    effectText: unflattened(had.effectText, now.effectText),
    triggerText: unflattened(had.triggerText, now.triggerText),
    types: list(had.types, now.types),
    attributes: list(had.attributes, now.attributes) as Card['attributes'],
  };
}

/** The card without our notes on where it came from. */
const facts = (c: Card) => {
  const { textFixes: _f, fetchedAt: _at, ...rest } = JSON.parse(JSON.stringify(c)) as Card;
  return rest;
};

/** True when nothing but those notes differs: then the card stays byte for byte as it was. */
export const sameCard = (a: Card, b: Card): boolean => isDeepStrictEqual(facts(a), facts(b));

/** True when two manifests differ only in times and repair counts. */
export function sameManifest(a: Partial<Manifest>, b: Partial<Manifest>): boolean {
  const facts = ({ fetchedAt: _f, generatedAt: _g, repairs: _r, ...rest }: Partial<Manifest>) =>
    rest;
  return isDeepStrictEqual(facts(a), facts(b));
}

export function guard(input: {
  prev: ReadonlyMap<string, Card>;
  next: ReadonlyMap<string, Card>;
  fatals: readonly string[];
  scripted: ReadonlySet<string>;
}): Guarded {
  const { prev, scripted } = input;
  // What the source merely lost is put back before anything is compared or counted.
  const next = new Map(
    [...input.next].map(([id, now]) => {
      const had = prev.get(id);
      return [id, had && !now.preview ? restore(had, now) : now];
    }),
  );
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
  for (const [id, had] of prev) if (sameCard(had, cards.get(id)!)) cards.set(id, had);
  return { cards, kept, skipped, heldText, degraded, fatals };
}
