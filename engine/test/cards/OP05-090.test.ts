/** OP05-090 Riku Doldo III: [Blocker]; [On Play] / [On K.O.] up to 1 of your {Dressrosa} Characters gains +2000 power during this turn. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, koByEffect, mk, settle } from './helpers-a09g1.ts';

const ID = 'OP05-090';
const DRESS = 'OP15-049'; // {Dressrosa}, cost 5, 6000
const start = (extra: object = {}) =>
  mk({ hand: [ID], characters: [DRESS, V.c1], ...extra }, { characters: [V.c1] });

describe('OP05-090 Riku Doldo III', () => {
  it('[On Play] +2000 power to one of your {Dressrosa} Characters this turn', () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'characters', DRESS)]);
    expect(g.power(g.find('p1', 'characters', DRESS))).toBe(8000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', DRESS))).toBe(6000);
  });

  it('[On Play] may also boost itself (it is a {Dressrosa} Character)', () => {
    const g = start({ characters: [V.c1] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', ID)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.power(g.find('p1', 'characters', DRESS))).toBe(6000);
  });

  it('[On K.O.] gives +2000 to a {Dressrosa} Character', () => {
    const g = start({ hand: [], characters: [ID, DRESS] });
    koByEffect(g, 'p1', ID);
    settle(g);
    pick(g, [g.find('p1', 'characters', DRESS)]);
    expect(g.power(g.find('p1', 'characters', DRESS))).toBe(8000);
  });

  it('with no other {Dressrosa} Character and Riku K.O.d, nothing can be chosen', () => {
    const g = start({ hand: [], characters: [ID, V.c1] });
    koByEffect(g, 'p1', ID);
    settle(g);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });
});
