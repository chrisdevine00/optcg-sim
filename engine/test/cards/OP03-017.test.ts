/** OP03-017 Cross Fire. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import {
  ACE_LEADER,
  canPick,
  counterGame,
  damageGame,
  mk,
  NEWGATE_LEADER,
  opp,
  RED_LEADER,
} from './helpers-op03g2.ts';

const ID = 'OP03-017';

describe('OP03-017 Cross Fire', () => {
  it('[Main]: with a {Whitebeard Pirates} Leader, -4000 power on up to 1 opponent Character this turn', () => {
    const g = mk({ leader: ACE_LEADER, hand: [ID] }, { characters: [V.c4, V.c1] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [opp(g, V.c4)]);
    expect(g.power(opp(g, V.c4))).toBe(2000);
    expect(g.power(opp(g, V.c1))).toBe(3000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(opp(g, V.c4))).toBe(6000);
  });

  it('a Leader whose type list only includes {Whitebeard Pirates} also counts ("type includes")', () => {
    const g = mk({ leader: NEWGATE_LEADER, hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    pick(g, [opp(g, V.c4)]);
    expect(g.power(opp(g, V.c4))).toBe(2000);
  });

  it('with another Leader the Event is played and nothing happens', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.power(opp(g, V.c4))).toBe(6000);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('"up to 1": may choose nobody', () => {
    const g = mk({ leader: ACE_LEADER, hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    none(g);
    expect(g.power(opp(g, V.c4))).toBe(6000);
  });

  it('[Counter]: -4000 power on an opponent Character (the attacker included)', () => {
    const g = counterGame(ID, { leader: ACE_LEADER }, { characters: [V.c3] }, true, V.c7, 'main');
    expectDecision(g, 'choose', 'p1');
    pick(g, [opp(g, V.c7)]);
    expect(g.power(opp(g, V.c7))).toBe(5000);
  });

  it('[Counter]: with another Leader nothing happens', () => {
    const g = counterGame(ID, { leader: RED_LEADER }, {}, true, V.c7, 'main');
    expect(dec(g)?.kind).not.toBe('choose');
    expect(g.power(opp(g, V.c7))).toBe(9000);
  });

  it('[Trigger]: activates the [Main] effect', () => {
    const g = damageGame(ID, { leader: ACE_LEADER }, { characters: [V.c4] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [opp(g, V.c4)]);
    expect(g.power(opp(g, V.c4))).toBe(2000);
  });
});
