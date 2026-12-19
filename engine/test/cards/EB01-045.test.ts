/** EB01-045 Brook (Rumbar Pirates). */
import { describe, expect, it } from 'vitest';
import { play, V } from './helpers.ts';
import { canAttack, costMod, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-045';

describe('EB01-045 Brook', () => {
  it('[On Play] with an opposing cost-0 Character: gains [Rush] this turn and may attack at once', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c1] });
    costMod(g, g.find('p2', 'characters', V.c1), -1);
    const id = play(g, ID);
    expect(g.card(id).keywords).toContain('Rush');
    expect(canAttack(g, id, g.leader('p2'))).toBe(true);
  });

  it('no cost-0 Character on the opposing side: no [Rush], it cannot attack', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c1] });
    const id = play(g, ID);
    expect(g.card(id).keywords).not.toContain('Rush');
    expect(canAttack(g, id, g.leader('p2'))).toBe(false);
  });

  it('your own cost-0 Characters do not count', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], characters: [V.c1] }, { characters: [V.c2] });
    costMod(g, g.find('p1', 'characters', V.c1), -1);
    const id = play(g, ID);
    expect(g.card(id).keywords).not.toContain('Rush');
  });

  it('QA-EB01 Q17: [Rush] is kept when the opponent no longer has a cost-0 Character', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c1] });
    costMod(g, g.find('p2', 'characters', V.c1), -1);
    const id = play(g, ID);
    costMod(g, g.find('p2', 'characters', V.c1), 5); // the condition ends
    expect(g.card(id).keywords).toContain('Rush');
    expect(canAttack(g, id, g.leader('p2'))).toBe(true);
  });

  it('a cost-1 Character is not cost 0', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c1, V.c2] });
    const id = play(g, ID);
    expect(g.card(id).keywords).not.toContain('Rush');
  });
});
