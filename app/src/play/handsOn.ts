import { useSyncExternalStore } from 'react';

/**
 * "Hands-on table" (owner, 2026-12-07: "a setting that makes me do everything like trashing
 * cards, setting up my DON, resting cards ... as real as possible"). With it on, the table's
 * bookkeeping that the game does at once is left for the player to do by hand, group by group:
 * the engine still decides everything (`play/game/chores.ts` only replays its moves by hand).
 * Stored in this browser only, like Effects and Card faces.
 */
export type ChoreGroup = 'turnStart' | 'pay' | 'battle' | 'cleanup' | 'effects';

export const CHORE_GROUPS: { v: ChoreGroup; label: string; hint: string }[] = [
  {
    v: 'turnStart',
    label: 'The deal and the start of your turn',
    hint: 'Draw your opening hand and place your Life cards; each turn, bring DON!! back from your cards, stand up your rested cards and DON!!, draw, and place your DON!!.',
  },
  { v: 'pay', label: 'Paying costs', hint: 'Rest the DON!! a card or an ability costs.' },
  { v: 'battle', label: 'Attacking and blocking', hint: 'Turn your attacker or Blocker sideways.' },
  {
    v: 'cleanup',
    label: 'Clean-up',
    hint: "Put your K.O.'d cards and used Events and Counters in the trash, and their DON!! back.",
  },
  {
    v: 'effects',
    label: 'Effects',
    hint: 'Draw, trash or move the cards your effects name, and add or return the DON!! they name.',
  },
];

export interface HandsOn {
  on: boolean;
  groups: Record<ChoreGroup, boolean>;
}

export const HANDS_ON_KEY = 'optcg.handson.v1';
const ALL: Record<ChoreGroup, boolean> = {
  turnStart: true,
  pay: true,
  battle: true,
  cleanup: true,
  effects: true,
};
export const DEFAULT_HANDS_ON: HandsOn = { on: false, groups: { ...ALL } };

/**
 * The three-way choice over the same stored value (D5, 2026-12-10): Done for you is the mode off,
 * By hand every group, Guided a preset of the groups (you pay costs and turn your attackers and
 * Blockers; the game does the rest). Any other mix of the five switches is "custom".
 */
export type TableMode = 'auto' | 'guided' | 'hand';
export const TABLE_MODES: { v: TableMode; label: string; hint: string }[] = [
  { v: 'auto', label: 'Done for you', hint: 'The game does the table’s bookkeeping at once.' },
  {
    v: 'guided',
    label: 'Guided',
    hint: 'You rest the DON!! you pay and turn your attackers and Blockers; the game does the rest.',
  },
  { v: 'hand', label: 'By hand', hint: 'You do all of it yourself, as with real cards.' },
];
const GUIDED: Record<ChoreGroup, boolean> = {
  turnStart: false,
  pay: true,
  battle: true,
  cleanup: false,
  effects: false,
};
const same = (a: Record<ChoreGroup, boolean>, b: Record<ChoreGroup, boolean>) =>
  (Object.keys(ALL) as ChoreGroup[]).every((k) => a[k] === b[k]);

export function tableModeOf(h: HandsOn): TableMode | 'custom' {
  if (!h.on) return 'auto';
  return same(h.groups, ALL) ? 'hand' : same(h.groups, GUIDED) ? 'guided' : 'custom';
}

export function withTableMode(h: HandsOn, m: TableMode): HandsOn {
  if (m === 'auto') return { ...h, on: false };
  return { on: true, groups: { ...(m === 'hand' ? ALL : GUIDED) } };
}

/** Reads a stored value, keeping only what is valid (an unknown or broken value is the default). */
export function parseHandsOn(raw: unknown): HandsOn {
  if (!raw || typeof raw !== 'object') return { on: false, groups: { ...ALL } };
  const r = raw as { on?: unknown; groups?: unknown };
  const g = (r.groups && typeof r.groups === 'object' ? r.groups : {}) as Record<string, unknown>;
  const groups = { ...ALL };
  for (const k of Object.keys(ALL) as ChoreGroup[])
    if (typeof g[k] === 'boolean') groups[k] = g[k] as boolean;
  return { on: r.on === true, groups };
}

function read(): HandsOn {
  try {
    const v = window.localStorage.getItem(HANDS_ON_KEY);
    return parseHandsOn(v ? JSON.parse(v) : null);
  } catch {
    return parseHandsOn(null);
  }
}

let value: HandsOn | null = null;
const listeners = new Set<() => void>();

export function getHandsOn(): HandsOn {
  if (value === null) value = typeof window === 'undefined' ? DEFAULT_HANDS_ON : read();
  return value;
}

export function setHandsOn(next: HandsOn) {
  value = parseHandsOn(next);
  try {
    window.localStorage.setItem(HANDS_ON_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  listeners.forEach((l) => l());
}

export function subscribeHandsOn(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useHandsOn(): HandsOn {
  return useSyncExternalStore(subscribeHandsOn, getHandsOn, () => DEFAULT_HANDS_ON);
}

/** The groups the player does by hand now (none when the switch is off). */
export function activeGroups(h: HandsOn = getHandsOn()): Set<ChoreGroup> {
  if (!h.on) return new Set();
  return new Set((Object.keys(h.groups) as ChoreGroup[]).filter((k) => h.groups[k]));
}
