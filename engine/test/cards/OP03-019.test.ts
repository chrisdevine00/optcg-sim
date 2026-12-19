/** OP03-019 Fiery Doll. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { canPick, damageGame, mk, opp } from './helpers-op03g2.ts';

const ID = 'OP03-019';

describe('OP03-019 Fiery Doll', () => {
  it('[Main]: your Leader gains +4000 power during this turn', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c4] });
    const before = g.power(g.leader('p1'))!;
    play(g, ID);
    expect(g.power(g.leader('p1'))).toBe(before + 4000);
    expect(g.power(opp(g, V.c4))).toBe(6000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(before);
  });

  it('[Trigger]: -10000 power on up to 1 opponent Leader or Character this turn (the Leader may be chosen)', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [V.c4] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, opp(g, V.c4))).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    const before = g.power(g.leader('p2'))!;
    pick(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(before - 10000);
  });

  it('[Trigger]: a Character may be chosen instead; power is lowered by 10000 ', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [V.c4] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [opp(g, V.c4)]);
    expect(g.power(opp(g, V.c4))).toBe(-4000);
  });

  it('[Trigger]: "up to 1": may choose nobody', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [V.c4] });
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(g.power(opp(g, V.c4))).toBe(6000);
  });
});
