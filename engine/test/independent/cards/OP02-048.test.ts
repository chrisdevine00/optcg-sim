/**
 * OP02-048 Land of Wano (Green Stage, cost 1, type Land of Wano).
 *
 * Card text: "[Activate:Main] You may trash 1 [Land of Wano] type card from your hand and rest this
 * Stage: Set up to 1 of your DON!! cards as active."
 *
 * Rules: the cost (trash 1 {Land of Wano} card from hand, rest this Stage) is paid before the colon;
 * a rested Stage cannot pay it. "Up to 1" sets at most one DON!! card.
 */
import { describe, expect, it } from 'vitest';
import { act, decision } from '../helpers.ts';
import {
  abilities,
  activate,
  canActivate,
  choiceCards,
  count,
  donOf,
  kind,
  myTurn,
  payWith,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const GREEN = 'OP03-023';
const STAGE = 'OP02-048';

/** Answer "how many DON!! cards will you set as active" (a named option). */
function setActive(g: TestGame, n: string) {
  act(g, { type: 'pick', choice: { option: n } });
}

function game(hand: string[], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocLeader, GREEN, {
      stage: STAGE,
      hand,
      costArea: { active: 0, rested: 3 },
      ...p1,
    }),
    side(SC.luffy, RED),
  );
}

describe('OP02-048 Land of Wano: [Activate:Main] trash a {Land of Wano} card, rest this Stage: set 1 DON!! active', () => {
  it('happy path: the card is trashed, the Stage rests, one rested DON!! becomes active', () => {
    const g = game([SC.totsuka, VAN.sai]);
    const stage = g.find('p1', 'stage', STAGE);
    activate(g, stage);
    payWith(g, [g.find('p1', 'hand', SC.totsuka)]);
    setActive(g, '1');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.sai]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([SC.totsuka]);
    expect(g.card(stage).rested).toBe(true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
  });

  it('only {Land of Wano} type cards are valid to trash, not other hand cards', () => {
    const g = game([SC.totsuka, VAN.sai, SC.wanoVanilla]);
    activate(g, g.find('p1', 'stage', STAGE));
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([SC.totsuka, SC.wanoVanilla].sort());
  });

  it('the type is what counts: another Land of Wano Stage in hand is a valid cost', () => {
    const g = game([STAGE, VAN.sai]);
    activate(g, g.find('p1', 'stage', STAGE));
    payWith(g, [g.find('p1', 'hand', STAGE)]);
    setActive(g, '1');
    expect(sortedIds(g, 'p1', 'trash')).toEqual([STAGE]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
  });

  it('with no {Land of Wano} card in hand the cost cannot be paid: nothing happens', () => {
    const g = game([VAN.sai, VAN.marco]);
    const stage = g.find('p1', 'stage', STAGE);
    if (canActivate(g, stage)) {
      activate(g, stage);
    }
    expect(g.card(stage).rested).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });

  it('a rested Stage cannot be activated', () => {
    const g = game([SC.totsuka], { stage: { card: STAGE, rested: true } });
    expect(abilities(g, g.find('p1', 'stage', STAGE))).toEqual([]);
  });

  it('trashes exactly 1 card even with two {Land of Wano} cards in hand', () => {
    const g = game([SC.totsuka, SC.wanoVanilla]);
    activate(g, g.find('p1', 'stage', STAGE));
    payWith(g, [g.find('p1', 'hand', SC.totsuka)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.wanoVanilla]);
    expect(count(g, 'p1', 'trash')).toBe(1);
  });

  it('"up to 1": sets only one of three rested DON!! cards', () => {
    const g = game([SC.totsuka]);
    activate(g, g.find('p1', 'stage', STAGE));
    payWith(g, [g.find('p1', 'hand', SC.totsuka)]);
    expect(decision(g)?.max).toBe(1);
    setActive(g, '1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
  });

  it('with no rested DON!! the cost is still paid and nothing is set', () => {
    const g = game([SC.totsuka], { costArea: { active: 2, rested: 0 } });
    const stage = g.find('p1', 'stage', STAGE);
    activate(g, stage);
    payWith(g, [g.find('p1', 'hand', SC.totsuka)]);
    expect(g.card(stage).rested).toBe(true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
  });

  it('after use the Stage is rested, so it cannot be activated a second time this turn', () => {
    const g = game([SC.totsuka, SC.wanoVanilla]);
    const stage = g.find('p1', 'stage', STAGE);
    activate(g, stage);
    payWith(g, [g.find('p1', 'hand', SC.totsuka)]);
    expect(abilities(g, stage)).toEqual([]);
  });
});
