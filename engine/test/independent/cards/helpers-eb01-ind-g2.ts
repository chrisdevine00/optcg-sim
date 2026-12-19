/**
 * Shared scenery and small helpers for the EB-01 group 2 independent tests. Public API, frozen
 * fixtures and ./kit.ts only. Stats are noted where a test depends on them.
 *
 * Decision helpers answer one decision each: `accept` says yes to the "you may" cost, `payDon`
 * pays a DON!! −N cost, `choose` answers a target pick. None of them answers two kinds at once.
 */
import type { CardId, InstanceId, PlayerId, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attack, blockers, decision, fill, passBlock, play, takeMost } from '../helpers.ts';
import {
  accept,
  choices,
  decline,
  donOf,
  donOnField,
  kind,
  myTurn,
  offered,
  PURPLE,
  RED,
  side,
  sortedIds,
  theirTurn,
} from './kit.ts';

export * from './kit.ts';
export { act, attack, blockers, decision, fill, passBlock, play, takeMost };

/** Leaders (all 5000 power, 5 Life unless noted; none has an automatic effect). */
export const LD = {
  /** OP03-058 Iceburg: Purple, {Galley-La Company}/{Water Seven}. Cannot attack; has an [Activate: Main]. */
  waterSeven: 'OP03-058',
  /** ST03-001 Crocodile: Blue, {Baroque Works}/{Seven Warlords}. Only an [Activate: Main]. */
  baroque: 'ST03-001',
  /** OP02-049 Emporio.Ivankov: Blue, {Revolutionary Army}/{Impel Down}. [End of Your Turn] only. */
  impelDown: 'OP02-049',
  /** ST01-001 Monkey.D.Luffy: Red, {Straw Hat Crew}/{Supernovas}. Neutral: matches no type used here. */
  luffy: 'ST01-001',
  /** ST05-001 Shanks: Purple, {FILM}/{The Four Emperors}/{Red-Haired Pirates}. Neutral Purple Leader. */
  shanks: 'ST05-001',
  /** OP18-079 Spandam: Black/Yellow, 4 Life, {CP9}. [Activate: Main] only. */
  cp9: 'OP18-079',
  /** EB01-040 Kyros under test is not used as scenery. ST09-001 Yamato: Yellow, {Land of Wano}. */
  yamato: 'ST09-001',
} as const;

/** Vanilla Characters, one per cost. */
export const VN = {
  /** P-015 Sunny-Kun: cost 1, 3000, Counter +1000, {FILM}/{Straw Hat Crew}. */
  c1: 'P-015',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
  /** OP12-005 Shiki: Red, cost 8, 10000, Counter +1000. */
  c8: 'OP12-005',
  /** OP18-062 Oimo & Kashii: Purple, cost 8, 10000, {Giant}/{World Government}. */
  c8b: 'OP18-062',
  /** ST06-008 Hina: Black, cost 3, 5000. [On Play] gives an opponent Character -4 cost this turn. Used to make a cost 0 Character. */
  hina: 'ST06-008',
  /** OP03-061 Kiwi & Mozu: Purple, cost 2, 4000, Counter +1000, {Water Seven}/{The Franky Family}. Vanilla. */
  ws2: 'OP03-061',
  /** OP18-073 T-Bone: Purple, cost 5, 7000, Counter +1000, {Water Seven}/{Navy}. Vanilla (not EB01-049). */
  ws5: 'OP18-073',
  /** OP03-087 Nero: Black, cost 3, 5000, Counter +1000, {CP9}. Vanilla. */
  cp3: 'OP03-087',
  /** OP03-082 Kumadori: Black, cost 4, 6000, Counter +1000, {CP9}. Vanilla. */
  cp4: 'OP03-082',
  /** OP03-085 Jabra: Black, cost 5, 7000, Counter +1000, {CP9}. Vanilla. */
  cp5: 'OP03-085',
  /** OP03-084 Jerry: Black, cost 2, 4000, Counter +1000, {CP6}. Vanilla. */
  cp6: 'OP03-084',
  /** OP10-054 Blue Gilly: Blue, cost 3, 5000, Counter +1000, {Dressrosa}. Vanilla. */
  dr3: 'OP10-054',
  /** OP01-076 Bellamy: Blue, cost 2, 4000, Counter +1000, {Dressrosa}. Vanilla. */
  dr2: 'OP01-076',
  /** OP15-049 Hajrudin: Blue, cost 5, 6000, Counter +2000, {Giant}/{Dressrosa}. Vanilla. */
  dr5: 'OP15-049',
  /** OP02-088 Sphinx: Purple, cost 4, 6000, Counter +1000, {Animal}/{Impel Down}. Vanilla. */
  id4: 'OP02-088',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000. */
  gordon: 'ST05-007',
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000. */
  mohji: 'OP02-060',
  /** OP05-110 Holly: Yellow, cost 3, 5000, Counter +1000, {Animal}/{Sky Island}. Vanilla. */
  sky3: 'OP05-110',
  /** OP03-086 Spandam: Black, cost 1, 2000, Counter +1000, {CP9}. [On Play] only (inert once on the field). */
  spandam: 'OP03-086',
} as const;

