/**
 * Helpers for the OP-04 independent tests, group 5 (OP04-097 .. OP04-117, the Yellow cards).
 * Public API, frozen fixtures and ./kit.ts only. Every answering helper answers only the decision
 * it names and throws if a different decision is pending.
 */
import type { InstanceId, PlayerId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attack, cardIds, decision, fill, passBlock } from '../helpers.ts';
import { choices, kind, myTurn, payWith, side, theirTurn } from './kit.ts';

export * from './kit.ts';
export { fill };

/** Leaders as scenery (only [Activate: Main] or inert text; no DON!! is ever given to them). */
export const LD = {
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life, {Straw Hat Crew}/{Supernovas}. */
  luffy: 'ST01-001',
  /** ST09-001 Yamato: Yellow, 5000, {Land of Wano}. Its only text needs [DON!! x1] given. */
  wano: 'ST09-001',
} as const;

/** Scenery Characters, none with text or a [Trigger]. Stats noted. */
export const V = {
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000, {Buggy Pirates}. */
  c1: 'OP02-060',
  /** OP01-012 Sai: Red, cost 2, 4000, {Happosui Army}. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, {Former Whitebeard Pirates}. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, {Giant}/{New Giant Pirates}. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, {Whitebeard Pirates}. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000. */
  c7: 'OP02-020',
  /** ST05-007 Gordon: Purple, cost 1, 3000, {FILM}: the filler for decks and Life. */
  gordon: 'ST05-007',
  /** P-015 Sunny-Kun: Red, cost 1, 3000, {FILM}/{Straw Hat Crew}: a second filler. */
  sunny: 'P-015',
  /** ST12-009 Elephant True Bluefin: Blue, cost 1, 3000, {Animal}. */
  animal1: 'ST12-009',
  /** ST12-004 Humandrill: Green, cost 3, 5000, {Animal}/{Muggy Kingdom}. */
  animal3: 'ST12-004',
  /** OP02-088 Sphinx: Purple, cost 4, 6000, {Animal}/{Impel Down}. */
  animal4: 'OP02-088',
  /** ST04-009 Ginrummy: Purple, cost 1, 3000, {Animal Kingdom Pirates}/{SMILE}. */
  smile1: 'ST04-009',
  /** OP02-077 Solitaire: Purple, cost 3, 5000, {Animal Kingdom Pirates}/{SMILE}. */
  smile3: 'OP02-077',
  /** OP01-036 Otsuru: Green, cost 1, 3000, {Land of Wano}. */
  wano1: 'OP01-036',
  /** ST09-006 Kouzuki Momonosuke: Yellow, cost 2, 4000, {Land of Wano}/{Kouzuki Clan}. */
  wano2: 'ST09-006',
  /** ST09-011 Monkey.D.Luffy: Yellow, cost 3, 5000, {Land of Wano}/{Straw Hat Crew}. */
  wano3: 'ST09-011',
  /** OP01-092 Urashima: Purple, cost 7, 9000, {Land of Wano}. */
  wano7: 'OP01-092',
  /** OP04-114 Randolph: Yellow, cost 5, 7000, {Big Mom Pirates}/{Homies}, no text. */
  homies: 'OP04-114',
  /** OP03-114 Charlotte Linlin: Yellow, cost 10, 12000, named [Charlotte Linlin] ([On Play] only). */
  linlin: 'OP03-114',
  /** OP03-103 Bobbin the Disposer: Yellow, cost 2, 4000, {Big Mom Pirates}, no text. */
  bmp2: 'OP03-103',
  /** OP01-104 Speed: Purple, cost 2, 3000, "[Trigger] Play this card.": a hand card with a [Trigger]. */
  speed: 'OP01-104',
} as const;

function givenDon(p: Partial<PlayerSpec>): number {
  const n = (x: unknown) =>
    typeof x === 'object' && x !== null && 'don' in x
      ? Number((x as { don?: number }).don ?? 0)
      : 0;
  return n(p.leader) + (p.characters ?? []).reduce((a, c) => a + n(c), 0) + n(p.stage);
}
const don10 = (p: Partial<PlayerSpec>) => ({ active: 10 - givenDon(p), rested: 0 });

