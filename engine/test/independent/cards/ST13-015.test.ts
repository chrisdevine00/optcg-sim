/**
 * ST13-015 Monkey.D.Luffy (cost 5, 6000, Counter +1000).
 * "[Activate: Main][Once Per Turn] This Character gains +2000 power until the start of your next
 * turn. Then, if you have 1 or more Life cards, draw 1 card and trash 1 card from the top of your
 * Life cards."
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { at, deck, endTurn, hand, kind, pos, trash, VN } from './helpers-st37-38.ts';
import { activateMain, lifeOf, power, settle, up } from './helpers-st10-14-ind-g3.ts';

const ME = 'ST13-015';
const A = 'OP01-012';
const B = 'OP01-023';
const C = 'OP01-018';

function setup(life: (string | { card: string; faceUp: boolean })[], extra: string[] = []) {
  return pos({ characters: [ME, ...extra], life, deck: [VN.c1, VN.c2, VN.c3, VN.c4] });
}
const me = (g: ReturnType<typeof setup>) => at(g, 'p1', 'characters', ME);
function use(g: ReturnType<typeof setup>) {
  activateMain(g, me(g));
  settle(g, true);
}

describe('ST13-015 Monkey.D.Luffy', () => {
  it('gains +2000 power (6000 becomes 8000)', () => {
    const g = setup([A, B, C]);
    use(g);
    expect(power(g, me(g))).toBe(8000);
  });

  it('with Life: draws 1 card and trashes the top Life card', () => {
    const g = setup([A, B, C]);
    use(g);
    expect(hand(g)).toEqual([VN.c1]);
    expect(deck(g)).toHaveLength(3);
    expect(lifeOf(g).map(([c]) => c)).toEqual([B, C]);
    expect(trash(g)).toEqual([A]);
  });

  it('a face-up top Life card is trashed too, and its face is not turned up elsewhere', () => {
    const g = setup([up(A), B, C]);
    use(g);
    expect(trash(g)).toEqual([A]);
    expect(lifeOf(g)).toEqual([
      [B, false],
      [C, false],
    ]);
  });

  it('the Life card goes to the trash, not to the hand (only 1 card drawn)', () => {
    const g = setup([A, B, C]);
    use(g);
    expect(hand(g)).not.toContain(A);
    expect(hand(g)).toHaveLength(1);
  });

  it('with exactly 1 Life card: draws and trashes it, leaving 0 Life without losing the game', () => {
    const g = setup([A]);
    use(g);
    expect(lifeOf(g)).toEqual([]);
    expect(trash(g)).toEqual([A]);
    expect(hand(g)).toHaveLength(1);
    expect(queries.result(g.state)).toBeNull();
    expect(kind(g)).toBe('main');
  });

  it('with 0 Life cards: still gains +2000 but draws nothing and trashes nothing', () => {
    const g = setup([]);
    use(g);
    expect(power(g, me(g))).toBe(8000);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([]);
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = setup([A, B, C]);
    use(g);
    expect(g.legal().some((a) => a.type === 'activate' && a.card === me(g))).toBe(false);
    expect(power(g, me(g))).toBe(8000);
  });

  it('+2000 lasts through the opponent turn and ends when my next turn starts', () => {
    const g = setup([A, B, C]);
    use(g);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(power(g, me(g))).toBe(8000);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(power(g, me(g))).toBe(6000);
  });

  it('only this Character gains the power, not the others or the Leader', () => {
    const g = setup([A, B, C], [VN.c5]);
    use(g);
    expect(power(g, at(g, 'p1', 'characters', VN.c5))).toBe(7000);
    expect(power(g, g.leader('p1'))).toBe(5000);
  });

  it('the Life card trashed is the top one: with distinct cards, the other two stay in order', () => {
    const g = setup([C, A, B]);
    use(g);
    expect(lifeOf(g).map(([c]) => c)).toEqual([A, B]);
    expect(trash(g)).toEqual([C]);
  });
});
