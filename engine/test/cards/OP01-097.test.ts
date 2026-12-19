/** OP01-097 Queen. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, none, payDon, pick, play, V } from './helpers.ts';
import { canPick, dn, mk } from './helpers-op06g3.ts';

const ID = 'OP01-097';
const start = (active = 10) =>
  mk({ hand: [ID], costArea: dn(active) }, { characters: [V.c3, V.c1] });

describe('OP01-097 Queen', () => {
  it('[On Play] DON!! -1: gains [Rush] this turn and gives an opposing Character -2000', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(1);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000 - 2000);
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(3000);
  });

  it('with [Rush] it can attack the turn it is played', () => {
    const g = start();
    const q = play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(g.isLegal({ type: 'attack', attacker: q, target: g.leader('p2'), player: 'p1' })).toBe(
      true,
    );
  });

  it('"up to 1": may choose no Character; the Rush is still gained', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('only Characters are targets: not the Leader, not your own Characters', () => {
    const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c3] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
  });

  it('declining the DON!! -1 gives no [Rush] and no -2000, and returns no DON!!', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(0);
    expectDecision(g, 'main', 'p1');
  });
});
