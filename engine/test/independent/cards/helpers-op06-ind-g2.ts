/**
 * Shared scenery for the OP-06 independent tests, group 2 (OP06-031 to OP06-060). Public API only.
 * Stats are repeated where a test relies on them.
 */
import { queries, type InstanceId, type PlayerId, type PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision, passBlock } from '../helpers.ts';
import { choices, kind, LEAD, myTurn, side, theirTurn } from './kit.ts';

export { LEAD, myTurn, side, theirTurn };
export type { PlayerSpec };

/** Scenery that is not part of the group. All vanilla (no text, no [Trigger]) unless said. */
export const SC = {
  /** ST01-001 Luffy: Red Leader, 5000, 5 Life (only [Activate: Main]). */
  luffy: 'ST01-001',
  /** ST03-001 Crocodile: Blue Leader, 5000, 5 Life (only [Activate: Main]). */
  croc: 'ST03-001',
  /** OP03-040 Nami: Blue Leader, 5000, 4 Life, type East Blue. */
  nami: 'OP03-040',
  /** ST05-001 Shanks: Purple Leader, 5000, 5 Life. */
  shanks: 'ST05-001',
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000, type Buggy Pirates. */
  c1: 'OP02-060',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000, Former Whitebeard Pirates. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000 (filler). */
  sunny: 'P-015',
  /** ST03-006 Fish-Man: Blue, cost 2, 4000, Counter +1000, types Fish-Man / Seven Warlords / Sun Pirates. */
  fish2: 'ST03-006',
  /** OP03-007 Fish-Man: Red, cost 3, 5000, Counter +1000, types Fish-Man / Whitebeard Pirates. */
  fish3: 'OP03-007',
  /** OP02-033 Fish-Man: Green, cost 2, 4000, Counter +1000, types FILM / Fish-Man / Straw Hat Crew. */
  fish2b: 'OP02-033',
  /** OP03-101 Merfolk: Yellow, cost 1, 3000, Counter +1000, type Merfolk. */
  merfolk1: 'OP03-101',
  /** OP03-111 Merfolk: Yellow, cost 3, 5000, Counter +1000, types The Sun Pirates / Merfolk. */
  merfolk3: 'OP03-111',
  /** ST06-003 Navy: Black, cost 1, 3000, Counter +1000, type Navy. */
  navy1: 'ST06-003',
  /** ST06-009 Navy: Black, cost 2, 4000, Counter +1000, type Navy. */
  navy2: 'ST06-009',
  /** ST06-013 Navy: Black, cost 3, 5000, Counter +1000, type Navy. */
  navy3: 'ST06-013',
  /** OP01-039 Killer: Green, cost 2, 2000, Counter +1000, [Blocker] only. */
  killer: 'OP01-039',
  /** ST01-014 Guard Point: Red Event, cost 1, [Counter] +3000; [Trigger] +1000 this turn. */
  guard: 'ST01-014',
  /** OP02-090 Hydra: Purple Event, cost 1, [Main] DON!! -1: -3000 power; [Trigger] opp returns a DON!! if they have 6+. */
  hydra: 'OP02-090',
  /** ST04-016 Blast Breath: Purple Event, cost 1, [Counter] DON!! -1: +4000 battle. */
  blast: 'ST04-016',
} as const;

export const BLUE = SC.c1;

export const handOf = (g: TestGame, p: PlayerId = 'p1') =>
  g
    .zone(p, 'hand')
    .map((c) => c.card)
    .sort();
export const trashOf = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'trash').map((c) => c.card);
export const charsOf = (g: TestGame, p: PlayerId = 'p1') =>
  g
    .zone(p, 'characters')
    .map((c) => c.card)
    .sort();
export const deckOf = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'deck').map((c) => c.card);
export const lifeOf = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'life').map((c) => c.card);
export const restedOf = (g: TestGame, p: PlayerId, card: string, nth = 0) =>
  g.card(g.find(p, 'characters', card, nth)).rested;

/** Pick a named option (`top`, `bottom`, a mode id) in the pending choose decision. */
export function pickOpt(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}

/** The option ids and texts the pending choose decision offers. */
export function optionList(g: TestGame): { id: string; text: string }[] {
  return (decision(g)?.options ?? []).map((o) => ({ id: o.id, text: o.label }));
}

/** Pick the option whose text matches `re`. */
export function pickOptText(g: TestGame, re: RegExp): void {
  const o = optionList(g).find((x) => re.test(x.text));
  if (!o) throw new Error(`No option matches ${re}: ${JSON.stringify(optionList(g))}`);
  pickOpt(g, o.id);
}

/** Pick one card instance in the pending choose decision (no `done`). */
export function pickCard(g: TestGame, inst: InstanceId): void {
  act(g, { type: 'pick', choice: inst });
}

/**
 * Answer a run of `order` decisions so the cards end up in `wanted` order (card ids, first = the
 * first placed). Stops when the decision is no longer an `order`.
 */
export function orderCards(g: TestGame, wanted: string[]): void {
  const left = [...wanted];
  while (decision(g)?.kind === 'order') {
    const options = g.legal().filter((a) => a.type === 'order');
    const idx = left.length
      ? options.findIndex(
          (a) => a.type === 'order' && queries.card(g.state, a.first).card === left[0],
        )
      : 0;
    const pick = options[Math.max(idx, 0)]!;
    if (idx >= 0 && left.length) left.shift();
    g.act(pick);
  }
}

/** p2 attacks p1's Leader with `attacker`; p1 does not block. Stops at p1's Counter Step. */
export function attackLeader(g: TestGame, attacker: InstanceId, target?: InstanceId): void {
  act(g, { type: 'attack', attacker, target: target ?? g.leader('p1') });
  passBlock(g);
}

/** Finish the Counter Step and answer damage with no [Trigger]. Stops at a trigger choice. */
export function endCounter(g: TestGame): void {
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
}

export { choices };
