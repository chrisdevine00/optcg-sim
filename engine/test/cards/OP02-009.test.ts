/** OP02-009 Squard. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, game, hand, none, PLAIN_BLUE, pick, play, times, V } from './helpers.ts';
import { withAbilities } from '../../src/testing.ts';

const ID = 'OP02-009';
const start = (leader = 'OP02-001', life = times(3, BLUE)) => {
  const g = game(
    { leader, hand: [ID], life, costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c3] },
  );
  if (leader === 'OP02-001') g.state = withAbilities(g.state, 'OP02-001', []);
  return g;
};

describe('OP02-009 Squard', () => {
  it('[On Play]: with a "Whitebeard Pirates" Leader, -4000 power, then the top Life card to your hand', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(1000);
    expect(g.life('p1')).toBe(2);
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });

  it('QA-OP02 Q6, Q7: the Life card is mandatory even when the -4000 is not given', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(g.life('p1')).toBe(2);
  });

  it('QA-OP02 Q5: playable with no Life cards; nothing is added', () => {
    const g = start('OP02-001', []);
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('QA-OP02 Q5: with no Life cards the -4000 power is still given, and no Life card is added', () => {
    const g = start('OP02-001', []);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(1000);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(0);
    expect(dec(g)?.kind).toBe('main');
  });

  it('must not fire with a Leader of another type', () => {
    const g = start('ST01-001');
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
    expect(g.life('p1')).toBe(3);
  });

  it('the Life card is the top one and is not damage (no [Trigger])', () => {
    const g = start('OP02-001', [V.c2, V.c1, BLUE]);
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.eventsOfType('TriggerActivated')).toHaveLength(0);
  });
});
