/** ST12-016 Lion Strike. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, play, V } from './helpers.ts';
import { canPick, damageGame, LEADER, mk } from './helpers-st1214g2.ts';
import { counterGame } from './helpers-a10g4.ts';

const ID = 'ST12-016';

describe('ST12-016 Lion Strike', () => {
  it("[Main]: rests up to 1 of the opponent's Leader or Character cards with a cost of 4 or less (the Leader is always eligible)", () => {
    const g = mk({ hand: [ID] }, { characters: [V.c4, V.c5] });
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).rested).toBe(true);
  });

  it('[Main]: a Character may be chosen instead, and "up to 1" may choose nothing', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
    const h = mk({ hand: [ID] }, { characters: [V.c4] });
    play(h, ID);
    h.act({ type: 'done' });
    expect(h.card(h.find('p2', 'characters', V.c4)).rested).toBe(false);
    expect(h.card(h.leader('p2')).rested).toBe(false);
  });

  it('[Counter]: rests another opponent Character (cost 4 or less) or their Leader; the attacker (cost 7) is not eligible', () => {
    const g = counterGame(ID, { leader: LEADER }, { characters: [V.c3] }, true, V.c7, 'main');
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
  });

  it('[Trigger]: activates the [Main] effect', () => {
    const g = damageGame(ID, { leader: LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.leader('p2'))).toBe(true);
    pick(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(dec(g)?.kind).not.toBe('trigger');
  });
});
