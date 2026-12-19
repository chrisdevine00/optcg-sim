/** Scenery for the OP-02 independent tests, group 3. Public API only. Stats noted where relied on. */
import { act, decision, passBlock } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';
import type { InstanceId } from '@optcg/engine';

export const SC = {
  /** OP02-049 Emporio.Ivankov Leader: Blue, 5000, types Revolutionary Army / Impel Down. [End of Your Turn] If you have 0 cards in hand, draw 2. */
  ivankovLeader: 'OP02-049',
  /** ST03-001 Crocodile Leader: Blue, 5000, Baroque Works / Seven Warlords. [Activate: Main] only. */
  crocLeader: 'ST03-001',
  /** ST01-001 Monkey.D.Luffy Leader: Red, 5000, no Impel Down type. [Activate: Main] only. */
  luffy: 'ST01-001',
  /** OP02-053 Crocodile: Blue, cost 5, 7000, Impel Down / Former Baroque Works, vanilla. */
  crocodile5: 'OP02-053',
  /** OP02-064 Mr.2: Blue, cost 5, 5000, Impel Down; only a [DON!! x1] [When Attacking]. */
  bentham5: 'OP02-064',
  /** OP02-063 Mr.1: Blue, cost 1, 1000, Impel Down; [On Play] adds a blue cost-1 Event from trash. */
  mr1: 'OP02-063',
  /** OP02-058 Buggy: Blue, cost 1, 2000, Buggy Pirates / Impel Down. */
  buggy: 'OP02-058',
  /** OP02-051 Emporio.Ivankov: Blue, cost 7, 7000, Impel Down. */
  ivankov7: 'OP02-051',
  /** OP02-060 Mohji: Blue, cost 1, 3000, Buggy Pirates, vanilla. */
  mohji: 'OP02-060',
  /** OP02-084 Blugori: Purple, cost 1, 3000, Animal / Impel Down, vanilla. */
  blugori: 'OP02-084',
  /** OP02-086 Minokoala: Purple, cost 4, 5000, Impel Down / Jailer Beast, [Blocker]. */
  minokoala: 'OP02-086',
  /** OP02-087 Minotaur: Purple, cost 4, 5000, Impel Down / Jailer Beast, [Double Attack] and an [On K.O.]. */
  minotaur: 'OP02-087',
  /** ST03-002 Edward Weevil: Blue, cost 3, 5000, Seven Warlords, vanilla. */
  weevil: 'ST03-002',
  /** OP02-054 Gecko Moria: Blue, cost 4, 6000, Seven Warlords / Thriller Bark Pirates, vanilla. */
  moria: 'OP02-054',
  /** OP02-055 Dracule Mihawk: Blue, cost 6, 8000, Seven Warlords, vanilla. */
  mihawk: 'OP02-055',
  /** OP02-066 Impel Down All Stars: Blue Event, cost 1. */
  allStars: 'OP02-066',
  /** OP02-067 Arabesque Brick Fist: Blue Event, cost 2, Impel Down. */
  brickFist: 'OP02-067',
  /** OP02-068 Gum-Gum Rain: Blue Event, cost 0 (Counter). */
  gumGumRain: 'OP02-068',
  /** OP01-088 Desert Spada: Blue Event, cost 1 (Counter). */
  desertSpada: 'OP01-088',
  /** OP02-021 Seaquake: Red Event, cost 1. */
  seaquake: 'OP02-021',
  /** OP12-050 Jaguar.D.Saul: Blue, cost 6, 7000, [Blocker] only. */
  blocker6: 'OP12-050',
  /** OP05-066 Jinbe: Purple, cost 5, 6000, [Blocker] and an [Opponent's Turn] DON!! condition. */
  blocker5: 'OP05-066',
  /** OP02-050 Inazuma: Blue, cost 4, 5000, [Blocker]; +2000 with 1 or less cards in hand. */
  blocker4: 'OP02-050',
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Animal / Land of Wano, vanilla. */
  wanoVanilla: 'OP01-010',
  /** OP01-036 Otsuru: Green, cost 1, 3000, Land of Wano, vanilla. */
  wanoVanilla2: 'OP01-036',
  /** OP02-047 Paradise Totsuka: Green Event, cost 1, types Land of Wano / Kouzuki Clan. */
  totsuka: 'OP02-047',
} as const;

/** The deciding player declines the [Trigger] (or takes it) at the current decision. */
export function triggerChoice(g: TestGame, activate: boolean): void {
  act(g, { type: 'trigger', activate });
}

/** The defender takes the attack: no block, no Counter, and the [Trigger] is answered by `activate`. */
export function takeHit(g: TestGame, activate: boolean): void {
  passBlock(g);
  if (decision(g)?.kind === 'counter') act(g, { type: 'endCounter' });
  if (decision(g)?.kind === 'trigger') triggerChoice(g, activate);
}

export function instanceOf(
  g: TestGame,
  p: 'p1' | 'p2',
  zone: Parameters<TestGame['zone']>[1],
  card: string,
  nth = 0,
): InstanceId {
  return g.find(p, zone, card, nth);
}

/** Answer the top-or-bottom question of a "place at the top or bottom" effect. */
export function placeAt(g: TestGame, where: 'top' | 'bottom'): void {
  act(g, { type: 'pick', choice: { option: where } });
}

/** Answer every pending `order` decision with the first card offered (the order is not under test). */
export function orderAny(g: TestGame): void {
  for (let i = 0; i < 10 && decision(g)?.kind === 'order'; i++) {
    g.act(g.legal().find((a) => a.type === 'order')!);
  }
}

/** Instance ids of the cards of a zone, in zone order. */
export function zoneIds(
  g: TestGame,
  p: 'p1' | 'p2',
  zone: Parameters<TestGame['zone']>[1],
): string[] {
  return g.zone(p, zone).map((c) => c.card);
}

/** Answer a "choose a number 0 to N" mode pick (an `{ option: '<n>' }` pick). */
export function pickNumber(g: TestGame, n: number): void {
  act(g, { type: 'pick', choice: { option: String(n) } });
}
