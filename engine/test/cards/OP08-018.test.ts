/** OP08-018 Cloven Rose. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, choose, M1, M3, mk, RED, trigStep } from './helpers-op08g2.ts';

const ID = 'OP08-018';

describe('OP08-018 Cloven Rose', () => {
  it('[Main]: up to 3 of your Characters +1000, then up to 1 opposing Character -2000, this turn', () => {
    const g = mk(RED, { hand: [ID], characters: [M1, M3, V.c1, V.c2] }, { characters: [V.c4] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    const mine = [M1, M3, V.c1].map((c) => g.find('p1', 'characters', c));
    expect(canPick(g, g.leader('p1'))).toBe(false); // Characters only
    pick(g, mine);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(g.power(mine[0]!)).toBe(4000);
    expect(g.power(mine[1]!)).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000); // the 4th was not chosen
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it('"up to": may choose fewer or none, then still lowers an opposing Character', () => {
    const g = mk(RED, { hand: [ID], characters: [M1] }, { characters: [V.c4] });
    play(g, ID);
    none(g);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(g.power(g.find('p1', 'characters', M1))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
  });

  it('the opposing Leader is not a target of the [Main] part', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    if (g.legal().some((a) => a.type === 'done') && !canPick(g, g.find('p2', 'characters', V.c4)))
      none(g);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('[Trigger]: -3000 to an opposing Leader or Character this turn', () => {
    const g = trigStep(ID, {}, [V.c4]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.leader('p2'))).toBe(true);
    choose(g, g.leader('p2'));
    expect(g.power(g.leader('p2'))).toBe(2000);
  });
});
