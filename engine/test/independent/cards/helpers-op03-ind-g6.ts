/**
 * Helpers for the OP-03 independent tests, group 6 (OP03-040, 041, 043, 047, 051, 083, 091).
 * Public API, frozen fixtures and the shared kit only. Scenery stats are noted next to each constant.
 */
import type { CardId, InstanceId, PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision } from '../helpers.ts';
import { choices, kind } from './kit.ts';
import { pos, at, times, type Side } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';
export { pos, at, times, type Side };

/** Scenery. */
export const SCN = {
  /** OP04-113: Yellow, cost 2, 3000, no effect text, "[Trigger] Play this card." (scripted). */
  speed: 'OP04-113',
  /** OP09-072 Franky: Purple, cost 4, 5000, [Blocker]. Its [On Play] only matters when played. */
  blocker: 'OP09-072',
  /** OP03-025 Krieg: Green, cost 6, 7000. "[DON!! x1] This Character gains [Double Attack]." */
  krieg: 'OP03-025',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000. Vanilla. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000. Vanilla. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000. Vanilla. */
  c5: 'OP02-006',
  /** P-015 Sunny-Kun: Red, cost 1, 3000. Vanilla. */
  c1: 'P-015',
  /** OP01-012 Sai: Red, cost 2, 4000. Vanilla. */
  c2: 'OP01-012',
  /** ST03-002 Edward Weevil: Blue, cost 3, 5000. Vanilla (a filler for decks). */
  weevil: 'ST03-002',
} as const;

/** A deck whose cards are all distinct-enough to tell: `n` copies of Weevil. */
export const deckOfN = (n: number): CardId[] => times(n, SCN.weevil);

export const trashIds = (g: TestGame, p: PlayerId = 'p1') =>
  g.zone(p, 'trash').map((c) => c.card as string);
export const deckIds = (g: TestGame, p: PlayerId = 'p1') =>
  g.zone(p, 'deck').map((c) => c.card as string);
export const handIds = (g: TestGame, p: PlayerId = 'p1') =>
  g.zone(p, 'hand').map((c) => c.card as string);
export const charIds = (g: TestGame, p: PlayerId = 'p1') =>
  g.zone(p, 'characters').map((c) => c.card as string);

/** One-line description of the pending decision, for scratch work. */
export function peek(g: TestGame): string {
  const d = decision(g);
  return d ? `${d.kind}/${d.player} ${d.purpose ?? ''} "${d.prompt}"` : 'none';
}

/**
 * Run the defender's side of the battle: no block, no counter. Stops at the first decision that is
 * not a block or counter step (the attacker's `optional`, or the defender's `trigger`).
 */
export function defendNothing(g: TestGame): void {
  for (let i = 0; i < 4; i++) {
    const k = kind(g);
    if (k === 'block') act(g, { type: 'block', blocker: null });
    else if (k === 'counter') act(g, { type: 'endCounter' });
    else break;
  }
}

/** Answer the pending `optional` (yes or no); throws if the pending decision is something else. */
export function answerOptional(g: TestGame, accept: boolean): void {
  if (kind(g) !== 'optional') throw new Error(`Expected optional, got ${peek(g)}`);
  act(g, { type: 'optional', accept });
}

/** Answer the pending Life `trigger` decision of the defender. */
export function answerTrigger(g: TestGame, activate: boolean): void {
  if (kind(g) !== 'trigger') throw new Error(`Expected trigger, got ${peek(g)}`);
  act(g, { type: 'trigger', activate });
}

/** Finish whatever remains of a battle: decline everything. */
export function finish(g: TestGame): void {
  for (let i = 0; i < 12; i++) {
    const k = kind(g);
    if (k === 'block') act(g, { type: 'block', blocker: null });
    else if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else if (k === 'optional') act(g, { type: 'optional', accept: false });
    else break;
  }
}

export type { InstanceId };

export interface HitOpts {
  /** DON!! given to the attacker (default 1). */
  don?: number;
  /** p1's deck, top first (default 12 Weevils). */
  deck?: CardId[];
  /** p2's Life, top first (default 3 Sunny-Kun). */
  life?: CardId[];
  p1chars?: Side['characters'];
  p1hand?: CardId[];
  p2chars?: Side['characters'];
  p2hand?: CardId[];
  p1life?: CardId[];
}

/**
 * p1's Main Phase. The attacker (a Leader if `leader`, else a Character in the Character area, not
 * played this turn) has `don` DON!! given. p2 is a vanilla Leader with `life`.
 */
export function hitGame(attacker: CardId, leader: boolean, o: HitOpts = {}): TestGame {
  const don = o.don ?? 1;
  const placed = { card: attacker, ...(don ? { don } : {}) };
  return pos(
    {
      leader: leader ? placed : 'ST01-001',
      characters: leader ? o.p1chars : [placed, ...(o.p1chars ?? [])],
      deck: o.deck ?? deckOfN(12),
      hand: o.p1hand,
      life: o.p1life,
      costArea: { active: 10 - don, rested: 0 },
    },
    {
      life: o.life ?? times(3, SCN.c1),
      characters: o.p2chars,
      hand: o.p2hand,
      deck: deckOfN(10),
    },
  );
}

/** Instance of the attacker declared in `hitGame`. */
export const attackerOf = (g: TestGame, card: CardId, leader: boolean): InstanceId =>
  leader ? g.leader('p1') : g.find('p1', 'characters', card);

/** Declare the attack on p2's Leader and run no block and no counter; stops at the next decision. */
export function hitLeader(g: TestGame, attacker: InstanceId): void {
  act(g, { type: 'attack', attacker, target: g.leader('p2') });
  defendNothing(g);
}

/** Card ids the pending `choose` offers, sorted (duplicates kept). */
export const offeredCards = (g: TestGame): string[] =>
  choices(g)
    .map((i) => g.card(i).card as string)
    .sort();
