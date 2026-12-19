/** OP02-008 Jozu. */
import { describe, expect, it } from 'vitest';
import { BLUE, game, PLAIN_BLUE, times } from './helpers.ts';
import { withAbilities } from '../../src/testing.ts';

const ID = 'OP02-008';
const start = (don: number, life: number, leader = 'OP02-001') => {
  const g = game(
    {
      leader,
      life: times(life, BLUE),
      characters: [{ card: ID, don }],
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
  if (leader === 'OP02-001') g.state = withAbilities(g.state, 'OP02-001', []);
  return g;
};
const keywords = (g: ReturnType<typeof start>) => g.card(g.find('p1', 'characters', ID)).keywords;

describe('OP02-008 Jozu', () => {
  it('[DON!! x1] with 2 or less Life and a "Whitebeard Pirates" Leader it gains [Rush]', () => {
    expect(keywords(start(1, 2))).toContain('Rush');
  });

  it('0 Life also counts as 2 or less', () => {
    expect(keywords(start(1, 0))).toContain('Rush');
  });

  it('must not gain [Rush] with 3 Life (boundary)', () => {
    expect(keywords(start(1, 3))).not.toContain('Rush');
  });

  it('must not gain [Rush] with a Leader of another type', () => {
    expect(keywords(start(1, 2, 'ST01-001'))).not.toContain('Rush');
  });

  it('must not gain [Rush] without a DON!! card given', () => {
    expect(keywords(start(0, 2))).not.toContain('Rush');
  });
});
