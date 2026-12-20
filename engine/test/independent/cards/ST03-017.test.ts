/**
 * ST03-017 Love-Love Mellow (Event, Blue, cost 2, {Kuja Pirates}/{The Seven Warlords of the Sea}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then,
 * draw 1 card if you have 3 or less cards in your hand."
 * Official Q&A (ledger Q54): with 4 cards in hand including this Event, the draw happens (the Event
 * is trashed first and no longer counts).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  chooseIfAsked,
  deck,
  finishCounter,
  hand,
  passBlock,
  pos,
  restedDon,
  settleChooses,
  toCounterStep,
  useCounter,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST03-017';
const DK = [VN.c8, VN.c7, VN.c6, VN.c5];

/** p2 attacks p1's Leader (5000) with an 8000 Character; p1 holds Mellow plus `others`. */
function counterStep(others: string[]) {
  const g = pos(
    { hand: [U, ...others], deck: DK, life: [VN.c1, VN.c1, VN.c1] },
    { characters: [VN.c6] },
    'p2',
  );
  toCounterStep(g, VN.c6, g.leader('p1'));
  return g;
}

function use(g: ReturnType<typeof counterStep>) {
  useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
  chooseIfAsked(g, [g.leader('p1')]);
  settleChooses(g);
}

describe('ST03-017 Love-Love Mellow', () => {
  it('[Counter] +4000: my 5000 Leader becomes 9000 and survives an 8000 attack', () => {
    const g = counterStep([]);
    useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    settleChooses(g);
    finishCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('draws 1 card when I have 3 or fewer cards in hand after using it', () => {
    const g = counterStep([VN.c1, VN.c2]);
    use(g);
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toEqual(DK.slice(1));
  });

  it('(Q54) with 4 cards in hand including this Event, 3 remain and the draw happens', () => {
    const g = counterStep([VN.c1, VN.c2, VN.c3]);
    use(g);
    expect(hand(g)).toHaveLength(4);
    expect(deck(g)).toHaveLength(3);
  });

  it('with 5 cards in hand including this Event, 4 remain and nothing is drawn', () => {
    const g = counterStep([VN.c1, VN.c2, VN.c3, VN.c4]);
    use(g);
    expect(hand(g)).toHaveLength(4);
    expect(deck(g)).toEqual(DK);
  });

  it('the Event alone in hand: 0 remain, draw 1', () => {
    const g = counterStep([]);
    use(g);
    expect(hand(g)).toEqual([DK[0]]);
  });

  it('can boost a Character that is being attacked', () => {
    const g = pos(
      { hand: [U], characters: [{ card: VN.c3, rested: true }], deck: DK },
      { characters: [VN.c6] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c6), at(g, 'p1', 'characters', VN.c3));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', U), at(g, 'p1', 'characters', VN.c3));
    chooseIfAsked(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(9000);
    settleChooses(g);
    finishCounter(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('the cost 2 is paid and the +4000 ends with the battle', () => {
    const g = counterStep([]);
    use(g);
    expect(restedDon(g, 'p1')).toBe(2);
    finishCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('has no [Trigger]: revealed from Life it cannot be activated', () => {
    const g = pos({ life: [U, VN.c1, VN.c1], deck: DK }, { characters: [VN.c6] }, 'p2');
    toCounterStep(g, VN.c6, g.leader('p1'));
    g.act({ type: 'endCounter', player: 'p1' });
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
  });
});
