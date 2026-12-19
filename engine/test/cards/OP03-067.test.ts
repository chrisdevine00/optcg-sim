/** OP03-067 Peepley Lulu. */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, option } from './helpers.ts';
import { attack, ca, finishBattle, inert, mk, RED_LEADER, WS_LEADER } from './helpers-op03g3.ts';

const ID = 'OP03-067';
const start = (leader: string, givenDon = 1) =>
  inert(mk({ leader, characters: [{ card: ID, don: givenDon }], costArea: ca(3) }));
const lulu = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP03-067 Peepley Lulu', () => {
  it('[DON!! x1][When Attacking] with a {Galley-La Company} Leader: adds 1 DON!! from the DON!! deck, rested', () => {
    const g = start(WS_LEADER);
    attack(g, lulu(g));
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 5 });
    finishBattle(g);
  });

  it('"up to 1": the DON!! may be left in the deck', () => {
    const g = start(WS_LEADER);
    attack(g, lulu(g));
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ rested: 0, deck: 6 });
    finishBattle(g);
  });

  it('without a DON!! given the ability does not trigger', () => {
    const g = start(WS_LEADER, 0);
    attack(g, lulu(g));
    expect(don(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    finishBattle(g);
  });

  it('a Leader without the {Galley-La Company} type adds nothing', () => {
    const g = start(RED_LEADER);
    attack(g, lulu(g));
    expect(don(g, 'p1')).toMatchObject({ rested: 0 });
    finishBattle(g);
    expectDecision(g, 'main', 'p1');
  });
});
