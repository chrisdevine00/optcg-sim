/** OP06-018 Gum-Gum King Kong Gatling. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, trash, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { damageGame } from './helpers-hancock-rosi.ts';

const ID = 'OP06-018';

describe('OP06-018 Gum-Gum King Kong Gatling', () => {
  it('[Main]: +3000 power to a Leader or Character; then with an opponent Character of 7000 power or more, +1000 to up to 1 (a different card may be chosen, QA-OP06 Q8)', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c5] });
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
  });

  it('the second boost is only given when the opponent has a Character with 7000 power or more', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expectDecision(g, 'main', 'p1');
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('7000 exactly counts; Leaders and your own Characters do not', () => {
    const g = mk({ hand: [ID], characters: [V.c5] }, { characters: [] });
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expectDecision(g, 'main', 'p1');
    const h = mk({ hand: [ID] }, { characters: [V.c5] });
    play(h, ID);
    pick(h, [h.leader('p1')]);
    expectDecision(h, 'choose', 'p1');
  });

  it('"up to 1": both boosts may be declined', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c5] });
    play(g, ID);
    none(g);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('only your Leader and Characters can be chosen', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c5] });
    play(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
  });

  it('[Trigger]: K.O. up to 1 opponent Character with 5000 power or less', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [V.c3, V.c4] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toContain(V.c3);
  });
});
