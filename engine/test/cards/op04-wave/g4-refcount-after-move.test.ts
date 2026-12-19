/**
 * OP-04 wave, G4: "Return all cards in your hand to your deck and shuffle your deck. Then, draw
 * cards equal to the number you returned to your deck" (OP04-048 Sasaki). No engine change: a card
 * keeps its instance id unless it leaves the field (CR 3-1-6, `moveCard`), so a pickless `move`
 * from a hand or trash with `bind` still names the moved cards in the deck, and `{ refCount }`
 * after the move is the number moved. A card moved off the field gets a new id, so the same read
 * after a field move counts 0: the trap the `refCount` doc comment names. These tests pin both.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, times, V } from '../helpers.ts';
import { expectValid } from '../m6b-w1/probe.ts';

const returnAndDraw = (from: 'hand' | 'trash' | 'characters') =>
  ({
    id: 'm',
    kind: 'activate',
    when: 'activateMain',
    effect: [
      {
        do: {
          move: {
            what: { from, owner: 'you', bind: 'returned' },
            to:
              from === 'characters'
                ? { zone: 'deck', position: 'bottom' }
                : { zone: 'deck', position: 'shuffle' },
          },
        },
      },
      { do: { draw: { refCount: 'returned' } } },
    ],
  }) as unknown as Ability;

const mk = (from: 'hand' | 'trash' | 'characters') => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      hand: [V.c1, V.c2, V.c3],
      trash: [V.c4, V.c5],
      characters: [V.c6],
      deck: times(10, V.c7),
    },
    { leader: PLAIN_BLUE },
  );
  g.state = withAbilities(g.state, PLAIN_PURPLE, [returnAndDraw(from)]);
  return g;
};
const activate = (g: ReturnType<typeof mk>) =>
  g.act({ type: 'activate', card: g.leader('p1'), ability: 'm' });

describe('G4 the number a move took, read after the move', () => {
  it('validates', () => {
    expectValid([returnAndDraw('hand')]);
  });

  it('3 cards from the hand into the deck: 3 drawn', () => {
    const g = mk('hand');
    activate(g);
    expect(g.zone('p1', 'hand')).toHaveLength(3);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('2 cards from the trash into the deck: 2 drawn', () => {
    const g = mk('trash');
    activate(g);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(g.zone('p1', 'hand')).toHaveLength(5);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('the trap: a card moved off the field has a new id, so the count after it is 0', () => {
    const g = mk('characters');
    activate(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand')).toHaveLength(3);
    expect(g.zone('p1', 'deck')).toHaveLength(11);
  });
});
