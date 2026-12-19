/** ST14-015 Gum-Gum Diable Three-Swords Style Mouten Jet Six Hundred Pound Phoenix Cannon. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, play, V } from './helpers.ts';
import { C8, canPick, damageGame, LEADER, mk, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST14-015';

describe('ST14-015 Gum-Gum Diable Three-Swords Style Mouten Jet Six Hundred Pound Phoenix Cannon', () => {
  it('[Main]: +3000 power this turn, then with a cost-8 Character K.O. up to 1 opponent Character with a cost of 2 or less', () => {
    const g = mk({ hand: [ID], characters: [C8] }, { characters: [V.c2, V.c3] });
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([V.c2]);
  });

  it('without a Character with a cost of 8 or more only the power is given', () => {
    const g = mk({ hand: [ID], characters: [V.c7] }, { characters: [V.c2] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', V.c7)]);
    expect(g.power(g.find('p1', 'characters', V.c7))).toBe(12000);
    expect(dec(g)?.kind).toBe('main');
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('"up to 1": the power target may be left empty and the K.O. still follows', () => {
    const g = mk({ hand: [ID], characters: [C8] }, { characters: [V.c2] });
    play(g, ID);
    g.act({ type: 'done' });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expectDecision(g, 'choose', 'p1');
    g.act({ type: 'done' });
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('[Trigger]: with a Character with a cost of 8 or more, K.O. up to 1 opponent Character with a cost of 5 or less', () => {
    const g = damageGame(ID, { leader: LEADER, characters: [C8] }, { characters: [V.c5, V.c6] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([V.c5]);
  });

  it('[Trigger]: without a Character with a cost of 8 or more nothing happens', () => {
    const g = damageGame(ID, { leader: LEADER, characters: [V.c7] }, { characters: [V.c5] });
    g.act({ type: 'trigger', activate: true });
    expect(zoneIds(g, 'p2', 'characters')).toContain(V.c5);
    expect(dec(g)?.kind).not.toBe('choose');
  });
});
