/**
 * ST12-017 Plastic Surgery Shot (Blue Event, cost 1, {Straw Hat Crew}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then,
 *  reveal 1 card from the top of your deck, play up to 1 Character card with a cost of 2, and place the
 *  rest at the top or bottom of your deck."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  chooseNone,
  closeEmpty,
  deck,
  hand,
  kind,
  LDR,
  mk,
  pick,
  S,
  trash,
  don,
} from './helpers-st10-14-ind-g2.ts';

const PS = 'ST12-017';

/** p2 attacks p1's Leader (5000) with a 6000 Character; p1 reaches the Counter Step with the Event. */
function counterStep(deckList: string[], extra: object = {}) {
  const g = mk(
    { leader: LDR.blue, hand: [PS], deck: deckList, ...extra },
    { characters: [S.c4] },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', S.c4), g.leader('p1'));
  act(g, { type: 'block', blocker: null });
  return g;
}
const use = (g: ReturnType<typeof mk>) =>
  act(
    g,
    g.legal().find((a) => a.type === 'activate')!,
  );

describe('ST12-017 Plastic Surgery Shot', () => {
  it('[Counter]: the Leader gains +2000 power during this battle (5000 -> 7000)', () => {
    const g = counterStep([S.c3, S.c5]);
    use(g);
    pick(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('the boosted Leader survives a 6000 attack: no Life is lost', () => {
    const g = counterStep([S.c3, S.c5]);
    use(g);
    pick(g, g.leader('p1'));
    closeEmpty(g);
    // the revealed cost-3 card cannot be played: place it, then end the counter step
    if (kind(g) === 'choose') act(g, { type: 'pick', choice: { option: 'bottom' } });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('can boost a Character instead of the Leader', () => {
    const g = counterStep([S.c3, S.c5], { characters: [S.c1] });
    use(g);
    pick(g, at(g, 'p1', 'characters', S.c1));
    expect(g.power(at(g, 'p1', 'characters', S.c1))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('then plays a revealed cost-2 Character (active) from the top of the deck', () => {
    const g = counterStep([S.c2, S.c5, S.c4]);
    use(g);
    pick(g, g.leader('p1'));
    pick(g, at(g, 'p1', 'deck', S.c2));
    expect(chars(g, 'p1')).toEqual([S.c2]);
    expect(deck(g)).toEqual([S.c5, S.c4]);
    expect(g.card(at(g, 'p1', 'characters', S.c2)).rested).toBe(false);
  });

  it('a revealed cost-3 Character is not played; the rest goes to the bottom', () => {
    const g = counterStep([S.c3, S.c5, S.c4]);
    use(g);
    pick(g, g.leader('p1'));
    closeEmpty(g);
    act(g, { type: 'pick', choice: { option: 'bottom' } });
    expect(deck(g)).toEqual([S.c5, S.c4, S.c3]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('the rest may go back to the top', () => {
    const g = counterStep([S.c3, S.c5, S.c4]);
    use(g);
    pick(g, g.leader('p1'));
    closeEmpty(g);
    act(g, { type: 'pick', choice: { option: 'top' } });
    expect(deck(g)).toEqual([S.c3, S.c5, S.c4]);
  });

  it('"up to 1": the +2000 may be skipped and the reveal still happens', () => {
    const g = counterStep([S.c2, S.c5, S.c4]);
    use(g);
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    pick(g, at(g, 'p1', 'deck', S.c2));
    expect(chars(g, 'p1')).toEqual([S.c2]);
  });

  it('costs 1 DON!! and the Event goes to the trash', () => {
    const g = counterStep([S.c3, S.c5]);
    use(g);
    pick(g, g.leader('p1'));
    expect(don(g, 'p1').rested).toBe(1);
    expect(trash(g, 'p1')).toEqual([PS]);
    expect(hand(g)).toEqual([]);
  });

  it('the +2000 ends with the battle: the Leader is back to 5000 on the next attack', () => {
    const g = counterStep([S.c3, S.c5]);
    use(g);
    pick(g, g.leader('p1'));
    closeEmpty(g);
    if (kind(g) === 'choose') act(g, { type: 'pick', choice: { option: 'bottom' } });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
