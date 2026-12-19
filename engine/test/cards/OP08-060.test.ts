/** OP08-060 King. */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, don, payDon, play } from './helpers.ts';
import { mk } from './helpers-op08g3.ts';
import { plant } from './helpers-op08g1.ts';

const ID = 'OP08-060';
const start = (oppDon: number) => mk({ hand: [ID] }, { costArea: { active: oppDon, rested: 0 } });
const kingOf = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const run = (g: ReturnType<typeof start>) => {
  play(g, ID);
  accept(g);
  payDon(g);
};

describe('OP08-060 King', () => {
  it("[On Play] DON!! −1: with 5 DON!! on the opponent's field it gains [Rush] this turn", () => {
    const g = start(5);
    run(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 7, deck: 1 });
    expect(g.card(kingOf(g)).keywords).toContain('Rush');
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === kingOf(g))).toBe(true);
  });

  it("with 4 DON!! on the opponent's field it gains no [Rush] (the DON!! is still returned)", () => {
    const g = start(4);
    run(g);
    expect(don(g, 'p1').deck).toBe(1);
    expect(g.card(kingOf(g)).keywords).not.toContain('Rush');
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === kingOf(g))).toBe(false);
  });

  it('QA-OP08 Q16: [Rush] stays this turn when the opponent drops below 5 DON!! after the [On Play]', () => {
    const g = start(5);
    run(g);
    plant(g, 'p1', { returnDon: { n: 2, player: 'opponent' } });
    expect(don(g, 'p2')).toMatchObject({ active: 3, deck: 7 });
    expect(g.card(kingOf(g)).keywords).toContain('Rush');
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === kingOf(g))).toBe(true);
  });

  it("the opponent's given DON!! count as being on their field", () => {
    const g = mk(
      { hand: [ID] },
      { costArea: { active: 3, rested: 0 }, leader: { card: 'ST03-001', don: 2 } },
    );
    run(g);
    expect(g.card(kingOf(g)).keywords).toContain('Rush');
  });

  it('"You may": declining returns no DON!! and gives no [Rush]', () => {
    const g = start(10);
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(0);
    expect(g.card(kingOf(g)).keywords).not.toContain('Rush');
    expect(dec(g)?.kind).toBe('main');
  });

  it('a rested DON!! can be returned too: with every DON!! rested the cost is still payable', () => {
    const g = mk(
      { hand: [ID], costArea: { active: 7, rested: 0 }, donDeck: 3 },
      {
        costArea: { active: 5, rested: 0 },
      },
    );
    run(g);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 6, deck: 4 });
    expect(g.card(kingOf(g)).keywords).toContain('Rush');
  });
});
