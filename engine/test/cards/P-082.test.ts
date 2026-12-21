/** P-082 Crocodile. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, none, pick, PLAIN_BLUE, PLAIN_PURPLE, play, V } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'P-082';
const CG_LEADER = 'OP09-042'; // Buggy {The Four Emperors}{Cross Guild}
const NAMI2 = 'EB02-017'; // 2000 power
const mk = (leader: string, opp: Parameters<typeof game>[1]['characters'] = [NAMI2, V.c1]) =>
  game(
    { leader, hand: [ID], costArea: { active: 5, rested: 0 } },
    { leader: PLAIN_BLUE, characters: opp },
  );

describe('P-082 Crocodile', () => {
  it('[Your Turn] [On Play] with a {Cross Guild} Leader: places up to 1 opposing Character with 2000 power or less at the deck bottom', () => {
    const g = mk(CG_LEADER);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', NAMI2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false); // 3000
    pick(g, [g.find('p2', 'characters', NAMI2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1]);
    const deck = g.zone('p2', 'deck').map((c) => c.card);
    expect(deck[deck.length - 1]).toBe(NAMI2);
    expectDecision(g, 'main', 'p1');
  });

  it('a Leader with a type including "Baroque Works" works too (ST03-001: {Baroque Works})', () => {
    const g = mk(PLAIN_BLUE);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', NAMI2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1]);
  });

  it('with any other Leader nothing happens (no prompt)', () => {
    const g = mk(PLAIN_PURPLE);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": may choose none', () => {
    const g = mk(CG_LEADER);
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('with no opposing Character of 2000 power or less nothing is placed', () => {
    const g = mk(CG_LEADER, [V.c3]); // 5000
    play(g, ID);
    if (g.legal().some((a) => a.type === 'done')) none(g);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
