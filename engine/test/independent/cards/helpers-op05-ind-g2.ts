/**
 * Helpers for the OP-05 group-2 independent tests (OP05-028 .. OP05-057). Public API, frozen
 * fixtures and the shared kits only. Each helper answers only the decision it names.
 */
import type { CardId, InstanceId, PlayerId } from '@optcg/engine';
import { queries } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, attack, cardIds, decision } from '../helpers.ts';
import {
  accept,
  choose,
  choices,
  donChoices,
  kind,
  offered,
  payDon,
  cardOf,
  canFinish,
} from './kit.ts';

export {
  chars,
  chooseCards,
  deck,
  hand,
  mine,
  playCard,
  tail,
  theirs,
  trash,
  minus,
  pickCard,
} from './m4b/kit-a.ts';
export {
  F,
  drive,
  finishEmpty,
  counterEvent,
  canCounter,
  hitAndTrigger,
  mainEvent,
  settleOrder,
  throughOpponentTurn,
} from './m4b/kit-b.ts';
export * from './kit.ts';
export {
  act,
  attack,
  blockers,
  canAttack,
  decision,
  endTurn,
  noDefence,
  passBlock,
  passCounter,
  play,
  takeDamage,
} from '../helpers.ts';

/** Leaders. */
export const LD = {
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life. Vanilla Leader (only an [Activate: Main]). */
  luffy: 'ST01-001',
  /** ST02-001 Eustass"Captain"Kid: Green, 5000, 5 Life. */
  kid: 'ST02-001',
  /** EB04-001 Jewelry Bonney: Red/Yellow (multicoloured), 4 Life. */
  multi: 'EB04-001',
  /** OP17-058 Kaido: Purple, 5000, 5 Life, Animal Kingdom Pirates. */
  kaido: 'OP17-058',
} as const;

/** Vanilla scenery. Cost / power noted; every one has Counter +1000. */
export const V = {
  c1: 'OP01-010', // Komachiyo cost 1, 3000
  c2: 'OP01-012', // Sai cost 2, 4000
  c3: 'OP01-023', // Marco cost 3, 5000
  c4: 'OP01-018', // Hajrudin cost 4, 6000
  c5: 'OP02-006', // Kingdew cost 5, 7000
  c6: 'OP02-007', // Thatch cost 6, 8000
  c7: 'OP02-020', // LittleOars Jr. cost 7, 9000
  c8: 'EB02-004', // Don Accino cost 8, 10000
  filler: 'OP02-060', // Mohji, Blue cost 1, 3000
  red: 'P-015',
} as const;

export const rested = (card: CardId) => ({ card, rested: true }) as const;

export const handOf = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'hand').sort();
export const deckOf = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'deck');
export const trashOf = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'trash').sort();
export const charsOf = (g: TestGame, p: PlayerId = 'p1') => cardIds(g, p, 'characters').sort();

export function inst(
  g: TestGame,
  p: PlayerId,
  zone: Parameters<TestGame['zone']>[1],
  card: CardId,
  nth = 0,
) {
  return g.find(p, zone, card, nth);
}
export const isRested = (g: TestGame, p: PlayerId, card: CardId, nth = 0) =>
  g.card(g.find(p, 'characters', card, nth)).rested;
export const onField = (g: TestGame, p: PlayerId, card: CardId) =>
  g.zone(p, 'characters').some((c) => c.card === card);

/** Cost of an instance now. */
export const costOf = (g: TestGame, i: InstanceId) => queries.card(g.state, i).cost;

/** Pick a named option ("top", "bottom", ...) of the pending `choose`. */
export function pickOpt(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}

/** The attacker (any player's) attacks `target`; stops at the first decision. */
export function strike(g: TestGame, attacker: InstanceId, target: InstanceId): void {
  attack(g, attacker, target);
}

/** Pass a pending Block Step and Counter Step without defending; take Life as damage. */
export function resolveBattle(g: TestGame): void {
  if (decision(g)?.kind === 'block') act(g, { type: 'block', blocker: null });
  if (decision(g)?.kind === 'counter') act(g, { type: 'endCounter' });
  while (
    decision(g)?.kind === 'trigger' &&
    !g.legal().some((a) => a.type === 'trigger' && a.activate)
  ) {
    act(g, { type: 'trigger', activate: false });
  }
}

/**
 * Pay a DON!! cost of `n` for the effect in progress when the engine asks for it as a DON!! pick,
 * then do nothing else (an effect pick is left pending).
 */
export function payDonIfAsked(g: TestGame, n = 1): void {
  if (kind(g) === 'choose' && donChoices(g).length) payDon(g, n, 'costActive');
}

/** Say yes to the "use it?" question if it is the pending decision. */
export function acceptIfAsked(g: TestGame, p: PlayerId): void {
  if (offered(g, p)) accept(g);
}

/** Choose targets only when the engine offers a card choice now. */
export function chooseIfOffered(g: TestGame, targets: InstanceId[]): void {
  if (kind(g) === 'choose' && targets.some((t) => choices(g).includes(t))) choose(g, targets);
}

export { cardOf as cardIdOf, canFinish as canDone };

/** Pick the pending `order` decision's cards by option label (card name), in this order. */
export function orderNames(g: TestGame, names: string[]): void {
  for (const n of names) {
    const d = decision(g);
    if (d?.kind !== 'order') return;
    const opt = d.options?.find((o) => o.label === n);
    if (!opt) throw new Error(`order: ${n} not offered (${d.options?.map((o) => o.label)})`);
    act(g, { type: 'order', first: opt.id });
  }
}
