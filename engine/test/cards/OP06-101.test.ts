/** OP06-101 O-Nami. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, PLAIN_BLUE, V } from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { canPick, mk, names } from './helpers-op06g4.ts';

const ID = 'OP06-101';
const has = (g: ReturnType<typeof mk>, id: string) => g.card(id).keywords.includes('Banish');

describe('OP06-101 O-Nami', () => {
  it('[On Play]: up to 1 of your Leader or Character cards gains [Banish] during this turn (a Character)', () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(has(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(has(g, g.leader('p1'))).toBe(false);
  });
  it('may give it to the Leader, or to O-Nami herself', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(has(g, g.leader('p1'))).toBe(true);
  });
  it('"up to 1": may be left empty', () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    none(g);
    expect(has(g, g.find('p1', 'characters', V.c3))).toBe(false);
  });
  it('the opponent cards cannot be chosen', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });
  it('[Trigger]: K.O.s up to 1 opponent Character with cost 5 or less', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { characters: [V.c5, V.c6] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(names(g, 'p2', 'characters')).toEqual([V.c7, V.c6]);
  });
});
