/**
 * Re-review of the m6b-ST-10-14 fixes, R2 and the OP-05 Life-to-hand watcher: a face-up Life card
 * redirected to the deck bottom (ST13-003, G1) is not "added to your hand", so OP05-107 Lieutenant
 * Spacey's [Your Turn][Once Per Turn] watcher does not fire (moveCard recurses with to 'deck').
 * The ST13-003 permanent is planted on a plain Leader, as the G1 wave tests do.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';

const SPACEY = 'OP05-107';
const perm = {
  id: 'rule',
  kind: 'permanent',
  apply: [{ faceUpLifeToDeckBottom: true }],
} as unknown as Ability;
const cost = {
  id: 'a',
  kind: 'activate',
  when: 'activateMain',
  cost: [{ lifeToHand: { from: 'top', n: 1 } }],
  effect: [],
} as unknown as Ability;
const up = (card: string) => ({ card, faceUp: true });

const mk = (life: (string | { card: string; faceUp: boolean })[]) => {
  const g = game({ leader: PLAIN_PURPLE, characters: [SPACEY], life }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, PLAIN_PURPLE, [perm, cost]);
  g.act({ type: 'activate', card: g.leader('p1'), ability: 'a' });
  return g;
};
const power = (g: ReturnType<typeof mk>) => g.power(g.find('p1', 'characters', SPACEY));

describe('R2 redirected Life card and the OP05-107 watcher', () => {
  it('control: a face-down Life card added by a cost gives +2000', () => {
    expect(power(mk([V.c2, V.c2, V.c2]))).toBe(6000);
  });

  it('a face-up card redirected to the deck bottom is not added to the hand: no +2000', () => {
    const g = mk([up(V.c2), V.c2, V.c2]);
    expect(power(g)).toBe(4000);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });
});
