/**
 * ST38-015 Don't Be So Full of Yourself. Fish Bait. (Blue Event, cost 1).
 * "[Main] If your Leader's type includes "Baroque Works", return up to 1 Character with a cost of 2
 *  or less to the owner's hand or place it at the bottom of the owner's deck.
 *  [Counter] Your Leader gains +3000 power during this battle."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  canCounterWith,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  deck,
  hand,
  kind,
  LD,
  offered,
  optionChoices,
  playFromHand,
  pos,
  SHRINK,
  trash,
  useCounter,
  VN,
} from './helpers-st37-38.ts';

const EV = 'ST38-015';

const mode = (g: ReturnType<typeof pos>, n: 0 | 1) => {
  expect(optionChoices(g).sort()).toEqual(['0', '1']);
  act(g, { type: 'pick', choice: { option: String(n) } });
};

describe('ST38-015 [Main]', () => {
  it('BW Leader, mode "return to hand": a Character with cost 2 or less (2 yes, 3 no) of either player', () => {
    const g = pos(
      { leader: LD.croc, hand: [EV], characters: [VN.c1, VN.c3] },
      { characters: [VN.c2, VN.c4] },
    );
    playFromHand(g, EV);
    mode(g, 0);
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(hand(g, 'p2')).toEqual([VN.c2]);
    expect(trash(g)).toEqual([EV]);
  });

  it('mode "bottom of the deck": the Character goes to the bottom of its OWNER\'s deck', () => {
    const g = pos({ leader: LD.croc, hand: [EV], characters: [VN.c1] }, { characters: [VN.c2] });
    playFromHand(g, EV);
    mode(g, 1);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(deck(g, 'p2').at(-1)).toBe(VN.c2);
    expect(deck(g, 'p2')).toHaveLength(11);
    expect(hand(g, 'p2')).toEqual([]);
    expect(chars(g)).toEqual([VN.c1]);
  });

  it('can target my own Character, which goes to my hand', () => {
    const g = pos({ leader: LD.croc, hand: [EV], characters: [VN.c1] }, { characters: [VN.c4] });
    playFromHand(g, EV);
    mode(g, 0);
    choose(g, [at(g, 'p1', 'characters', VN.c1)]);
    expect(hand(g)).toEqual([VN.c1]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = pos({ leader: LD.croc, hand: [EV] }, { characters: [VN.c2] });
    playFromHand(g, EV);
    mode(g, 0);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('non-BW Leader: nothing happens and no question is asked', () => {
    const g = pos({ leader: LD.luffy, hand: [EV] }, { characters: [VN.c2] });
    playFromHand(g, EV);
    expect(atMain(g)).toBe(true);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(trash(g)).toEqual([EV]);
  });

  it('uses the current cost: a cost 4 Character at -4 cost (0) is a legal target', () => {
    const g = pos({ leader: LD.croc, hand: [SHRINK.cost4, EV] }, { characters: [VN.c4] });
    playFromHand(g, SHRINK.cost4);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c4)]);
    playFromHand(g, EV);
    mode(g, 0);
    expect(offered(g)).toEqual([VN.c4]);
    void kind;
  });
});

describe('ST38-015 [Counter]', () => {
  function attacked(leader: string, attacker: string) {
    const g = pos({ leader, hand: [EV] }, { characters: [attacker] }, 'p2');
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', attacker),
      target: g.leader('p1'),
    });
    act(g, { type: 'block', blocker: null });
    return g;
  }
  const finish = (g: ReturnType<typeof pos>) => {
    act(g, { type: 'endCounter' });
    while (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
  };

  it('Leader +3000: a 7000 attacker is stopped by 8000', () => {
    const g = attacked(LD.croc, VN.c5);
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    finish(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('boundary: an 8000 attacker ties and still hits', () => {
    const g = attacked(LD.croc, VN.c6);
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    finish(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('a non-BW Leader can use the Counter too', () => {
    const g = attacked(LD.luffy, VN.c5);
    expect(canCounterWith(g, g.find('p1', 'hand', EV))).toBe(true);
  });
});
