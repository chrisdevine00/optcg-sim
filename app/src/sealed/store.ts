/**
 * Sealed events (owner, 2026-12-04), in this browser only (`optcg.sealed.v1`, like saved decks: a
 * game's deck is looked up by id when it starts, so the events must be readable at once). An
 * event holds what was opened and built, not the games: a round's result is read from the saved
 * games (model.ts `roundResults`), so a deleted game un-plays its round.
 */
import type { AiTier } from '@optcg/ai';

export interface SealedOpponent {
  name: string;
  /** The 40 cards it built from its own six packs. */
  deck: string[];
}

export interface SealedEvent {
  /** `<time>-<random>`, in base 36. */
  id: string;
  set: string;
  /** The number the packs were opened with: the same seed opens the same packs. */
  seed: number;
  createdAt: string;
  tier: AiTier;
  /** The player's six packs, pack by pack. */
  packs: string[][];
  /** The packs can hold alternate arts (events from 2026-12-15 on; model.ts `artsOf`). */
  alternates?: boolean;
  /**
   * Only the last card of a pack can be above Rare or an alternate art (events from 2026-12-17 on,
   * the owner's call; model.ts `artsOf`). Earlier events keep the printings they were opened with.
   */
  hitSlot?: boolean;
  /** How many packs the player has turned over. */
  opened: number;
  /** The player's deck, one card number per copy. */
  deck: string[];
  /** One opponent per round, built when the event was made. */
  opponents: SealedOpponent[];
  /** True once the player has started the rounds (the deck can still be changed between them). */
  started: boolean;
}

export const SEALED_KEY = 'optcg.sealed.v1';
/** The newest events are kept. */
export const MAX_EVENTS = 12;
const TIERS = new Set(['rookie', 'pirate', 'warlord', 'emperor']);

const listeners = new Set<() => void>();
let cache: SealedEvent[] | null = null;

const isId = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const ids = (x: unknown): string[] => (Array.isArray(x) ? x.filter(isId) : []);

/** One stored event, repaired where it can be and dropped where it cannot. */
function clean(x: unknown): SealedEvent | null {
  if (!x || typeof x !== 'object') return null;
  const e = x as Partial<SealedEvent>;
  if (!isId(e.id) || !Array.isArray(e.packs) || !Array.isArray(e.opponents)) return null;
  const packs = e.packs.map(ids).filter((p) => p.length > 0);
  if (packs.length === 0) return null;
  return {
    id: e.id,
    set: isId(e.set) ? e.set : 'OP-18',
    seed: typeof e.seed === 'number' && Number.isFinite(e.seed) ? e.seed : 0,
    createdAt: typeof e.createdAt === 'string' ? e.createdAt : new Date(0).toISOString(),
    tier: TIERS.has(e.tier as string) ? (e.tier as AiTier) : 'pirate',
    packs,
    opened: Math.max(0, Math.min(packs.length, Number(e.opened) || 0)),
    deck: ids(e.deck),
    opponents: e.opponents.flatMap((o) =>
      o && typeof o === 'object'
        ? [
            {
              name: isId((o as SealedOpponent).name) ? (o as SealedOpponent).name : 'Opponent',
              deck: ids((o as SealedOpponent).deck),
            },
          ]
        : [],
    ),
    started: e.started === true,
    ...(e.alternates === true ? { alternates: true } : {}),
    ...(e.hitSlot === true ? { hitSlot: true } : {}),
  };
}

function load(): SealedEvent[] {
  try {
    const raw = window.localStorage.getItem(SEALED_KEY);
    const all: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(all) ? all.flatMap((x) => clean(x) ?? []) : [];
  } catch {
    return cache ?? [];
  }
}

/** Every event, newest first. */
export function sealedEvents(): readonly SealedEvent[] {
  cache ??= typeof window === 'undefined' ? [] : load();
  return cache;
}

export const sealedEvent = (id: string): SealedEvent | undefined =>
  sealedEvents().find((e) => e.id === id);

function write(next: SealedEvent[]) {
  cache = next.slice(0, MAX_EVENTS);
  try {
    window.localStorage.setItem(SEALED_KEY, JSON.stringify(cache));
  } catch {
    // Storage full or blocked: the event lasts for this page only.
  }
  listeners.forEach((l) => l());
}

/** Saves an event: a new one goes first, an existing one keeps its place. */
export function saveSealedEvent(e: SealedEvent) {
  // Read again first, so another tab's event is not overwritten by a stale copy.
  const all = typeof window === 'undefined' ? [] : load();
  const at = all.findIndex((x) => x.id === e.id);
  write(at < 0 ? [e, ...all] : all.map((x, i) => (i === at ? e : x)));
}

export function deleteSealedEvent(id: string) {
  write(load().filter((e) => e.id !== id));
}

export function subscribeSealed(l: () => void): () => void {
  listeners.add(l);
  const onStorage = (ev: StorageEvent) => {
    if (ev.key !== SEALED_KEY) return;
    cache = null;
    l();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener('storage', onStorage);
  };
}
