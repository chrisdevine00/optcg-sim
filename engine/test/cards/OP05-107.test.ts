/** OP05-107 Lieutenant Spacey ([Your Turn][Once Per Turn] Life card added to your hand: +2000). */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { endCounter, game, passBlock, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'OP05-107';
const TRIGGER_TO_HAND = 'OP12-113'; // [Trigger] ... and add this card to your hand
const act = (effect: unknown[], cost?: unknown[]) =>
  ({
    id: 'a',
    kind: 'activate',
    when: 'activateMain',
    ...(cost ? { cost } : {}),
    effect,
  }) as unknown as Ability;
const mk = (ab: Ability, life: string[] = [V.c2, V.c2, V.c2]) => {
  const g = game({ leader: PLAIN_PURPLE, characters: [ID], life }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, PLAIN_PURPLE, [ab]);
  return g;
};
type G = ReturnType<typeof mk>;
const use = (g: G) => g.act({ type: 'activate', card: g.leader('p1'), ability: 'a' });
const pw = (g: G) => g.power(g.find('p1', 'characters', ID));
const selfDamage = act([{ do: { damage: { player: 'you', n: 1 } } }]);

describe('OP05-107 Lieutenant Spacey', () => {
  it('a Life card added to your hand by damage on your turn: +2000', () => {
    const g = mk(selfDamage);
    use(g);
    g.act({ type: 'trigger', activate: false });
    expect(pw(g)).toBe(6000);
  });

  it('a Life card added to your hand by your own cost: +2000', () => {
    const g = mk(act([], [{ lifeToHand: { from: 'top', n: 1 } }]));
    use(g);
    expect(pw(g)).toBe(6000);
  });

  it('[Once Per Turn]: a second one that turn gives nothing more', () => {
    const g = mk(act([], [{ lifeToHand: { from: 'top', n: 1 } }]));
    use(g);
    use(g);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    expect(pw(g)).toBe(6000);
  });

  it('a Life card trashed does not count', () => {
    const g = mk(act([], [{ trashLife: 1 }]));
    use(g);
    expect(pw(g)).toBe(4000);
  });

  it('QA-OP05 Q45: a [Trigger] card that adds itself to your hand does not count', () => {
    const g = mk(selfDamage, [TRIGGER_TO_HAND, V.c2]);
    use(g);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([TRIGGER_TO_HAND]);
    expect(pw(g)).toBe(4000);
  });

  it("[Your Turn]: damage on your opponent's turn does not count", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(pw(g)).toBe(4000);
  });
});
