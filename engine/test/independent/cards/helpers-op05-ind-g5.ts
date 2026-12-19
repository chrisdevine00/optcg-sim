/**
 * Shared scenery for the OP-05 independent tests, group 5 (OP05-001, 040, 053, 080, 100, 107, 111,
 * 119). Public API only. Every helper answers only the decision it names.
 */
import { queries, type CardId, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision, noDefence } from '../helpers.ts';
import { choices, kind, cardOf } from './kit.ts';

export * from './kit.ts';

export const C = {
  /** OP01-010 Komachiyo: cost 1, 3000. */
  c1: 'OP01-010',
  /** OP01-012 Sai: cost 2, 4000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: cost 3, 5000. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: cost 4, 6000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: cost 5, 7000. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: cost 6, 8000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: cost 7, 9000. */
  c7: 'OP02-020',
  /** OP17-118 Rocks.D.Xebec: cost 10, 12000 (an [On Play] only). */
  c10: 'OP17-118',
  /** P-015 Sunny-Kun: Red cost 1, 3000: the filler. */
  red: 'P-015',
  /** OP02-060 Mohji: Blue cost 1, 3000. */
  blue: 'OP02-060',
  /** ST01-001 Luffy: Red Leader, 5 Life (neutral). */
  luffyLeader: 'ST01-001',
  /** OP17-058 Kaido: Purple Leader, 5 Life, Animal Kingdom Pirates. */
  kaidoLeader: 'OP17-058',
  /** OP01-060 Donquixote Doflamingo: Blue Leader (only a [DON!! x2][When Attacking]). */
  doffy: 'OP01-060',
  /** OP05-001 Sabo: Red/Black Leader, 4 Life. */
  sabo: 'OP05-001',
  /** ST08-011 Monkey.D.Luffy: Black cost 3, 5000, vanilla. */
  luffyChar: 'ST08-011',
  /** OP01-094 Kaido: cost 10, DON!! -6: K.O. all other Characters (AKP Leader). */
  kaido10: 'OP01-094',
  /** OP17-042 Kaido: cost 4, 6000, [Blocker] (its [On Play] needs a reveal). */
  blocker: 'OP17-042',
} as const;

export const rested = (card: CardId) => ({ card, rested: true }) as const;
export const withDon = (card: CardId, don: number) => ({ card, don }) as const;
export const many = (card: CardId, n: number): CardId[] => Array.from({ length: n }, () => card);

export const cardsIn = (g: TestGame, p: PlayerId, z: Parameters<TestGame['zone']>[1]): CardId[] =>
  g.zone(p, z).map((c) => c.card);
export const sortedIn = (g: TestGame, p: PlayerId, z: Parameters<TestGame['zone']>[1]): CardId[] =>
  cardsIn(g, p, z).sort();
export const donOf = (g: TestGame, p: PlayerId) => queries.don(g.state, p);
export const turnOf = (g: TestGame) => queries.turn(g.state);
export const resultOf = (g: TestGame) => queries.result(g.state);

/** Pick a named option ("top", "bottom", ...) of the pending `choose`. */
export function pickOpt(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}
export function optionIds(g: TestGame): string[] {
  return decision(g)?.options?.map((o) => o.id) ?? [];
}

/** Answer "use it?" for an optional owed by `player` (only while one is pending). */
export function yes(g: TestGame): void {
  act(g, { type: 'optional', accept: true });
}
export function no(g: TestGame): void {
  act(g, { type: 'optional', accept: false });
}
export function owesOptional(g: TestGame, p: PlayerId): boolean {
  const d = decision(g);
  return d?.kind === 'optional' && d.player === p;
}

/** The deciding player passes Block and Counter, and takes damage with no [Trigger] used. */
export function pass(g: TestGame): void {
  noDefence(g);
}

/** Pick the one card instance in a pending `choose`. */
export function pickInst(g: TestGame, i: InstanceId): void {
  act(g, { type: 'pick', choice: i });
}
export function offeredCards(g: TestGame): string[] {
  return choices(g)
    .map((i) => cardOf(g, i) ?? '?')
    .sort();
}
export const kindOf = kind;

/** Answer pending `order` decisions with the first listed order. */
export function orderFirst(g: TestGame): void {
  for (let i = 0; i < 12; i++) {
    if (kind(g) !== 'order') return;
    g.act(g.legal().find((a) => a.type === 'order')!);
  }
}
