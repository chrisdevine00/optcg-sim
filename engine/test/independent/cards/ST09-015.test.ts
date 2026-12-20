/**
 * ST09-015 Thunder Bagua (Yellow Event, cost 2, {Land of Wano}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, if you
 *  have 2 or less Life cards, add up to 1 of your opponent's Characters with a cost of 3 or less to the top
 *  or bottom of the owner's Life cards face-up."
 * "[Trigger] Draw 1 card."
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  chars,
  choose,
  chooseNone,
  count,
  deck,
  hand,
  kind,
  LD,
  lifeCards,
  offeredCards,
  passBlock,
  theirs,
  trash,
  useCounter,
  V,
} from './helpers-st0109-ind-g6.ts';

const E = 'ST09-015';
const LIFE = (n: number) => [V.c1, V.c2, V.c3, V.c4].slice(0, n);

/** p2 attacks p1's Leader with a 6000 Character; p1 is at the Counter Step with Thunder Bagua in hand. */
function counterStep(life: number, p2chars: string[] = [V.c3, V.c4]) {
  const g = theirs(
    { leader: LD.luffy, hand: [E], life: LIFE(life), characters: [V.c2] },
    { leader: LD.luffy, characters: [V.c6, ...p2chars] },
  );
  attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof counterStep>, target = g.leader('p1')) {
  useCounter(g, g.find('p1', 'hand', E), target);
  if (kind(g) === 'choose' && offeredCards(g).length && g.legal().some((a) => a.type === 'pick')) {
    if (g.legal().some((a) => a.type === 'pick' && a.choice === target)) choose(g, [target]);
  }
}

describe('ST09-015 Thunder Bagua', () => {
  it('+4000 to my Leader: 5000 -> 9000, so an 8000 attacker deals no damage', () => {
    const g = counterStep(3);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(9000);
    act(g, { type: 'endCounter' });
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('+4000 may go to a Character instead of the Leader', () => {
    const g = theirs(
      { leader: LD.luffy, hand: [E], life: LIFE(3), characters: [{ card: V.c2, rested: true }] },
      { leader: LD.luffy, characters: [V.c5] },
    );
    const mine = g.find('p1', 'characters', V.c2);
    attack(g, g.find('p2', 'characters', V.c5), mine);
    passBlock(g);
    use(g, mine);
    expect(g.power(mine)).toBe(8000);
    act(g, { type: 'endCounter' });
    expect(chars(g, 'p1')).toEqual([V.c2]);
  });

  it('with 3 Life only the power bonus applies: opponent Characters stay', () => {
    const g = counterStep(3);
    use(g);
    expect(chars(g, 'p2')).toEqual([V.c6, V.c3, V.c4]);
    expect(count(g, 'p2', 'life')).toBe(4);
  });

  it('with 2 Life only opponent Characters of cost 3 or less are offered', () => {
    const g = counterStep(2);
    use(g);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('the chosen Character goes to the owner Life, face-up, top or bottom', () => {
    for (const where of ['top', 'bottom'] as const) {
      const g = counterStep(2);
      use(g);
      choose(g, [g.find('p2', 'characters', V.c3)]);
      if (kind(g) === 'choose') act(g, { type: 'pick', choice: { option: where } });
      expect(chars(g, 'p2')).toEqual([V.c6, V.c4]);
      expect(count(g, 'p2', 'life')).toBe(5);
      const life = g.zone('p2', 'life');
      const added = where === 'top' ? life[0]! : life[life.length - 1]!;
      expect(added.card).toBe(V.c3);
      expect(added.faceUp).toBe(true);
    }
  });

  it('"up to 1": choosing no Character leaves the opponent board and Life alone', () => {
    const g = counterStep(2);
    use(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([V.c6, V.c3, V.c4]);
    expect(count(g, 'p2', 'life')).toBe(4);
  });

  it('with 0 Life the second part still works', () => {
    const g = counterStep(0);
    use(g);
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('costs 2 DON!!', () => {
    const g = counterStep(3);
    const before = queries.don(g.state, 'p1').active;
    use(g);
    expect(queries.don(g.state, 'p1').active).toBe(before - 2);
    expect(trash(g, 'p1')).toEqual([E]);
  });

  it('[Trigger] draws 1 card', () => {
    const g = theirs(
      { leader: LD.luffy, life: [E, V.c1], hand: [], deck: [V.sunny, ...Array(8).fill(V.gordon)] },
      { leader: LD.luffy, characters: [V.c4] },
    );
    attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([V.sunny]);
    expect(deck(g, 'p1')).toHaveLength(8);
    expect(lifeCards(g, 'p1')).toEqual([V.c1]);
  });
});
