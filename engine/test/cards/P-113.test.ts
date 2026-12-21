/** P-113 Jewelry Bonney. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, V } from './helpers.ts';
import { canPick, endTurn, mk } from './helpers-prestg2.ts';

const ID = 'P-113';
const bonney = (don: number) => ({ card: ID, don });

describe('P-113 Jewelry Bonney', () => {
  it("[DON!! x2] [Opponent's Turn]: with 2 given DON!! it has [Blocker] and +2000 power", () => {
    const g = mk({ characters: [bonney(2)], costArea: { active: 4, rested: 0 } });
    const me = g.find('p1', 'characters', ID);
    expect(g.card(me).keywords).not.toContain('Blocker'); // your own turn
    expect(g.power(me)).toBe(6000); // 4000 + 2 given DON!! (not the effect)
    endTurn(g);
    expect(g.card(me).keywords).toContain('Blocker');
    expect(g.power(me)).toBe(6000); // 4000 + the effect's 2000 (given DON!! count only on your turn)
  });

  it('with only 1 given DON!! nothing is granted', () => {
    const g = mk({ characters: [bonney(1)], costArea: { active: 4, rested: 0 } });
    const me = g.find('p1', 'characters', ID);
    endTurn(g);
    expect(g.card(me).keywords).not.toContain('Blocker');
    expect(g.power(me)).toBe(4000);
  });

  it('more than 2 given DON!! count ("DON!! x2" is 2 or more)', () => {
    const g = mk({ characters: [bonney(3)], costArea: { active: 4, rested: 0 } });
    endTurn(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('[Trigger]: K.O.s up to 1 opposing Character with a cost of 3 or less', () => {
    const g = mk(
      { life: [ID, V.c1] },
      { characters: [V.c3, V.c4, 'OP02-084'] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
    if (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c4, 'OP02-084']);
  });
});
