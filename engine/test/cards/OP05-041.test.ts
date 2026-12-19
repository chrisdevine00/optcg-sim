/** OP05-041 Sakazuki (Leader). */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  BLUE,
  canPick,
  cardsIn,
  dec,
  expectDecision,
  finishBattle,
  game,
  hand,
  none,
  offeredAb,
  pick,
  PLAIN_BLUE,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-041';

describe('OP05-041 Sakazuki', () => {
  const mk = (p1: object = {}, p2: object = {}) =>
    game(
      {
        leader: ID,
        deck: [V.c1, V.c2, V.c3, V.c4, V.c5],
        costArea: { active: 5, rested: 0 },
        ...p1,
      },
      { leader: PLAIN_BLUE, characters: [V.c3, V.c1], ...p2 },
    );

  it('[Activate: Main] [Once Per Turn]: trash 1 card from your hand: draw 1 card', () => {
    const g = mk({ hand: [BLUE, V.c7] });
    activate(g, g.leader('p1'), 'draw');
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([BLUE]);
    expect(hand(g, 'p1').sort()).toEqual([V.c7, V.c1].sort());
    expect(cardsIn(g, 'p1', 'deck')).toHaveLength(4);
  });

  it('is Once Per Turn', () => {
    const g = mk({ hand: [BLUE, V.c7] });
    activate(g, g.leader('p1'), 'draw');
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(offeredAb(g, g.leader('p1'), 'draw')).toBe(false);
  });

  it('must not be offered with an empty hand (the cost cannot be paid)', () => {
    const g = mk({ hand: [] });
    expect(offeredAb(g, g.leader('p1'), 'draw')).toBe(false);
  });

  it("[When Attacking]: gives up to 1 of your opponent's Characters -1 cost during this turn", () => {
    const g = mk();
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(g.card(at(g, 'p2', 'characters', V.c3)).cost).toBe(2);
    expect(g.card(at(g, 'p2', 'characters', V.c1)).cost).toBe(1);
    finishBattle(g);
    expect(g.card(at(g, 'p2', 'characters', V.c3)).cost).toBe(2); // still this turn
    g.act({ type: 'endTurn' });
    expect(g.card(at(g, 'p2', 'characters', V.c3)).cost).toBe(3); // the turn is over
  });

  it('"up to 1": the target may be skipped, and only the opponent\'s Characters are offered', () => {
    const g = mk({ characters: [V.c2] });
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    expect(canPick(g, at(g, 'p1', 'characters', V.c2))).toBe(false);
    none(g);
    expect(g.card(at(g, 'p2', 'characters', V.c3)).cost).toBe(3);
  });

  it("[When Attacking] does not fire for a Character attack (it is the Leader's ability)", () => {
    const g = mk({ characters: [V.c2] });
    g.act({ type: 'attack', attacker: at(g, 'p1', 'characters', V.c2), target: g.leader('p2') });
    expect(dec(g)?.kind).toBe('block');
  });
});
