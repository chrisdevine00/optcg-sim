/** EB01-040 Kyros (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, expectDecision, none, pick, V } from './helpers.ts';
import { activate, canPick, cardsIn, costMod, mk, offeredAb } from './helpers-eb01g2.ts';

const ID = 'EB01-040';
const life = [V.c1, V.c2, V.c3];

describe('EB01-040 Kyros', () => {
  it('[Activate: Main] turns the top Life card face-up: K.O.s a Character with cost 0', () => {
    const g = mk({ leader: ID, life }, { characters: [V.c1, V.c2] });
    costMod(g, g.find('p2', 'characters', V.c1), -1);
    activate(g, g.leader('p1'), 'activate');
    if (g.legal().some((a) => a.type === 'optional')) accept(g);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c2]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
    expect(g.zone('p1', 'life')[1]!.faceUp).toBe(false);
    expect(g.life('p1')).toBe(3);
  });

  it('QA-EB01 Q15: with the top Life card already face-up the effect cannot be used', () => {
    const g = mk(
      { leader: ID, life: [{ card: V.c1, faceUp: true }, V.c2, V.c3] },
      { characters: [V.c1] },
    );
    costMod(g, g.find('p2', 'characters', V.c1), -1);
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
  });

  it('[Once Per Turn]: the second activation is not offered', () => {
    const g = mk({ leader: ID, life }, { characters: [V.c1, V.c2] });
    costMod(g, g.find('p2', 'characters', V.c1), -1);
    activate(g, g.leader('p1'), 'activate');
    if (g.legal().some((a) => a.type === 'optional')) accept(g);
    none(g);
    expectDecision(g, 'main', 'p1');
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
  });

  it("only cost 0 counts: with no cost-0 Character the Life is still turned and nothing is K.O.'d", () => {
    const g = mk({ leader: ID, life }, { characters: [V.c1] });
    activate(g, g.leader('p1'), 'activate');
    if (g.legal().some((a) => a.type === 'optional')) accept(g);
    if (g.legal().some((a) => a.type === 'done')) none(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c1]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
  });

  it('needs at least 1 Life card to turn', () => {
    const g = mk({ leader: ID, life: [] }, { characters: [V.c1] });
    costMod(g, g.find('p2', 'characters', V.c1), -1);
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
  });
});
