/** P-024 I'm Gonna Be King of the Pirates!!. */
import { describe, expect, it } from 'vitest';
import { canPick, mk, none, pick, play, trigG, V } from './helpers-st0109g7.ts';

const ID = 'P-024';

describe("P-024 I'm Gonna Be King of the Pirates!!", () => {
  it('[Main]: your Leader gains +1000 power for each of your Characters during this turn', () => {
    const g = mk({ hand: [ID], characters: [V.c1, V.c2, V.c3] });
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });

  it('with no Character the bonus is 0', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("the Characters are counted when the effect resolves; the opponent's are not counted", () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c1, V.c2, V.c3] });
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('the bonus ends with the turn', () => {
    const g = mk({ hand: [ID], characters: [V.c1, V.c2] });
    play(g, ID);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: up to 1 of your Leader or Character cards gains +1000 power during this turn', () => {
    const g = trigG(ID, { characters: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
  });

  it('[Trigger] "up to 1": may choose nobody', () => {
    const g = trigG(ID, { characters: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});

describe('P-024 reading: the count is taken when the [Main] resolves', () => {
  it('a Character played afterwards does not raise the bonus', () => {
    const g = mk({ hand: [ID, V.c1], characters: [V.c2] });
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(6000);
    play(g, V.c1);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});
