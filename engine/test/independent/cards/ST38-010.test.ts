/**
 * ST38-010 Mr.2.Bon.Kurei(Bentham) (Black Character, cost 4, 2000, Counter +2000, {Baroque Works}).
 * "[On K.O.] Play up to 1 Character card with a type including "Baroque Works" and a cost of 5 or
 *  less from your hand."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  at,
  atMain,
  BW,
  BWI,
  canFinish,
  chars,
  choose,
  chooseNone,
  endBattle,
  hand,
  kind,
  LD,
  offered,
  pos,
  VN,
} from './helpers-st37-38.ts';

const B = 'ST38-010';
const BW6 = 'OP12-069'; // {Baroque Works} cost 6

function ko(handCards: string[]) {
  const g = pos(
    { characters: [{ card: B, rested: true }], hand: handCards },
    { characters: [VN.c3] },
    'p2',
  );
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', VN.c3),
    target: at(g, 'p1', 'characters', B),
  });
  endBattle(g);
  return g;
}

describe('ST38-010 Bentham [On K.O.]', () => {
  it('offers {Baroque Works} Characters with cost 5 or less from hand (5 yes, 6 no, non-BW no)', () => {
    const g = ko([BW.c5, BW6, VN.c2, BWI.c3, BW.formerC5]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([BW.c5, BW.formerC5, BWI.c3].sort());
  });

  it('plays the chosen Character from hand', () => {
    const g = ko([BW.c5, BWI.c3]);
    choose(g, [g.find('p1', 'hand', BW.c5)]);
    expect(chars(g)).toEqual([BW.c5]);
    expect(hand(g)).toEqual([BWI.c3]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('"up to 1": may play nothing', () => {
    const g = ko([BW.c5]);
    chooseNone(g);
    expect(chars(g)).toEqual([]);
    expect(hand(g)).toEqual([BW.c5]);
  });

  it('nothing eligible in hand: nothing is played', () => {
    const g = ko([BW6, VN.c2]);
    if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(chars(g)).toEqual([]);
  });

  it("K.O.'d by an opponent's effect: also fires", () => {
    const g = pos(
      { characters: [B], hand: [BW.c4] },
      { leader: LD.kaido, hand: ['OP09-077'] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', B));
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', BW.c4)]);
    expect(chars(g)).toEqual([BW.c4]);
  });
});
