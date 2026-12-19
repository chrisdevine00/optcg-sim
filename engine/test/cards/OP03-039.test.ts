/** OP03-039 One, Two, Jango. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, damageGame, mk, opp } from './helpers-op03g2.ts';

const ID = 'OP03-039';

describe('OP03-039 One, Two, Jango', () => {
  it('[Main] rests up to 1 opponent Character with a cost of 1 or less, then +1000 power to up to 1 of your Characters this turn', () => {
    const g = mk({ hand: [ID], characters: [V.c3] }, { characters: [V.c1, V.c2] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c2))).toBe(false); // cost 2
    pick(g, [opp(g, V.c1)]);
    expect(g.card(opp(g, V.c1)).rested).toBe(true);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p1'))).toBe(false); // Characters only
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('"Then" only orders the steps: the buff is given even when nothing was rested', () => {
    const g = mk({ hand: [ID], characters: [V.c3] }, { characters: [V.c2] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1'); // the only prompt is the buff pick
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
    expect(g.card(opp(g, V.c2)).rested).toBe(false);
  });

  it('both are "up to 1": either may be left empty', () => {
    const g = mk({ hand: [ID], characters: [V.c3] }, { characters: [V.c1] });
    play(g, ID);
    none(g);
    none(g);
    expect(g.card(opp(g, V.c1)).rested).toBe(false);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('with no Character of yours the buff has no target', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    pick(g, [opp(g, V.c1)]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('[Trigger]: rests up to 1 opponent Character with a cost of 4 or less', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [V.c4, V.c5] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, opp(g, V.c5))).toBe(false); // cost 5
    pick(g, [opp(g, V.c4)]);
    expect(g.card(opp(g, V.c4)).rested).toBe(true);
  });
});
