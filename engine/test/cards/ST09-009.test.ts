/** ST09-009 Fugetsu Omusubi. */
import { describe, expect, it } from 'vitest';
import { acceptTrigger, canPick, none, pick, trigGame, V } from './helpers-st0109g6.ts';
import { addCost } from './helpers-a09g4.ts';
import { endCounter, game, hand, passBlock, PLAIN_BLUE, PLAIN_PURPLE } from './helpers.ts';

const ID = 'ST09-009';
const oppChars = (g: ReturnType<typeof trigGame>) => g.zone('p2', 'characters').map((c) => c.card);

describe('ST09-009 Fugetsu Omusubi', () => {
  it('[Trigger] K.O. up to 1 opposing Character with a cost of 1 or less and add this card to your hand', () => {
    const g = trigGame(ID, {}, { characters: [V.c7, V.c1, V.c2] });
    acceptTrigger(g);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(oppChars(g)).toEqual([V.c7, V.c2]);
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('QA-ST09 Q4: the card is added to the hand (the Trigger is activated, it cannot be left in Life or trashed)', () => {
    const g = trigGame(ID, {}, { characters: [V.c7] });
    acceptTrigger(g);
    // No Character has a cost of 1 or less: nothing to K.O., and the card still goes to the hand.
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(oppChars(g)).toEqual([V.c7]);
  });

  it('"up to 1": may K.O. nobody and the card still goes to the hand', () => {
    const g = trigGame(ID, {}, { characters: [V.c7, V.c1] });
    acceptTrigger(g);
    none(g);
    expect(oppChars(g)).toEqual([V.c7, V.c1]);
    expect(hand(g, 'p1')).toEqual([ID]);
  });

  it('reads the current cost: a cost 2 Character lowered to 1 is a target', () => {
    const g = game(
      { leader: PLAIN_PURPLE, life: [ID, V.c1] },
      { leader: PLAIN_BLUE, characters: [V.c7, V.c2] },
      { turn: 4, activePlayer: 'p2' },
    );
    addCost(g, 'p2', V.c2, -1);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    acceptTrigger(g);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(oppChars(g)).toEqual([V.c7]);
  });

  it("the [Trigger] may be declined: the card goes to the hand and nobody is K.O.'d", () => {
    const g = trigGame(ID, {}, { characters: [V.c7, V.c1] });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
    expect(oppChars(g)).toEqual([V.c7, V.c1]);
  });
});
