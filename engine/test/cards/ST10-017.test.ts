/** ST10-017 Punk Vise. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, endCounter, none, passBlock, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-st1011g1.ts';

const ID = 'ST10-017';

describe('ST10-017 Punk Vise', () => {
  it('[Main]: rest up to 1 opponent Character with cost 2 or less, and add up to 1 DON!! and rest it', () => {
    const g = mk({ hand: [ID], costArea: { active: 3, rested: 0 } }, { characters: [V.c2, V.c3] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    addMost(g);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4, deck: 6 });
  });

  it('the two parts are independent: the DON!! is added even with no Character rested', () => {
    const g = mk({ hand: [ID], costArea: { active: 3, rested: 0 } }, { characters: [V.c3] });
    play(g, ID);
    while (dec(g)?.kind === 'choose' && !dec(g)!.options) none(g);
    if (dec(g)?.kind === 'choose') addMost(g);
    expect(don(g, 'p1').rested).toBe(4);
  });

  it('[Trigger]: add up to 1 DON!! and set it as active', () => {
    const g = mk(
      { life: [ID, V.c1, V.c1], costArea: { active: 0, rested: 0 } },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0, deck: 9 });
  });

  it('[Trigger]: "up to 1": may add none', () => {
    const g = mk(
      { life: [ID, V.c1, V.c1], costArea: { active: 0, rested: 0 } },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    expect(dec(g)!.options!.map((o) => o.label)).toEqual(['1 DON!!', 'None']);
  });
});
