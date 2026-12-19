/** OP04-072 Mr.5(Gem). */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, none, pick, V } from './helpers.ts';
import { BW_LEADER, ca, canAccept, canPick, oppAttack } from './helpers-op04g4.ts';

const ID = 'OP04-072';
const attacked = (chars: (string | { card: string; rested: boolean })[], active = 3) =>
  oppAttack({ leader: BW_LEADER, characters: chars, costArea: ca(active) }, [
    V.c7,
    V.c3,
    V.c4,
    V.c5,
  ]);
const mr5 = (g: ReturnType<typeof attacked>) => g.find('p1', 'characters', ID);

describe('OP04-072 Mr.5(Gem)', () => {
  it("[On Your Opponent's Attack] DON!! −2 and rest: K.O. a Character with cost 4 or less", () => {
    const g = attacked([ID]);
    accept(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // boundary
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(don(g, 'p1')).toMatchObject({ active: 1, deck: 9 });
    expect(g.card(mr5(g)).rested).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7, V.c3, V.c5]);
    expectDecision(g, 'block', 'p1');
  });

  it('"up to 1": choosing nobody still spends the costs', () => {
    const g = attacked([ID]);
    accept(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
    expect(don(g, 'p1').deck).toBe(9);
    expect(g.card(mr5(g)).rested).toBe(true);
  });

  it('declining pays nothing', () => {
    const g = attacked([ID]);
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
    expect(g.card(mr5(g)).rested).toBe(false);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it('must not fire with only 1 DON!! on the field (the cost is 2)', () => {
    const g = attacked([ID], 1);
    if (g.legal().some((a) => a.type === 'optional')) expect(canAccept(g)).toBe(false);
    expectDecision(g, 'block', 'p1');
  });

  it('must not fire when Mr.5 is already rested', () => {
    const g = attacked([{ card: ID, rested: true }]);
    if (g.legal().some((a) => a.type === 'optional')) expect(canAccept(g)).toBe(false);
    expectDecision(g, 'block', 'p1');
    expect(don(g, 'p1').deck).toBe(7);
  });
});