/** p1's Main Phase. 4 Life and a 15-card deck of fillers each; 10 active DON!! unless overridden. */
export function mine(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  l1: string = LD.luffy,
  l2: string = LD.luffy,
): TestGame {
  return myTurn(
    side(l1, V.gordon, { costArea: don10(p1), ...p1 }),
    side(l2, V.sunny, { costArea: don10(p2), ...p2 }),
  );
}

/** p2's Main Phase; p1 defends. */
export function theirs(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  l1: string = LD.luffy,
  l2: string = LD.luffy,
): TestGame {
  return theirTurn(
    side(l1, V.gordon, { costArea: don10(p1), ...p1 }),
    side(l2, V.sunny, { costArea: don10(p2), ...p2 }),
  );
}

/**
 * p1 defends: p2's Leader attacks p1's Leader, no block, no Counter. Stops at p1's [Trigger]
 * decision for the top Life card (taken as damage).
 */
export function triggerHit(
  p1: Partial<PlayerSpec>,
  p2: Partial<PlayerSpec> = {},
  l1: string = LD.luffy,
): TestGame {
  const g = theirs(p1, p2, l1);
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

export const zoneCards = (g: TestGame, p: PlayerId, z: Parameters<TestGame['zone']>[1]) =>
  cardIds(g, p, z);
export const sortedCards = (g: TestGame, p: PlayerId, z: Parameters<TestGame['zone']>[1]) =>
  cardIds(g, p, z).sort();
export const hand = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'hand');
export const trash = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'trash');
export const chars = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'characters');
export const deck = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'deck');
export const lifeCards = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'life');

/** Card ids offered by the pending `choose`, sorted. */
export function offeredCards(g: TestGame): string[] {
  return choices(g)
    .map((i) => g.card(i).card)
    .sort();
}

function need(g: TestGame, k: string): void {
  const d = decision(g);
  if (d?.kind !== k) throw new Error(`Expected a ${k} decision, got ${d?.kind} (${d?.prompt})`);
}

/** Answer yes to the pending `optional` only. */
export function yes(g: TestGame): void {
  need(g, 'optional');
  act(g, { type: 'optional', accept: true });
}
/** Answer no to the pending `optional` only. */
export function no(g: TestGame): void {
  need(g, 'optional');
  act(g, { type: 'optional', accept: false });
}
/** Pick a named option of the pending `choose` only. */
export function pickOpt(g: TestGame, id: string): void {
  need(g, 'choose');
  act(g, { type: 'pick', choice: { option: id } });
}
export function optionIds(g: TestGame): string[] {
  return decision(g)?.options?.map((o) => o.id) ?? [];
}
/** Pick exactly one card instance of the pending `choose`, no `done`. */
export function pick(g: TestGame, i: InstanceId): void {
  need(g, 'choose');
  act(g, { type: 'pick', choice: i });
}
/** Activate the [Trigger] of the top Life card being taken. */
export function fireTrigger(g: TestGame): void {
  need(g, 'trigger');
  act(g, { type: 'trigger', activate: true });
}
export function skipTrigger(g: TestGame): void {
  need(g, 'trigger');
  act(g, { type: 'trigger', activate: false });
}
/** True when `player` owes an `optional` that can be answered yes. */
export function canYes(g: TestGame): boolean {
  return g.legal().some((a) => a.type === 'optional' && a.accept);
}
/** True when `a` can attack something now. */
export function canAttackAny(g: TestGame, a: InstanceId): boolean {
  return g.legal().some((x) => x.type === 'attack' && x.attacker === a);
}
/** End the deciding player's turn from their Main Phase (nothing else is answered). */
export function endTurnFor(g: TestGame): void {
  need(g, 'main');
  act(g, { type: 'endTurn' });
}

/** After activating a [Trigger] with a "you may trash" cost: confirm it if asked, then trash `cards` from hand. */
export function payTriggerCost(g: TestGame, cards: InstanceId[]): void {
  if (decision(g)?.kind === 'optional') yes(g);
  payWith(g, cards);
}
/** True if the deciding player may activate the pending [Trigger]. */
export function triggerOffered(g: TestGame): boolean {
  need(g, 'trigger');
  return g.legal().some((a) => a.type === 'trigger' && a.activate);
}
