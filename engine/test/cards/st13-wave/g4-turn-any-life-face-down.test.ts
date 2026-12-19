/**
 * ST-10-14 wave, G4: a cost "turn 1 of your face-up Life cards face-down", whatever its position
 * (ST13-009 Shanks, QA-ST13 Q9): `turnLifeFaceDown: { n: 1, from: 'any' }`. Planted on a vanilla;
 * every test fails with the gap reverted (the probe is validated).
 */
import { describe, expect, it } from 'vitest';
import { dec, game, hand, PLAIN_BLUE, PLAIN_PURPLE, BLUE, V } from '../helpers.ts';
import { errorsOf, main, offered, run } from '../m6b-w1/probe.ts';
import { withAbilities } from '../../../src/testing.ts';
import type { TestGame } from '../../fixtures/index.ts';

const cost = { turnLifeFaceDown: { n: 1, from: 'any' } };
const draw = { do: { draw: 1 } };
const up = (card: string) => ({ card, faceUp: true });

function mk(life: (string | { card: string; faceUp: boolean })[]): TestGame {
  const g = game({ leader: PLAIN_PURPLE, characters: [BLUE], life }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, BLUE, [main([draw as never], [cost as never])]);
  return g;
}
const faces = (g: TestGame) => g.zone('p1', 'life').map((c) => [c.card, c.faceUp]);

describe('G4 a cost: turn any 1 face-up Life card face-down', () => {
  it("validates; 'any' is refused for the face-up form", () => {
    expect(
      errorsOf({ id: 'a', kind: 'activate', when: 'activateMain', cost: [cost], effect: [draw] }),
    ).toEqual([]);
    expect(
      errorsOf({
        id: 'a',
        kind: 'activate',
        when: 'activateMain',
        cost: [{ turnLifeFaceUp: { n: 1, from: 'any' } }],
        effect: [draw],
      }),
    ).not.toEqual([]);
  });

  it('QA-ST13 Q9: with face-down, face-up, face-down Life the middle card is turned and the effect resolves', () => {
    const g = mk([V.c1, up(V.c2), V.c3]);
    run(g);
    expect(faces(g)).toEqual([
      [V.c1, false],
      [V.c2, false],
      [V.c3, false],
    ]);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with two face-up cards the player picks one', () => {
    const g = mk([up(V.c1), V.c2, up(V.c3)]);
    run(g);
    expect(dec(g)?.kind).toBe('choose');
    g.act({ type: 'pick', choice: g.find('p1', 'life', V.c3) });
    expect(faces(g)).toEqual([
      [V.c1, true],
      [V.c2, false],
      [V.c3, false],
    ]);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('with no face-up Life card the ability is not offered', () => {
    expect(offered(mk([V.c1, V.c2]))).toBe(false);
    expect(offered(mk([V.c1, up(V.c2)]))).toBe(true);
  });
});
