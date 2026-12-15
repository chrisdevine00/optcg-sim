/**
 * ST38-016 Do You Realize Who I Am?! (Black Event, cost 1, {Seven Warlords}/{Baroque Works}).
 * "[Main] You may rest 1 of your DON!! cards: Add up to 1 card with a type including "Baroque Works"
 *  from your trash to your hand.
 *  [Counter] If you have 10 or more cards in your trash, up to 1 of your Leader or Character cards
 *  gains +4000 power during this battle."
 * Reading used: an Event is in the trash while its effect resolves (rules-digest item 74, CR 2-7-3).
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import {
  accept,
  act,
  at,
  atMain,
  BW,
  BWI,
  canCounterWith,
  choose,
  chooseIfAsked,
  chooseNone,
  decline,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  times,
  trash,
  useCounter,
  VN,
} from './helpers-st37-38.ts';

const EV = 'ST38-016';

describe('ST38-016 [Main]', () => {
  it('rest 1 DON!!, add a {Baroque Works} card from trash to hand (non-BW cards are not offered)', () => {
    const g = pos({ leader: LD.croc, hand: [EV], trash: [BW.c4, BWI.c3, VN.c1] }, {});
    playFromHand(g, EV);
    expect(kind(g)).toBe('optional');
    accept(g);
    expect(kind(g)).toBe('choose');
    // The Event itself is a {Baroque Works} card already in the trash while it resolves.
    expect(offered(g)).toEqual([BW.c4, BWI.c3, EV].sort());
    choose(g, [g.find('p1', 'trash', BW.c4)]);
    expect(hand(g)).toEqual([BW.c4]);
    // 1 DON!! for the Event cost + 1 for the effect cost.
    expect(queries.don(g.state, 'p1').rested).toBe(2);
  });

  it('"you may": declining rests nothing and adds nothing (the Event is still spent)', () => {
    const g = pos({ leader: LD.croc, hand: [EV], trash: [BW.c4] }, {});
    playFromHand(g, EV);
    decline(g);
    expect(hand(g)).toEqual([]);
    expect(queries.don(g.state, 'p1').rested).toBe(1);
    expect(trash(g)).toContain(EV);
    expect(atMain(g)).toBe(true);
  });

  it('"up to 1": may add nothing', () => {
    const g = pos({ leader: LD.croc, hand: [EV], trash: [BW.c4] }, {});
    playFromHand(g, EV);
    accept(g);
    chooseNone(g);
    expect(hand(g)).toEqual([]);
  });

  it('no active DON!! left for the cost: cannot be used', () => {
    const g = pos(
      { leader: LD.croc, hand: [EV], trash: [BW.c4], costArea: { active: 1, rested: 9 } },
      {},
    );
    playFromHand(g, EV);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(hand(g)).toEqual([]);
  });

  it('also works with a non-BW Leader (no Leader condition on the card)', () => {
    const g = pos({ leader: LD.luffy, hand: [EV], trash: [BW.c4] }, {});
    playFromHand(g, EV);
    accept(g);
    choose(g, [g.find('p1', 'trash', BW.c4)]);
    expect(hand(g)).toEqual([BW.c4]);
  });
});

describe('ST38-016 [Counter]', () => {
  function attacked(trashSize: number) {
    const g = pos(
      { leader: LD.croc, hand: [EV], trash: times(trashSize, VN.c1) },
      { characters: [VN.c7] },
      'p2',
    );
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c7), target: g.leader('p1') });
    act(g, { type: 'block', blocker: null });
    return g;
  }
  const finish = (g: ReturnType<typeof pos>) => {
    act(g, { type: 'endCounter' });
    while (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
  };
  const use = (g: ReturnType<typeof pos>) => {
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
  };

  it('10 other cards in trash: Leader +4000 = 9000; a 9000 attacker ties and still hits', () => {
    const g = attacked(10);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    finish(g);
    // A 9000 attacker against a 9000 Leader: the attack hits (attacker power >= defender power).
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('8 other cards in trash (9 with the Event itself): condition false, no boost', () => {
    const g = attacked(8);
    if (canCounterWith(g, g.find('p1', 'hand', EV))) {
      useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('9 other cards in trash: the Event itself is the 10th (it is trashed before it resolves): boost applies', () => {
    const g = attacked(9);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('can boost a Character instead', () => {
    const g = pos(
      {
        leader: LD.croc,
        hand: [EV],
        trash: times(10, VN.c1),
        characters: [{ card: VN.c3, rested: true }],
      },
      { characters: [VN.c5] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c5),
      target: at(g, 'p1', 'characters', VN.c3),
    });
    act(g, { type: 'block', blocker: null });
    useCounter(g, g.find('p1', 'hand', EV), at(g, 'p1', 'characters', VN.c3));
    chooseIfAsked(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(9000);
    finish(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([VN.c3]);
  });
});
