/**
 * Review m6b-ST-10-14 R1: G1 (ST13-003 Monkey.D.Luffy, "your face-up Life cards are placed at the
 * bottom of your deck instead of being added to your hand") and an effect's "If you do".
 *
 * QA-ST13 Q4 settles the cost form: Makino's "add 1 Life card to your hand:" paid with a face-up
 * card puts it at the deck bottom, the cost is not paid and nothing happens. The effect form is the
 * same rule (a replaced action was not performed): OP08-116 Burn Bazooka (Yellow, legal under this
 * Black/Yellow Leader) "Then, you may add 1 card from the top or bottom of your Life cards to your
 * hand. If you do, add up to 1 [Shandian Warrior] type card from your hand to the top of your Life
 * cards face-up." The engine's Life-to-hand step sets `acted` whatever `moveCard` did, so the
 * "If you do" part still runs.
 */
import { describe, expect, it } from 'vitest';
import { accept, dec, hand, option, pick } from '../helpers.ts';
import { counterGame, V } from '../helpers-op08g4.ts';

const LUFFY = 'ST13-003';
const BAZOOKA = 'OP08-116';
const GENBO = 'OP06-105'; // {Shandian Warrior} vanilla, cost 3
const up = (card: string) => ({ card, faceUp: true });

const start = (life: (string | { card: string; faceUp: boolean })[]) =>
  counterGame(BAZOOKA, { leader: LUFFY, hand: [BAZOOKA, GENBO], life }, [], V.c5, 'counter');

describe('R1 G1 with "If you do" (OP08-116 Burn Bazooka under ST13-003)', () => {
  it('control: a face-down Life card reaches the hand, so the {Shandian Warrior} goes to Life face-up', () => {
    const g = start([V.c1, up(V.c2)]);
    pick(g, [g.leader('p1')]);
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toContain(V.c1);
    pick(g, [g.find('p1', 'hand', GENBO)]);
    expect(g.zone('p1', 'life')[0]).toMatchObject({ card: GENBO, faceUp: true });
  });

  it('the face-up card goes to the deck bottom instead (G1)', () => {
    const g = start([up(V.c1), V.c2]);
    pick(g, [g.leader('p1')]);
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).not.toContain(V.c1);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c1);
  });

  it.fails(
    'the face-up card was not added to the hand, so "If you do" does not run (as QA-ST13 Q4 for a cost)',
    () => {
      const g = start([up(V.c1), V.c2]);
      pick(g, [g.leader('p1')]);
      accept(g);
      option(g, 'top');
      // Nothing more is asked and the {Shandian Warrior} stays in the hand.
      expect(dec(g)?.kind).not.toBe('choose');
      expect(hand(g, 'p1')).toContain(GENBO);
      expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c2]);
    },
  );
});
