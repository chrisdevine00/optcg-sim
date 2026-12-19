/**
 * Shared scenery for the EB-01 independent tests, group 1. Public API, the frozen fixtures and
 * ./kit.ts only. Every stat a test relies on is noted next to the constant.
 */
import {
  queries,
  type CardId,
  type InstanceId,
  type PlayerId,
  type PlayerSpec,
} from '@optcg/engine';
import { act, attack, blockers, decision, passBlock, passCounter } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';
import { choices, kind } from './kit.ts';

export * from './kit.ts';
export { act, attack, blockers, decision, passBlock, passCounter };

/** Leaders used as scenery. */
export const LD = {
  /** OP02-001 Edward.Newgate: Red, 6000, 6 Life, {The Four Emperors}/{Whitebeard Pirates}. [End of Your Turn] only. */
  newgate: 'OP02-001',
  /** ST09-001 Yamato: Yellow, 5000, 5 Life, {Land of Wano}. Effect needs 2 or less Life. */
  yamato: 'ST09-001',
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life, {Straw Hat Crew}/{Supernovas}. [Activate: Main] only. */
  luffy: 'ST01-001',
  /** ST02-001 Eustass"Captain"Kid: Green, 5000, 5 Life, {Kid Pirates}/{Supernovas}. [Activate: Main] only. */
  kid: 'ST02-001',
  /** ST04-001 Kaido: Purple, 5000, 5 Life, {Animal Kingdom Pirates}/{The Four Emperors}. [Activate: Main] only. */
  kaido: 'ST04-001',
  /** ST03-001 Crocodile: Blue, 5000, 5 Life, {Baroque Works}/{Seven Warlords}. [Activate: Main] only. */
  croc: 'ST03-001',
  /** OP02-049 Emporio.Ivankov: Blue, 5000, 5 Life, {Revolutionary Army}/{Impel Down}. [End of Your Turn] 0 cards in hand: draw 2. */
  ivankov: 'OP02-049',
  /** OP02-025 Kin'emon: Green, 5000, 5 Life, {Land of Wano}/{The Akazaya Nine}. [Activate: Main] needs 1 or fewer Characters. */
  kinemon: 'OP02-025',
  /** EB01-001 Kouzuki Oden: Green/Red, 5000, 4 Life. */
  oden: 'EB01-001',
  /** EB01-021 Hannyabal: Blue/Purple, 5000, 4 Life, {Impel Down}. */
  hannyabal: 'EB01-021',
} as const;

/** Vanilla (or [On Play]-only) scenery Characters. */
export const C = {
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000, {FILM}/{Straw Hat Crew}. */
  sunny: 'P-015',
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000. */
  mohji: 'OP02-060',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000. */
  gordon: 'ST05-007',
  /** OP07-006 Sterry: Red, cost 1, 1000, Counter +1000, {Goa Kingdom}. [On Play] only. */
  p1000: 'OP07-006',
  /** OP01-077 Perona: Blue, cost 1, 2000, Counter +1000. [On Play] only. */
  p2000: 'OP01-077',
  /** OP01-006 Otama: Red, cost 1, 0 power, Counter +2000, {Land of Wano}. [On Play] only. */
  otama: 'OP01-006',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000, {Former Whitebeard Pirates}. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000, {Whitebeard Pirates}. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000, {Whitebeard Pirates}. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
  /** OP12-005 Shiki: Red, cost 8, 10000, Counter +1000. */
  c8: 'OP12-005',
  /** P-041 Monkey.D.Luffy: Purple, cost 10, 12000, Counter +1000. */
  c10: 'P-041',
  /** OP17-040 Edward.Newgate: Red, cost 6, 8000, NO Counter, {Rocks Pirates}. */
  noCounter6: 'OP17-040',
} as const;

/** Typed vanilla Characters. */
export const T = {
  /** OP01-043 Shinobu: Green, cost 3, 5000, Counter +1000, {Land of Wano}. */
  wano3: 'OP01-043',
  /** ST09-013 Yamato: Yellow, cost 5, 7000, Counter +1000, {Land of Wano}. */
  wano5: 'ST09-013',
  /** OP12-025 Kin'emon: Green, cost 6, 8000, Counter +1000, {Land of Wano}/{The Akazaya Nine}. */
  wano6: 'OP12-025',
  /** OP01-036 Otsuru: Green, cost 1, 3000, Counter +1000, {Land of Wano}. */
  wano1: 'OP01-036',
  /** ST09-007 Shinobu: Yellow, cost 3, 2000, NO printed Counter, {Land of Wano}. [Blocker]. */
  wanoNoCounter3: 'ST09-007',
  /** OP02-084 Blugori: Purple, cost 1, 3000, Counter +1000, {Animal}/{Impel Down}. */
  animal1: 'OP02-084',
  /** ST12-004 Humandrill: Green, cost 3, 5000, Counter +1000, {Animal}/{Muggy Kingdom}. */
  animal3: 'ST12-004',
  /** OP02-088 Sphinx: Purple, cost 4, 6000, Counter +1000, {Animal}/{Impel Down}. */
  animalImpel4: 'OP02-088',
  /** OP02-053 Crocodile: Blue, cost 5, 7000, Counter +1000, {Impel Down}/{Former Baroque Works}. */
  impel5: 'OP02-053',
  /** OP02-080 Dobon: Purple, cost 2, 4000, Counter +1000, {Animal Kingdom Pirates}/{SMILE}. */
  smile2: 'OP02-080',
  /** OP02-077 Solitaire: Purple, cost 3, 5000, Counter +1000, {Animal Kingdom Pirates}/{SMILE}. */
  smile3: 'OP02-077',
  /** OP12-110 Buffalo: Yellow, cost 3, 5000, Counter +1000, {Donquixote Pirates}. */
  donq3: 'OP12-110',
  /** OP05-035 Bellamy: Green, cost 3, 5000, Counter +1000, {Donquixote Pirates}. */
  donq3b: 'OP05-035',
  /** OP10-105 Cavendish: Yellow, cost 6, 8000, Counter +1000, {Beautiful Pirates}/{Supernovas}. Another [Cavendish]. */
  cavendishOther: 'OP10-105',
} as const;

