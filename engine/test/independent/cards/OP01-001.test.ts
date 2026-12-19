/**
 * OP01-001 Roronoa Zoro (Leader, Red, 5000, 5 Life, {Straw Hat Crew}/{Supernovas}).
 * "[DON!! x1] [Your Turn] All of your Characters gain +1000 power."
 * Q&A (ledger Q1): a Character played after giving the Leader 1 DON!! also gains +1000.
 */
import { describe, expect, it } from 'vitest';
import { act, myTurn, SG, side, theirTurn } from './helpers-op01-ind-g1.ts';

const Z = 'OP01-001';

function game(leaderDon: number, chars: (string | object)[] = [SG.red3], hand: string[] = []) {
  return myTurn(
    side({ card: Z, don: leaderDon } as never, SG.red1, {
      characters: chars as never,
      hand,
      costArea: { active: 5, rested: 0 },
    }),
    side(SG.blueLeader, SG.blue1, { characters: [SG.blue3] }),
  );
}

describe('OP01-001 Zoro (Leader): [DON!! x1] [Your Turn] all my Characters +1000', () => {
  it('with 1 DON!! on the Leader on my turn a Character (5000) has 6000', () => {
    const g = game(1);
    expect(g.power(g.find('p1', 'characters', SG.red3))).toBe(6000);
  });

  it('without DON!! on the Leader there is no bonus', () => {
    const g = game(0);
    expect(g.power(g.find('p1', 'characters', SG.red3))).toBe(5000);
  });

  it('DON!! on a Character instead of the Leader does not turn it on (only +1000 from that DON!!)', () => {
    const g = game(0, [{ card: SG.red3, don: 1 }, SG.red1]);
    expect(g.power(g.find('p1', 'characters', SG.red3))).toBe(6000); // 5000 + 1 DON!! only
    expect(g.power(g.find('p1', 'characters', SG.red1))).toBe(3000);
  });

  it('2 DON!! on the Leader still gives +1000 (it does not stack)', () => {
    const g = game(2);
    expect(g.power(g.find('p1', 'characters', SG.red3))).toBe(6000);
  });

  it('it affects every Character, rested ones too', () => {
    const g = game(1, [SG.red3, { card: SG.red1, rested: true }, SG.red4]);
    expect(g.power(g.find('p1', 'characters', SG.red3))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', SG.red1))).toBe(4000);
    expect(g.power(g.find('p1', 'characters', SG.red4))).toBe(7000);
  });

  it('it does not boost the Leader itself (only its DON!! does)', () => {
    const g = game(1);
    expect(g.power(g.leader('p1'))).toBe(6000); // 5000 + 1 DON!!, nothing from the effect
  });

  it('it does not boost the opponent’s Characters', () => {
    const g = game(1);
    expect(g.power(g.find('p2', 'characters', SG.blue3))).toBe(5000);
  });

  it('Q1: a Character played after the DON!! was given also gains +1000', () => {
    const g = game(0, [], [SG.red3]);
    act(g, { type: 'giveDon', target: g.leader('p1') });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', SG.red3) });
    while (g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.power(g.find('p1', 'characters', SG.red3))).toBe(6000);
  });

  it('it is [Your Turn] only: on the opponent’s turn there is no bonus', () => {
    const g = theirTurn(
      side({ card: Z, don: 1 } as never, SG.red1, { characters: [SG.red3] }),
      side(SG.blueLeader, SG.blue1),
    );
    expect(g.power(g.find('p1', 'characters', SG.red3))).toBe(5000);
  });
});
