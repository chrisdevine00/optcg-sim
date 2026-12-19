/**
 * ST13-018 Gum-Gum Jet Spear (Event, cost 1).
 * "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then,
 * if you have 0 Life cards, draw 1 card."
 * "[Trigger] You may add 1 card from the top or bottom of your Life cards to your hand: Add up to 1
 * card from your hand to the top of your Life cards."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  hand,
  kind,
  pos,
  restedDon,
  theyAttack,
  VN,
} from './helpers-st37-38.ts';
import { choose, choices, useCounter } from './kit.ts';
import { chooseOption, lifeOf, pickWanted, power } from './helpers-st10-14-ind-g3.ts';

const ME = 'ST13-018';
const A = 'OP01-012';
const B = 'OP01-023';
const C = 'OP01-018';

type L = (string | { card: string; faceUp: boolean })[];

/** p2's attacker (default Hajrudin 6000) attacks p1's Leader or rested Marco; p1 is in the Counter Step. */
function attacked(
  life: L,
  target: 'leader' | 'char' = 'leader',
  attacker = VN.c4,
  deckList = [VN.c1, VN.c2, VN.c3],
) {
  const g = pos(
    { hand: [ME], life, characters: [{ card: VN.c3, rested: true }], deck: deckList },
    { characters: [attacker] },
    'p2',
  );
  const t = target === 'leader' ? g.leader('p1') : at(g, 'p1', 'characters', VN.c3);
  theyAttack(g, at(g, 'p2', 'characters', attacker), t);
  act(g, { type: 'block', blocker: null });
  return g;
}

function counter(g: ReturnType<typeof attacked>, target: string) {
  useCounter(g, at(g, 'p1', 'hand', ME), target);
  if (kind(g) === 'choose' && choices(g).includes(target)) choose(g, [target]);
  else if (kind(g) === 'choose') act(g, { type: 'done' });
}

describe('ST13-018 Gum-Gum Jet Spear', () => {
  it('[Counter]: the Leader gains +2000 power during this battle (5000 becomes 7000)', () => {
    const g = attacked([A, B]);
    counter(g, g.leader('p1'));
    expect(power(g, g.leader('p1'))).toBe(7000);
  });

  it('+2000 beats a 6000 attacker: no Life is lost', () => {
    const g = attacked([A, B]);
    counter(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(lifeOf(g)).toHaveLength(2);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('+2000 is for this battle only', () => {
    const g = attacked([A, B]);
    counter(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(power(g, g.leader('p1'))).toBe(5000);
  });

  it('may target a Character: a 5000 Character with +2000 survives a 6000 attacker', () => {
    const g = attacked([A, B], 'char');
    const marco = at(g, 'p1', 'characters', VN.c3);
    counter(g, marco);
    expect(power(g, marco)).toBe(7000);
    act(g, { type: 'endCounter' });
    expect(chars(g, 'p1')).toEqual([VN.c3]);
  });

  it('costs 1 DON!!', () => {
    const g = attacked([A, B]);
    counter(g, g.leader('p1'));
    expect(restedDon(g, 'p1')).toBe(1);
  });

  it('with 0 Life cards: draws 1 card', () => {
    const g = attacked([]);
    counter(g, g.leader('p1'));
    expect(hand(g)).toEqual([VN.c1]);
  });

  it('with 0 Life cards: draws exactly 1 (not more), and the Leader survives the 6000 attack', () => {
    const g = attacked([]);
    counter(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(hand(g)).toHaveLength(1);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('with 1 Life card: no draw', () => {
    const g = attacked([A]);
    counter(g, g.leader('p1'));
    expect(hand(g)).toEqual([]);
  });

  it('with 3 Life cards: no draw', () => {
    const g = attacked([A, B, C]);
    counter(g, g.leader('p1'));
    expect(hand(g)).toEqual([]);
  });

  it('with 0 Life cards and the Character as target: still draws 1', () => {
    const g = attacked([], 'char');
    counter(g, at(g, 'p1', 'characters', VN.c3));
    expect(hand(g)).toEqual([VN.c1]);
  });

  /** p2 attacks and the Life card taken is Gum-Gum Jet Spear itself: its [Trigger] is offered. */
  function triggered() {
    const g = pos({ life: [ME, A, B], hand: [C] }, { characters: [VN.c5] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', VN.c5), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    return g;
  }

  it('[Trigger]: pay a Life card to hand, then add up to 1 card from hand to the top of Life', () => {
    const g = triggered();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    chooseOption(g, 'bottom');
    pickWanted(g, [C]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([C, A]);
    expect(hand(g)).toEqual([B]);
  });

  it('[Trigger] "you may": declining the cost changes nothing', () => {
    const g = triggered();
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    expect(lifeOf(g)).toHaveLength(2);
    expect(hand(g)).toEqual([C]);
  });
});
