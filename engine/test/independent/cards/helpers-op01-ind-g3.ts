/**
 * Helpers for the independent tests of OP-01 group 3 (OP01-046 to OP01-073) and the three
 * engine-wave cards OP01-063, OP01-098 and OP01-105. Public API, frozen fixtures and the shared
 * helpers only. Scenery stats are noted next to each constant.
 */
import { project, projectEvents, queries, type GameEvent, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { decision } from '../helpers.ts';
import { choices, kind } from './kit.ts';
import { act, at, pos as basePos, type Side } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';

/** DON!! given to a placed card, for the 10 DON!! total of a scenario. */
const givenIn = (s: Side): number =>
  [s.leader, ...(s.characters ?? [])].reduce<number>(
    (n, c) => n + (c && typeof c === 'object' ? (c.don ?? 0) : 0),
    0,
  );

/**
 * `pos` of helpers-st37-38, except that when a side gives DON!! to its cards and sets no `costArea`
 * the cost area holds the remaining DON!! (10 in all, as a real game never has more).
 */
export function pos(p1: Side = {}, p2: Side = {}, who: PlayerId = 'p1'): TestGame {
  const fix = (s: Side): Side =>
    s.costArea || !givenIn(s) ? s : { ...s, costArea: { active: 10 - givenIn(s), rested: 0 } };
  return basePos(fix(p1), fix(p2), who);
}

/** Leaders used as scenery for OP-01 group 3. */
export const L3 = {
  /** OP01-031 Kouzuki Oden: Green Leader, 5000, 5 Life, {Land of Wano}/{Kouzuki Clan}. */
  oden: 'OP01-031',
} as const;

/** Scenery Characters whose printed cost, type or name a test depends on. */
export const S3 = {
  /** OP01-044 Shachi: Green, cost 3, 4000, Counter +1000, {Heart Pirates}. [Blocker]; its [On Play] asks an empty pick when there is no [Penguin] to play. */
  shachi: 'OP01-044',
  /** OP09-003 Shachi & Penguin: Red, cost 4, 5000, {Heart Pirates}. [When Attacking] only. */
  shachiPenguin: 'OP09-003',
  /** OP01-047 Trafalgar Law: Green, cost 5, 6000, {Heart Pirates}/{Supernovas}. */
  law: 'OP01-047',
  /** OP01-049 Bepo: Green, cost 4, 4000, Counter +2000, {Heart Pirates}/{Minks}. */
  bepo: 'OP01-049',
  /** OP01-006 Otama: Red, cost 1, 0 power, Counter +2000, {Land of Wano}. [On Play] only. */
  otama: 'OP01-006',
  /** OP14-026 Kouzuki Oden: Green, cost 4, 5000, Counter +2000, {Land of Wano}. [Opponent's Turn] only. */
  oden4: 'OP14-026',
  /** OP01-059 BE-BENG!!: Green Event, cost 3, {Land of Wano}. */
  bebeng: 'OP01-059',
  /** OP01-072 Smiley: Blue, cost 3, 1000, Counter +1000, {Biological Weapon}/{Punk Hazard}. */
  smiley: 'OP01-072',
  /** OP01-116 Artificial Devil Fruit SMILE: Purple Event, cost 2, {Animal Kingdom Pirates}/{SMILE}. */
  smileEvent: 'OP01-116',
} as const;

/** All cards of `p`'s zone as the other player (or `p` itself) sees them: card id or null. */
export function seenBy(
  g: TestGame,
  viewer: PlayerId,
  owner: PlayerId,
  zone: 'hand' | 'deck' | 'life',
) {
  return project(g.state, viewer).zones[owner][zone].map((c) => c.card);
}

/** Card ids that the events so far show to `viewer` as revealed (a `CardRevealed` event). */
export function revealedTo(g: TestGame, viewer: PlayerId): (string | null)[] {
  return projectEvents(g.events as GameEvent[], viewer)
    .filter((e) => e.type === 'CardRevealed')
    .map((e) => (e.card as string | null) ?? null);
}

/** Pending decision summary for debugging. */
export function peek(g: TestGame): string {
  const d = decision(g);
  return JSON.stringify({
    kind: kind(g),
    prompt: d?.prompt,
    player: d?.player,
    max: d?.max,
    min: d?.min,
    purpose: d?.purpose,
    n: choices(g).length,
  });
}

export { at, queries };

/** The attacker of the active player declares an attack on `target` (the other side's Leader by default). */
export function swingAt(g: TestGame, attackerCard: string, target?: string, nth = 0): void {
  const who = g.decider;
  const other: PlayerId = who === 'p1' ? 'p2' : 'p1';
  const a = at(g, who, 'characters', attackerCard, nth);
  act(g, { type: 'attack', attacker: a, target: target ?? g.leader(other) });
}

/**
 * An effect whose candidates sit in a hidden zone may still ask its "up to" pick, with nothing to
 * choose (docs/DECISIONS.md "Empty picks"). If that prompt is pending, check it offers nothing and
 * finish it; if no prompt is pending, do nothing.
 */
export function settleEmptyPick(g: TestGame): void {
  if (kind(g) !== 'choose') return;
  if (choices(g).length > 0) throw new Error(`Expected an empty pick, offered ${peek(g)}`);
  act(g, { type: 'done' });
}

/** p2 (active) attacks with its Character `attackerCard` at `target` (p1's Leader by default), then p1 passes the Block Step: the Counter Step of p1 is pending. */
export function toCounterStep(g: TestGame, attackerCard: string, target?: string): void {
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', attackerCard),
    target: target ?? g.leader('p1'),
  });
  act(g, { type: 'block', blocker: null });
}

/** p2 attacks p1's Leader and nobody blocks or counters: p1 takes the hit and is asked about a revealed [Trigger]. */
export function hitRevealsTrigger(g: TestGame, attackerCard: string): void {
  toCounterStep(g, attackerCard);
  act(g, { type: 'endCounter' });
}

/** End the Counter Step of the defender and, if a Life card is revealed, decline its [Trigger] (or the plain take). */
export function takeHit(g: TestGame): void {
  act(g, { type: 'endCounter' });
  for (let i = 0; i < 4; i++) {
    if (kind(g) !== 'trigger') break;
    act(g, { type: 'trigger', activate: false });
  }
}
