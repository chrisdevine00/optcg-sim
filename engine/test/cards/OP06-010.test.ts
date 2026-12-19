/** OP06-010 Douglas Bullet. */
import { describe, expect, it } from 'vitest';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP06-010';
const has = (g: ReturnType<typeof mk>) =>
  g.card(g.find('p1', 'characters', ID)).keywords.includes('Blocker');

describe('OP06-010 Douglas Bullet', () => {
  it('with a {FILM} Leader it gains [Blocker]', () => {
    expect(has(mk({ leader: 'OP06-001', characters: [ID] }))).toBe(true);
  });
  it('with another Leader it has no [Blocker]', () => {
    expect(has(mk({ characters: [ID] }))).toBe(false);
  });
  it('a {FILM} Leader of the opponent does not count', () => {
    expect(has(mk({ characters: [ID] }, { leader: 'OP06-001' }))).toBe(false);
  });
  it('only this Character gains it, not the other Characters', () => {
    const g = mk({ leader: 'OP06-001', characters: [ID, 'OP02-084'] });
    expect(g.card(g.find('p1', 'characters', 'OP02-084')).keywords).not.toContain('Blocker');
  });
  it('a Leader of another type (even a Fish-Man one) gives nothing', () => {
    const g = mk({ leader: 'OP06-020', characters: [ID] });
    expect(has(g)).toBe(false);
  });
});
