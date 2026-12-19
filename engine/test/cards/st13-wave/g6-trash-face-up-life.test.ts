/**
 * ST-10-14 wave, G6: "trash all of your face-up Life cards" (ST13-002 Portgas.D.Ace's [End of Your
 * Turn]): the action `trashLife: { faceUp: 'all' }`. Planted on a vanilla; every test fails with
 * the gap reverted (the probe is validated).
 */
import { describe, expect, it } from 'vitest';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, BLUE, trash, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import type { TestGame } from '../../fixtures/index.ts';

const end = {
  id: 'e',
  kind: 'auto',
  when: ['endOfYourTurn'],
  effect: [{ do: { trashLife: { faceUp: 'all' } } }],
} as unknown as Ability;
const trig = { id: 't', kind: 'trigger', effect: [{ do: { draw: 1 } }] } as unknown as Ability;
const up = (card: string) => ({ card, faceUp: true });

function mk(life: (string | { card: string; faceUp: boolean })[]): TestGame {
  expectValid([end]);
  const g = game({ leader: PLAIN_PURPLE, characters: [BLUE], life }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, BLUE, [end]);
  g.state = withAbilities(g.state, V.c1, [trig]);
  return g;
}
const lifeOf = (g: TestGame) => g.zone('p1', 'life').map((c) => [c.card, c.faceUp]);

describe('G6 trash all of your face-up Life cards', () => {
  it("validates; refuses anything but { faceUp: 'all' }", () => {
    expect(errorsOf(end)).toEqual([]);
    for (const bad of [{ faceUp: 1 }, { faceDown: 'all' }, 'all'])
      expect(
        errorsOf({ ...end, effect: [{ do: { trashLife: bad } }] } as unknown as Ability),
      ).not.toEqual([]);
  });

  it('QA-ST13 Q2: face-up, face-down, face-up: both face-up cards are trashed at the end of the turn, the face-down one stays; no [Trigger]', () => {
    const g = mk([up(V.c1), V.c2, up(V.c3)]);
    g.act({ type: 'endTurn' });
    while (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: true });
    expect(trash(g, 'p1').sort()).toEqual([V.c1, V.c3].sort());
    expect(lifeOf(g)).toEqual([[V.c2, false]]);
    expect(dec(g)?.kind).not.toBe('trigger');
  });

  it('with none face-up nothing happens', () => {
    const g = mk([V.c1, V.c2]);
    g.act({ type: 'endTurn' });
    while (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: true });
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(2);
  });
});
