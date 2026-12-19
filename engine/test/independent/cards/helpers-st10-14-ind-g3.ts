/**
 * Helpers for the independent tests of ST13-001/006/007/010/011/012/013/014/015/017/018/019.
 * Public API and the shared independent helpers only.
 *
 * Scenery used here (stats checked against cards/data):
 *  - ST13-008 Sabo: cost 5, 6000 (a [Sabo] with a cost of 5; its [On Play] is optional).
 *  - OP09-027 Sabo: cost 5, 6000, [When Attacking] only (a [Sabo] with a cost of 5 and no [On Play]).
 *  - EB02-002 Sabo: cost 4, 5000, [Activate: Main] only (a [Sabo] with a cost other than 5).
 *  - ST22-010 Portgas.D.Ace: cost 5, 6000, vanilla.
 *  - P-119 Portgas.D.Ace: cost 4, 6000, vanilla.
 *  - ST13-015 Monkey.D.Luffy: cost 5, 6000 ([Activate: Main] only).
 *  - P-022 Monkey.D.Luffy: cost 4, 6000, vanilla.
 *  - OP02-006 Kingdew: cost 5, 7000, vanilla. OP01-018 Hajrudin: cost 4, 6000, vanilla.
 *  - OP01-023 Marco: cost 3, 5000, vanilla.
 */
import { queries, type CardId, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision, kind } from './helpers-st37-38.ts';

export const SABO5 = 'OP09-027';
export const SABO5_ON_PLAY = 'ST13-008';
export const SABO4 = 'EB02-002';
export const ACE5 = 'ST22-010';
export const ACE4 = 'P-119';
export const LUFFY5 = 'ST13-015';
export const LUFFY4 = 'P-022';
export const SABO2 = 'ST13-007';
export const ACE2 = 'ST13-010';
export const LUFFY2 = 'ST13-014';

export const power = (g: TestGame, inst: InstanceId): number | null =>
  queries.card(g.state, inst).power;

/** The Life area of a player, top first, as [card, faceUp]. */
export const lifeOf = (g: TestGame, p: PlayerId = 'p1'): [CardId, boolean][] =>
  g.zone(p, 'life').map((c) => [c.card, c.faceUp]);

export const lifeIds = (g: TestGame, p: PlayerId = 'p1'): CardId[] =>
  g.zone(p, 'life').map((c) => c.card);

/** A face-up Life placement. */
export const up = (card: CardId) => ({ card, faceUp: true });

/** Instance ids of every `pick` choice currently offered, as card ids sorted. */
export function offeredCards(g: TestGame): string[] {
  return g
    .legal()
    .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []))
    .map((i) => queries.card(g.state, i).card)
    .sort();
}

/** Answer yes to an `optional` decision when one is pending. */
export function yesIfAsked(g: TestGame): void {
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
}

export function noIfAsked(g: TestGame): void {
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
}

export function dec(g: TestGame) {
  return decision(g);
}

/**
 * Answer every pending `choose` of the deciding player: pick the first offered card whose id is in
 * `want` (once each), otherwise finish with `done` (an "up to" choice may take nothing).
 * Stops at the first decision that is not a `choose`. Returns the offered card ids of every choose.
 */
export function pickWanted(g: TestGame, want: CardId[]): string[][] {
  const left = [...want];
  const seen: string[][] = [];
  for (let i = 0; i < 12; i++) {
    if (kind(g) !== 'choose') break;
    seen.push(offeredCards(g));
    const hit = g
      .legal()
      .find(
        (a) =>
          a.type === 'pick' &&
          typeof a.choice === 'string' &&
          left.includes(queries.card(g.state, a.choice).card),
      );
    if (hit && hit.type === 'pick' && typeof hit.choice === 'string') {
      left.splice(left.indexOf(queries.card(g.state, hit.choice).card), 1);
      g.act(hit);
    } else if (g.legal().some((a) => a.type === 'done')) {
      act(g, { type: 'done' });
    } else break;
  }
  return seen;
}

// ---------------------------------------------------------------------------------------------
// The three "reveal the top Life card" Characters: ST13-007 Sabo, ST13-010 Ace, ST13-014 Luffy.
// ---------------------------------------------------------------------------------------------

/** Activate the (only) [Activate: Main] on `card`. Costs that the engine asks about are accepted. */
export function activateMain(g: TestGame, card: InstanceId): void {
  const abilities = g
    .legal()
    .flatMap((a) => (a.type === 'activate' && a.card === card ? [a.ability] : []));
  if (!abilities[0]) throw new Error('no [Activate: Main] offered');
  act(g, { type: 'activate', card, ability: abilities[0] });
}

/**
 * Settle the effect after activation: `play` answers the "you may play that card" question; a
 * pending choose (the Leader to give +2000 to) is answered with its first pick.
 */
export function settle(g: TestGame, play: boolean): void {
  for (let i = 0; i < 10; i++) {
    const k = kind(g);
    if (k === 'optional') act(g, { type: 'optional', accept: play });
    else if (k === 'choose') {
      const p = g.legal().find((a) => a.type === 'pick');
      if (p) g.act(p);
      else act(g, { type: 'done' });
    } else break;
  }
}

/**
 * Answer a pending `order` decision so the cards end in the wanted order. `order` actions name the
 * card that goes first (ARCHITECTURE §2.3); every pending order question is answered with the next
 * wanted card. `wanted` holds distinct card ids; returns how many order answers were given.
 */
export function orderFirst(g: TestGame, wanted: CardId[]): number {
  let n = 0;
  const left = [...wanted];
  for (let i = 0; i < 12 && kind(g) === 'order'; i++) {
    const a = g
      .legal()
      .find((x) => x.type === 'order' && left[0] === queries.card(g.state, x.first).card);
    const pick = a ?? g.legal().find((x) => x.type === 'order');
    if (!pick || pick.type !== 'order') break;
    if (a) left.shift();
    g.act(pick);
    n++;
  }
  return n;
}

/** Take `option` ('top' | 'bottom') at a pending top-or-bottom question. */
export function chooseOption(g: TestGame, option: string): void {
  act(g, { type: 'pick', choice: { option } });
}