/** Events and Stages used as hand fodder. */
export const X = {
  /** EB04-040 Flame Dragon Torch: purple Event, cost 1. */
  event: 'EB04-040',
  /** OP05-021 Revolutionary Army HQ: Red Stage, cost 1. */
  stage: 'OP05-021',
  /** OP18-040 Diable Jambe Flambé Shot: Green Event, cost 4. [Main] K.O. up to 1 of the opponent's RESTED Characters with cost 7 or less. */
  ko: 'OP18-040',
} as const;

export const times = (n: number, card: string): string[] => Array.from({ length: n }, () => card);

export const inst = (
  g: TestGame,
  p: PlayerId,
  zone: Parameters<TestGame['zone']>[1],
  card: string,
  nth = 0,
) => g.find(p, zone, card, nth);

export const zoneCards = (g: TestGame, p: PlayerId, zone: Parameters<TestGame['zone']>[1]) =>
  g.zone(p, zone).map((c) => c.card);

export const sortedCards = (g: TestGame, p: PlayerId, zone: Parameters<TestGame['zone']>[1]) =>
  [...zoneCards(g, p, zone)].sort();

export const don = (g: TestGame, p: PlayerId) => queries.don(g.state, p);

/** True if the game now waits on a plain Main Phase action of `who`. */
export function atMain(g: TestGame, who: PlayerId = 'p1'): boolean {
  const d = decision(g);
  return d?.kind === 'main' && d.player === who;
}

/** Play `card` from the deciding player's hand, paying its cost with active DON!!. Stops at the next effect decision. */
export function playFromHand(g: TestGame, card: string, nth = 0): InstanceId {
  const who = g.decider;
  const id = g.find(who, 'hand', card, nth);
  act(g, { type: 'playCard', card: id });
  payCost(g, who);
  return id;
}

/** Pay a play/activation cost with active cost-area DON!! while the engine asks for it. */
export function payCost(g: TestGame, who: PlayerId): void {
  for (let i = 0; i < 12; i++) {
    const d = decision(g);
    if (!d || d.kind !== 'choose' || d.player !== who || d.purpose !== 'cost') break;
    const pay = g
      .legal()
      .find(
        (a) =>
          a.type === 'pick' &&
          typeof a.choice === 'object' &&
          'from' in a.choice &&
          a.choice.from === 'costActive',
      );
    if (!pay) break;
    g.act(pay);
  }
}

/** Answer `order` decisions (any order) until something else is pending. */
export function settleOrder(g: TestGame): void {
  for (let i = 0; i < 10 && decision(g)?.kind === 'order'; i++) {
    g.act(g.legal().find((a) => a.type === 'order')!);
  }
}

/** Finish a battle after the attack was declared: no block, no counter, decline Life triggers. */
export function endBattle(g: TestGame): void {
  passBlock(g);
  for (let i = 0; i < 10; i++) {
    const k = kind(g);
    if (k === 'counter') act(g, { type: 'endCounter' });
    else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
    else break;
  }
}

/** The card ids (not instances) offered by the pending choose, sorted. */
export const offeredCards = (g: TestGame): string[] =>
  choices(g)
    .map((i) => queries.card(g.state, i).card as string)
    .sort();

/** Use the Event `card` (in the deciding player's hand) as a [Counter]; pays its cost from active DON!!. */
export function useEventCounter(g: TestGame, card: InstanceId): void {
  const who = g.decider;
  const a = g.legal().find((x) => x.type === 'activate' && x.card === card);
  if (!a) throw new Error('Event cannot be used as a Counter now');
  g.act(a);
  payCost(g, who);
}

/** True if the Event in hand can be used as a Counter right now. */
export function canUseEventCounter(g: TestGame, card: InstanceId): boolean {
  return g.legal().some((x) => (x.type === 'activate' || x.type === 'counter') && x.card === card);
}

/** Like `side`, but the Leader may be a placement (for example with DON!! given). */
export function sideP(
  leader: PlayerSpec['leader'],
  filler: CardId,
  spec: Partial<PlayerSpec> = {},
): PlayerSpec {
  return { leader, life: times(4, filler), deck: times(15, filler), ...spec };
}

/** The deciding player ends their turn. */
export function endTurn(g: TestGame): void {
  act(g, { type: 'endTurn' });
}

/**
 * "Add up to N DON!!" asks a count first (open question E-Q11, most first). Answers that one
 * decision only: a `choose` with purpose `mode` whose options include the count `n`.
 */
export function pickCount(g: TestGame, n: number): void {
  const d = decision(g);
  if (d?.kind !== 'choose' || d.purpose !== 'mode' || !d.options?.some((o) => o.id === String(n))) {
    throw new Error(`Expected a count question offering ${n}, got ${JSON.stringify(d)}`);
  }
  g.act({ type: 'pick', choice: { option: String(n) } });
}
