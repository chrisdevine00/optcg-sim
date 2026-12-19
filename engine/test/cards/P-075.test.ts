/** P-075 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  dec,
  expectDecision,
  game,
  hand,
  PLAIN_BLUE,
  pick,
  play,
  trash,
  times,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w5c1.ts';

const ID = 'P-075';
/** OP05-044 is a vanilla cost 8 Character. */
const EIGHT = 'OP05-044';

describe('P-075 Monkey.D.Luffy', () => {
  describe('[On Play] give up to 1 rested DON!! card to your Leader or 1 of your Characters', () => {
    const start = () =>
      game(
        {
          leader: PLAIN_BLUE,
          hand: [ID],
          characters: [V.c1],
          costArea: { active: 7, rested: 2 },
        },
        { leader: PLAIN_BLUE },
      );

    it('gives a rested DON!! to the Leader', () => {
      const g = start();
      play(g, ID);
      expectDecision(g, 'choose', 'p1');
      pick(g, [g.leader('p1')]);
      expect(g.card(g.leader('p1')).don).toBe(1);
    });

    it('may give it to a Character instead (Luffy himself included), not to the opponent', () => {
      const g = start();
      play(g, ID);
      expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
      expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
      expect(canPick(g, g.leader('p2'))).toBe(false);
      pick(g, [g.find('p1', 'characters', V.c1)]);
      expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
    });
  });

  describe('[When Attacking] if you have a Character with a cost of 8 or more, draw 1 and trash 1 card from your hand', () => {
    const start = (chars: string[], handCards: string[] = [BLUE, V.c1]) =>
      game(
        {
          leader: PLAIN_BLUE,
          characters: [ID, ...chars],
          hand: handCards,
          deck: [V.c4, ...times(5, BLUE)],
        },
        { leader: PLAIN_BLUE },
      );
    const attack = (g: ReturnType<typeof start>) =>
      g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });

    it('with another cost 8 Character: draws 1, then trashes exactly 1 (the drawn card may be chosen)', () => {
      const g = start([EIGHT]);
      attack(g);
      expect(hand(g, 'p1')).toHaveLength(3);
      expectDecision(g, 'choose', 'p1');
      pick(g, [g.find('p1', 'hand', V.c4)]);
      expect(hand(g, 'p1')).toEqual([BLUE, V.c1]);
      expect(trash(g, 'p1')).toEqual([V.c4]);
    });

    it('without a cost 8 Character (Luffy is cost 7) nothing happens', () => {
      const g = start([V.c7]);
      attack(g);
      expect(hand(g, 'p1')).toHaveLength(2);
      expect(g.zone('p1', 'deck')).toHaveLength(6);
      expect(dec(g)?.kind).toBe('block');
    });

    it("only your own Characters count: an opponent's cost 8 Character does not", () => {
      const g = game(
        { leader: PLAIN_BLUE, characters: [ID], hand: [BLUE], deck: [V.c4, ...times(5, BLUE)] },
        { leader: PLAIN_BLUE, characters: [EIGHT] },
      );
      attack(g);
      expect(hand(g, 'p1')).toHaveLength(1);
      expect(g.zone('p1', 'deck')).toHaveLength(6);
    });

    it('draw and trash are mandatory together: the hand ends with the same size', () => {
      const g = start([EIGHT], [BLUE]);
      attack(g);
      pick(g, [g.find('p1', 'hand', BLUE)]);
      expect(hand(g, 'p1')).toEqual([V.c4]);
    });
  });
});