/** An Event, only ever sitting in a trash or hand: ST01-015 Gum-Gum Jet Pistol (Red, cost 4). */
export const EVENT_SCENERY = 'ST01-015';
/** OP01-104 Speed: Purple Character, cost 2, 3000, no effect, [Trigger] play this card. */
export const SPEED = 'OP01-104';

export const D = (g: TestGame, p: PlayerId) => donOf(g, p);
export const hand = (g: TestGame, p: PlayerId = 'p1') => sortedIds(g, p, 'hand');
export const trash = (g: TestGame, p: PlayerId = 'p1') => sortedIds(g, p, 'trash');
export const chars = (g: TestGame, p: PlayerId = 'p1') => sortedIds(g, p, 'characters');
export const life = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'life').map((c) => c.card);
export const deckTop = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'deck')[0]?.card;
export const deckCount = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'deck').length;

const TEN = { active: 10, rested: 0 };

/** p1's Main Phase. `p1` merges over a default Purple filler side; the opponent is a neutral Red Leader. */
export function game(
  p1Leader: string,
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  p2Leader: string = LD.luffy,
): TestGame {
  return myTurn(
    side(p1Leader, PURPLE, { costArea: TEN, ...p1 }),
    side(p2Leader, RED, { costArea: TEN, ...p2 }),
  );
}

/** p2's Main Phase (p1 defends). */
export function gameTheirs(
  p1Leader: string,
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  p2Leader: string = LD.luffy,
): TestGame {
  return theirTurn(
    side(p1Leader, PURPLE, { costArea: TEN, ...p1 }),
    side(p2Leader, RED, { costArea: TEN, ...p2 }),
  );
}

/** Say yes to the "you may" DON!! −N cost, if the engine asks. Returns whether it asked. */
export function yesIfAsked(g: TestGame): boolean {
  const player = g.decider;
  if (decision(g)?.kind === 'optional' && offered(g, player)) {
    accept(g);
    return true;
  }
  return false;
}

/** Decline the "you may" cost. */
export function no(g: TestGame): void {
  decline(g);
}

/** Pick the DON!! class `from` for the next `n` DON!! picks, if the engine asks (it may pay on its own). */
export { donChoices, payDon } from './kit.ts';

/** True if the game waits on p's Main Phase action. */
export function atMain(g: TestGame, p: PlayerId = 'p1'): boolean {
  const d = decision(g);
  return d?.kind === 'main' && d.player === p;
}

/** Offered card ids of the pending `choose`, sorted. */
export function offeredCards(g: TestGame): string[] {
  return choices(g)
    .map((i) => g.card(i).card as string)
    .sort();
}

/** `up to` max of the pending decision. */
export const maxOf = (g: TestGame) => decision(g)?.max;

/** Id of the first card with this card id in a zone. */
export const id = (
  g: TestGame,
  p: PlayerId,
  zone: Parameters<TestGame['zone']>[1],
  card: CardId,
  nth = 0,
): InstanceId => g.find(p, zone, card, nth);

/** The rest of a battle after the attack is declared: no block, no counter, decline Life triggers. */
export function finishBattle(g: TestGame): void {
  passBlock(g);
  for (let i = 0; i < 10; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}

/**
 * p1 (hand: Hina) plays Hina and gives p2's Character `target` -4 cost for the turn, so p2 has a
 * cost 0 Character. Needs p1 active DON!! >= 3 (Hina's cost) plus whatever the test spends later.
 */
export function makeCostZero(g: TestGame, target: InstanceId): void {
  play(g, g.find('p1', 'hand', VN.hina));
  const d = decision(g);
  if (d?.kind === 'optional') accept(g);
  if (kind(g) === 'choose') {
    act(g, { type: 'pick', choice: target });
    if (kind(g) === 'choose') act(g, { type: 'done' });
  }
}

export {
  donOnField,
  kind,
  offered,
  accept,
  decline,
  sortedIds,
  PURPLE,
  RED,
  side,
  myTurn,
  theirTurn,
};

/** p2's removal Event OP09-077 (in LIGHTNING of op18/kit-c): p2 needs a Purple Leader and 10 DON!!. K.O.s a Character of 6000 power or less. */
export { lightning as koByEffect } from './op18/kit-c.ts';
export const P2_REMOVER = { leader: 'ST04-001', hand: ['OP09-077'] } as const;

/** Answer a run of `order` decisions (any order is fine for the test), stopping at the first other decision. */
export function anyOrder(g: TestGame): void {
  for (let i = 0; i < 10 && decision(g)?.kind === 'order'; i++) {
    g.act(g.legal().find((a) => a.type === 'order')!);
  }
}
