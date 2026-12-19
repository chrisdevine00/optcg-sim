/** OP04-079 Orlumbus. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, trash, V } from './helpers.ts';
import {
  activate,
  canActivate,
  canPick,
  DRESS3,
  mk,
  NON_DRESS,
  OTHER_LEADER,
  PROTECTED,
  withAbilities,
} from './helpers-op04g4.ts';

const ID = 'OP04-079';
const start = (chars: string[]) =>
  mk(
    { leader: OTHER_LEADER, characters: chars, deck: [V.c1, V.c2, V.c3, V.c4] },
    { characters: [V.c5] },
  );

describe('OP04-079 Orlumbus', () => {
  it('[Activate: Main]: -4 cost on an opposing Character, trash 2 from the deck, then K.O. a {Dressrosa} Character', () => {
    const g = start([ID, DRESS3]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(1);
    expect(trash(g, 'p1')).toEqual([V.c2, V.c1]);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true); // Orlumbus himself (R19)
    pick(g, [g.find('p1', 'characters', DRESS3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(trash(g, 'p1')).toContain(DRESS3);
  });

  it('QA-OP04 Q46: with Orlumbus the only {Dressrosa} Character the K.O. is mandatory and hits him', () => {
    const g = start([ID, NON_DRESS]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([NON_DRESS]);
  });

  it("QA-OP04 Q45: a Character that cannot be K.O.'d by effects may be chosen and stays", () => {
    const g = start([ID, DRESS3]);
    g.state = withAbilities(g.state, DRESS3, PROTECTED);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    pick(g, [g.find('p1', 'characters', DRESS3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, DRESS3]);
  });

  it('QA-OP04 Q47: the 2-card deck trash is mandatory even when no opposing Character is chosen', () => {
    const g = start([ID, NON_DRESS]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(trash(g, 'p1')).toEqual([ID, V.c2, V.c1]);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
  });

  it('[Once Per Turn]: a second activation is not offered', () => {
    const g = start([ID, DRESS3]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    pick(g, [g.find('p1', 'characters', DRESS3)]);
    expectDecision(g, 'main', 'p1');
    expect(canActivate(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
