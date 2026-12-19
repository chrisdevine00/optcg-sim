/** OP06-113 Raki. */
import { describe, expect, it } from 'vitest';
import { PLAIN_BLUE } from './helpers.ts';
import { canBlockWith, oppAttack } from './helpers-op15g2.ts';
import { mk, SHAN3, SI_L } from './helpers-op06g4.ts';

const ID = 'OP06-113';
const blocker = (p1: Parameters<typeof mk>[0], p2: Parameters<typeof mk>[1] = {}) => {
  const g = mk(p1, p2);
  return g.card(g.find('p1', 'characters', ID)).keywords.includes('Blocker');
};

describe('OP06-113 Raki', () => {
  it('has no [Blocker] on its own', () => {
    expect(blocker({ characters: [ID] })).toBe(false);
  });
  it('gains [Blocker] with another {Shandian Warrior} Character', () => {
    expect(blocker({ characters: [ID, SHAN3] })).toBe(true);
  });
  it('another [Raki] does not count (other than [Raki])', () => {
    expect(blocker({ characters: [ID, ID] })).toBe(false);
  });
  it('a {Shandian Warrior} Leader does not count (Characters only)', () => {
    expect(blocker({ leader: SI_L, characters: [ID] })).toBe(false);
  });
  it('an opponent {Shandian Warrior} Character does not count', () => {
    expect(blocker({ leader: PLAIN_BLUE, characters: [ID] }, { characters: [SHAN3] })).toBe(false);
  });
  it('in play: with the partner Raki may be declared as a blocker, alone it may not', () => {
    const g = oppAttack({ leader: PLAIN_BLUE, characters: [ID, SHAN3] });
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
    const h = oppAttack({ leader: PLAIN_BLUE, characters: [ID] });
    expect(h.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
  });
});
