/**
 * OP08-064 Charlotte Cracker (Character, Purple, cost 4, 5000, Counter +1000, Slash, Big Mom Pirates).
 *
 * Card text: "[Activate:Main] [Once Per Turn] DON!! −1 (You may return the specified number of DON!!
 * cards from your field to your DON!! deck.): Play up to 1 [Biscuit Warrior] from your hand."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  donOf,
  LEAD,
  myTurn,
  payDon,
  RED,
  side,
} from './kit.ts';
import { BM, charsOf, handOf, LD, NO } from './helpers-op08-ind-g3.ts';

const CRACKER = 'OP08-064';

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(LD.kaido, NO.gordon1, {
      characters: [CRACKER],
      hand: [BM.biscuit, BM.hiyoko],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED),
  );
}
const cracker = (g: ReturnType<typeof game>) => g.find('p1', 'characters', CRACKER);

describe('OP08-064 Charlotte Cracker: [Activate: Main] [Once Per Turn] DON!! −1: play a [Biscuit Warrior] from hand', () => {
  it('happy path: DON!! −1 and a [Biscuit Warrior] enters play from the hand', () => {
    const g = game();
    activate(g, cracker(g));
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', BM.biscuit)]);
    expect(charsOf(g)).toEqual([BM.biscuit, CRACKER].sort());
    expect(handOf(g)).toEqual([BM.hiyoko]);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('only [Biscuit Warrior] is offered, not other Big Mom Pirates cards', () => {
    const g = game();
    activate(g, cracker(g));
    payDon(g, 1);
    expect(choiceCards(g)).toEqual([BM.biscuit]);
  });

  it('the Biscuit Warrior is played without paying its cost of 5', () => {
    const g = game();
    activate(g, cracker(g));
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', BM.biscuit)]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
  });

  it('[Once Per Turn]: after one use it cannot be activated again this turn', () => {
    const g = game({ hand: [BM.biscuit, BM.biscuit] });
    activate(g, cracker(g));
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', BM.biscuit)]);
    expect(canActivate(g, cracker(g))).toBe(false);
  });

  it('"up to 1": with two Biscuit Warriors in hand only one is played', () => {
    const g = game({ hand: [BM.biscuit, BM.biscuit] });
    activate(g, cracker(g));
    payDon(g, 1);
    choose(g, [g.find('p1', 'hand', BM.biscuit, 0)]);
    expect(charsOf(g).filter((c) => c === BM.biscuit)).toHaveLength(1);
    expect(handOf(g)).toEqual([BM.biscuit]);
  });

  it('choosing none plays nothing, but the DON!! −1 was paid', () => {
    const g = game();
    activate(g, cracker(g));
    payDon(g, 1);
    chooseNone(g);
    expect(donOf(g, 'p1').deck).toBe(8);
    expect(charsOf(g)).toEqual([CRACKER]);
  });

  it('the DON!! −1 may be paid from rested DON!!', () => {
    const g = game({ costArea: { active: 0, rested: 2 } });
    activate(g, cracker(g));
    payDon(g, 1, 'costRested');
    expect(donOf(g, 'p1')).toMatchObject({ rested: 1, deck: 9 });
  });

  it('with no DON!! on your field the ability cannot be activated', () => {
    const g = game({ costArea: { active: 0, rested: 0 } });
    expect(canActivate(g, cracker(g))).toBe(false);
  });

  it('with no [Biscuit Warrior] in hand nothing is played', () => {
    const g = game({ hand: [BM.hiyoko] });
    activate(g, cracker(g));
    payDon(g, 1);
    expect(charsOf(g)).toEqual([CRACKER]);
    expect(handOf(g)).toEqual([BM.hiyoko]);
  });
});
