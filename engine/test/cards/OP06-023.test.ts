/** OP06-023 Arlong. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, pick, play, trash, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { damageGame } from './helpers-hancock-rosi.ts';

const ID = 'OP06-023';
const restedLeader = { card: 'ST03-001', rested: true };

describe('OP06-023 Arlong', () => {
  it("[On Play] trash 1 card: up to 1 of your opponent's rested Leader cannot attack until the end of their next turn", () => {
    const g = mk({ hand: [ID, V.c1] }, { leader: restedLeader });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p2')]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    g.act({ type: 'endTurn' });
    // p2's Leader refreshed (QA-OP06 Q9) but cannot attack.
    expect(g.card(g.leader('p2')).rested).toBe(false);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === g.leader('p2'))).toBe(false);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === g.leader('p2'))).toBe(true);
  });

  it('an active Leader is not a target (only a rested one)', () => {
    const g = mk({ hand: [ID, V.c1] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    if (dec(g)?.kind === 'choose') expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('"You may": declining pays nothing', () => {
    const g = mk({ hand: [ID, V.c1] }, { leader: restedLeader });
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    g.act({ type: 'endTurn' });
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === g.leader('p2'))).toBe(true);
  });

  it("the Leader cannot attack but the opponent's Characters can", () => {
    const g = mk({ hand: [ID, V.c1] }, { leader: restedLeader, characters: [V.c1] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    pick(g, [g.leader('p2')]);
    g.act({ type: 'endTurn' });
    expect(
      g.legal().some((a) => a.type === 'attack' && a.attacker === g.find('p2', 'characters', V.c1)),
    ).toBe(true);
  });

  it('[Trigger]: rest up to 1 opponent Character with cost 4 or less', () => {
    const g = damageGame(ID, { leader: 'ST01-001' }, { characters: [V.c3, V.c5] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
  });
});
