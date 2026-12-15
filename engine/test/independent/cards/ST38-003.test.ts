/**
 * ST38-003 Ms. All Sunday (Blue Character, cost 5, 6000, no Counter, {Baroque Works}).
 * "[On Play] Your opponent trashes 1 card from their hand.
 *  [On K.O.] Play up to 1 Character card with a type including "Baroque Works" and a cost of 5 or
 *  less other than [Ms. All Sunday] from your hand. Then, give up to 1 of your opponent's Characters
 *  -2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  at,
  atMain,
  BW,
  BWI,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  endBattle,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const S = 'ST38-003';
const OTHER_SUNDAY = 'OP01-079'; // Blue, cost 3, {Baroque Works}, also named Ms. All Sunday
const BW6 = 'OP12-069'; // Purple, cost 6, 8000, {Baroque Works}

describe('ST38-003 [On Play]', () => {
  it('the opponent chooses and trashes 1 card from their hand', () => {
    const g = pos({ hand: [S] }, { hand: [VN.c3, VN.c4] });
    playFromHand(g, S);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    choose(g, [g.find('p2', 'hand', VN.c4)]);
    expect(hand(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p2')).toEqual([VN.c4]);
  });

  it('opponent with an empty hand: nothing happens', () => {
    const g = pos({ hand: [S] }, { hand: [] });
    playFromHand(g, S);
    expect(atMain(g)).toBe(true);
  });
});

/** p2's 7000 Character K.O.s rested Ms. All Sunday in battle. */
function koInBattle(handCards: string[], p2chars: string[] = [VN.c5]) {
  const g = pos(
    { characters: [{ card: S, rested: true }], hand: handCards },
    { characters: p2chars },
    'p2',
  );
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', p2chars[0]!),
    target: at(g, 'p1', 'characters', S),
  });
  endBattle(g);
  return g;
}

describe('ST38-003 [On K.O.]', () => {
  it('offers {Baroque Works} Characters with cost 5 or less, not cost 6, not non-{Baroque Works}, not another [Ms. All Sunday]', () => {
    const g = koInBattle([BWI.c3, BW.c5, BW6, VN.c2, OTHER_SUNDAY, S, BW.formerC5]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    // Cost 5 (boundary), cost 3 and the {Former Baroque Works} cost 5 are offered.
    expect(offered(g)).toEqual([BWI.c3, BW.c5, BW.formerC5].sort());
  });

  it('plays the chosen Character, then gives an opposing Character -2000 power this turn', () => {
    const g = koInBattle([BW.c5], [VN.c5, VN.c3]);
    choose(g, [g.find('p1', 'hand', BW.c5)]);
    expect(chars(g, 'p1')).toEqual([BW.c5]);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(3000);
    expect(g.power(at(g, 'p2', 'characters', VN.c5))).toBe(7000);
  });

  it('"up to 1": may play nothing, and the -2000 still happens', () => {
    const g = koInBattle([BW.c5], [VN.c5, VN.c3]);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([]);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(3000);
  });

  it('no eligible card in hand: the -2000 part still happens', () => {
    const g = koInBattle([VN.c2, OTHER_SUNDAY], [VN.c5, VN.c3]);
    if (kind(g) === 'choose' && g.decider === 'p1' && offered(g).length === 0) chooseNone(g);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(3000);
  });

  it('the -2000 can be declined ("up to 1")', () => {
    const g = koInBattle([BW.c5], [VN.c5, VN.c3]);
    choose(g, [g.find('p1', 'hand', BW.c5)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
  });

  it("also fires when K.O.'d by an opponent's effect", () => {
    const g = pos(
      { characters: [S], hand: [BWI.c3] },
      { leader: LD.kaido, hand: ['OP09-077'], characters: [VN.c3] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', S));
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', BWI.c3)]);
    expect(chars(g, 'p1')).toEqual([BWI.c3]);
  });
});
