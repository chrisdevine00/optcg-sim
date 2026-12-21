/** P-071 Marco. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  expectDecision,
  game,
  hand,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  trash,
  V,
} from './helpers.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'P-071';
const mk = () =>
  game(
    { leader: PLAIN_PURPLE, characters: [ID, V.c2] },
    { leader: PLAIN_BLUE, characters: [V.c3] },
  );

describe('P-071 Marco', () => {
  it('[On K.O.] you may add this Character card to your hand', () => {
    const g = mk();
    koBy(g, 'p1', ID, 'p2');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c2]);
  });

  it('"you may": declined, Marco stays in the trash', () => {
    const g = mk();
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('works when K.O.d by your own effect too', () => {
    const g = mk();
    koBy(g, 'p1', ID, 'p1');
    accept(g);
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('works when K.O.d in battle', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [V.c6] },
      { leader: PLAIN_BLUE, characters: [{ card: ID, rested: true }] },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', V.c6),
      target: g.find('p2', 'characters', ID),
    });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expectDecision(g, 'optional', 'p2');
    accept(g);
    expect(hand(g, 'p2')).toEqual([ID]);
  });

  it('must not fire for another Character K.O.d', () => {
    const g = mk();
    koBy(g, 'p1', V.c2, 'p2');
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});
