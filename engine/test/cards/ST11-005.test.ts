/** ST11-005 I'm invincible. */
import { describe, expect, it } from 'vitest';
import { dec, endCounter, passBlock, pick, play, V } from './helpers.ts';
import { canPick, mk, UTA } from './helpers-st1011g1.ts';

const ID = 'ST11-005';

describe("ST11-005 I'm invincible", () => {
  it('[Main]: set up to 1 of your [Uta] Leader as active', () => {
    const g = mk({
      leader: { card: UTA, rested: true },
      hand: [ID],
      costArea: { active: 3, rested: 0 },
    });
    play(g, ID);
    if (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('a Leader that is not [Uta] stays rested', () => {
    const g = mk({
      leader: { card: 'ST04-001', rested: true },
      hand: [ID],
      costArea: { active: 3, rested: 0 },
    });
    play(g, ID);
    if (dec(g)?.kind === 'choose') expect(canPick(g, g.leader('p1'))).toBe(false);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('[Trigger]: +1000 power to your Leader or a Character this turn', () => {
    const g = mk(
      { life: [ID, V.c1, V.c1], characters: [V.c3] },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
  });

  it('[Trigger]: the Leader may be chosen instead, "up to 1" may be left empty', () => {
    const g = mk(
      { life: [ID, V.c1, V.c1] },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});
