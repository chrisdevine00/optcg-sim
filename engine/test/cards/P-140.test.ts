/** P-140 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, option, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-prestg2.ts';

const ID = 'P-140';
const start = () => mk({ hand: [ID], characters: [V.c3], costArea: { active: 9, rested: 0 } });

describe('P-140 Monkey.D.Luffy', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play]: gives up to 2 rested DON!! cards to your Leader', () => {
    const g = start();
    play(g, ID);
    option(g, '2');
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(2);
    expect(don(g, 'p1')).toMatchObject({ given: 2 });
  });

  it('...or to 1 of your Characters, both DON!! to the same card', () => {
    const g = start();
    play(g, ID);
    option(g, '2');
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.card(g.find('p1', 'characters', V.c3)).don).toBe(2);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('"up to 2": may give just 1', () => {
    const g = start();
    play(g, ID);
    option(g, '1');
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('only rested DON!! are given: with 7 active left after paying 7 nothing extra is taken', () => {
    const g = mk({ hand: [ID], costArea: { active: 9, rested: 0 } });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    option(g, '2');
    pick(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 5, given: 2 });
  });
});
