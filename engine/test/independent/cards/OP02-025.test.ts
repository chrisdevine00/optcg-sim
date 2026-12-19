/**
 * OP02-025 Kin'emon (Leader, Green, 5000, 5 Life, {Land of Wano}/{The Akazaya Nine}).
 * "[Activate: Main] [Once Per Turn] If you have 1 or less Characters, the next time you play a
 * {Land of Wano} type Character card with a cost of 3 or more from your hand during this turn, the
 * cost will be reduced by 1."
 * Q&A (QA-OP02, OP02-025): the condition is checked on activation only; playing a Character that is
 * not a {Land of Wano} cost-3+ card does not use up the reduction; a {Land of Wano} Character
 * played for free by another effect does use it (Trafalgar Law Q&A).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  abilities,
  activate,
  canActivate,
  don,
  kind,
  myTurn,
  play,
  SC,
  SX,
  side,
} from './helpers-op02-ind-g1.ts';

const KIN = 'OP02-025';

function game(hand: string[], active: number, chars: PlayerSpec['characters'] = []) {
  return myTurn(
    side(KIN, SC.c1, { hand, characters: chars, costArea: { active, rested: 0 } }),
    side(SC.croc, SC.mohji),
  );
}

const canPlay = (g: ReturnType<typeof game>, card: string, nth = 0) =>
  g.isLegal({ type: 'playCard', card: g.find('p1', 'hand', card, nth), player: 'p1' });

describe("OP02-025 Kin'emon: [Activate: Main] [Once Per Turn] next {Land of Wano} Character cost 3+ from hand costs 1 less", () => {
  it('without activating, a cost-3 Land of Wano Character needs 3 DON!! (2 are not enough)', () => {
    const g = game([SX.shinobu], 2);
    expect(canPlay(g, SX.shinobu)).toBe(false);
  });

  it('with 0 Characters: after activating, a cost-3 {Land of Wano} Character is playable with 2 DON!!', () => {
    const g = game([SX.shinobu], 2);
    activate(g, g.leader('p1'));
    expect(canPlay(g, SX.shinobu)).toBe(true);
    play(g, g.find('p1', 'hand', SX.shinobu));
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 2 });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([SX.shinobu]);
  });

  it('a cost-5 {Land of Wano} Character costs 4', () => {
    const g = game([SX.denjiro], 4);
    expect(canPlay(g, SX.denjiro)).toBe(false);
    activate(g, g.leader('p1'));
    expect(canPlay(g, SX.denjiro)).toBe(true);
    play(g, g.find('p1', 'hand', SX.denjiro));
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4 });
  });

  it('with exactly 1 Character it can still be used', () => {
    const g = game([SX.shinobu], 2, [SC.c1]);
    activate(g, g.leader('p1'));
    expect(canPlay(g, SX.shinobu)).toBe(true);
  });

  it('with 2 or more Characters there is no reduction', () => {
    const g = game([SX.shinobu], 2, [SC.c1, SC.c2]);
    if (canActivate(g, g.leader('p1'))) {
      activate(g, g.leader('p1'));
      if (kind(g) !== 'main') act(g, { type: 'done' });
    }
    expect(canPlay(g, SX.shinobu)).toBe(false);
  });

  it('only the next one: a second cost-3 {Land of Wano} Character pays full price', () => {
    const g = game([SX.shinobu, SX.shinobu], 5);
    activate(g, g.leader('p1'));
    play(g, g.find('p1', 'hand', SX.shinobu));
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
    play(g, g.find('p1', 'hand', SX.shinobu));
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 5 });
  });

  it('Q&A: a {Land of Wano} Character with cost under 3 does not use the reduction up', () => {
    const g = game([SX.otsuru, SX.shinobu], 3);
    activate(g, g.leader('p1'));
    play(g, g.find('p1', 'hand', SX.otsuru)); // cost 1, full price
    expect(don(g, 'p1').rested).toBe(1);
    play(g, g.find('p1', 'hand', SX.shinobu)); // still reduced: 2
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });

  it('Q&A: a non-{Land of Wano} cost-3 Character does not use it up and costs full price', () => {
    const g = game([SX.weevil, SX.shinobu], 5);
    activate(g, g.leader('p1'));
    play(g, g.find('p1', 'hand', SX.weevil));
    expect(don(g, 'p1').rested).toBe(3);
    play(g, g.find('p1', 'hand', SX.shinobu));
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 5 });
  });

  it('Q&A: with 1 Character, playing another Character (now 2) does not cancel the reduction', () => {
    const g = game([SC.c1, SX.shinobu], 3, [SC.c2]);
    activate(g, g.leader('p1'));
    play(g, g.find('p1', 'hand', SC.c1));
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expect(don(g, 'p1').active).toBe(2);
    expect(canPlay(g, SX.shinobu)).toBe(true);
    play(g, g.find('p1', 'hand', SX.shinobu));
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });

  it('[Once Per Turn]: after using it, it is not offered again this turn', () => {
    const g = game([SX.shinobu], 4);
    activate(g, g.leader('p1'));
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('the reduction does not make a cost-3 card free of any cost (2 DON!! still needed)', () => {
    const g = game([SX.shinobu], 1);
    activate(g, g.leader('p1'));
    expect(canPlay(g, SX.shinobu)).toBe(false);
  });
});
