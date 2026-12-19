/**
 * OP-05 wave, G1: "that Character" in a replacement payload (`{ ref: 'replaced' }`) names every
 * card the replacement covers. One replacement answers for every card of the same K.O. event
 * (groupMates, QA-OP15 OP15-069), so its payload acts on all of them (QA-OP05 Q47, OP05-001 Sabo).
 * Planted on vanilla cards; the two-card test fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { accept, decline, expectDecision, game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { plantOpponentEffect } from '../helpers-rgl-penel.ts';

const shield = {
  id: 'shield',
  kind: 'replacement',
  optional: true,
  replaces: { ko: { from: 'characters', owner: 'you', filter: { power: { gte: 5000 } } } },
  instead: [
    {
      do: {
        power: {
          target: { from: 'characters', owner: 'you', filter: { ref: 'replaced' } },
          amount: -1000,
          duration: 'thisTurn',
        },
      },
    },
  ],
} as unknown as Ability;

const mk = () => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [V.c3, V.c4, V.c1] },
    { leader: PLAIN_BLUE },
    { turn: 4, activePlayer: 'p2' },
  );
  g.state = withAbilities(g.state, PLAIN_PURPLE, [shield]);
  return g;
};
const chars = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('G1 a replacement payload names every card it covers', () => {
  it('one K.O. of two matching Characters: answered once, both stay, both get -1000', () => {
    const g = mk();
    plantOpponentEffect(g, {
      ko: { from: 'characters', owner: 'opponent', filter: { power: { gte: 5000 } } },
    });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(chars(g)).toEqual([V.c3, V.c4, V.c1]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(4000);
    expect(g.power(g.find('p1', 'characters', V.c4))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });

  it('declined: both are K.O.ed (neither may be kept alone)', () => {
    const g = mk();
    plantOpponentEffect(g, {
      ko: { from: 'characters', owner: 'opponent', filter: { power: { gte: 5000 } } },
    });
    decline(g);
    expect(chars(g)).toEqual([V.c1]);
  });

  it('a single K.O. gives -1000 to that Character only (control)', () => {
    const g = mk();
    plantOpponentEffect(g, {
      ko: { from: 'characters', owner: 'opponent', filter: { power: { gte: 6000 } } },
    });
    accept(g);
    expect(chars(g)).toEqual([V.c3, V.c4, V.c1]);
    expect(g.power(g.find('p1', 'characters', V.c4))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });
});
