/** OP03-047 Zeff. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  expectDecision,
  game,
  hand,
  payDon,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  times,
  V,
} from './helpers.ts';
import { pickable } from './helpers-w3s.ts';

const ID = 'OP03-047'; // cost 5, 6000
const onBoard = (don: number) =>
  game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, don }], deck: times(10, V.c1) },
    { leader: PLAIN_BLUE },
  );
const fromHand = () =>
  game(
    {
      leader: PLAIN_PURPLE,
      hand: [ID],
      characters: [V.c2],
      deck: times(10, V.c1),
      costArea: { active: 5, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [V.c3, V.c4] },
  );
const attack = (g: ReturnType<typeof onBoard>) => {
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};

describe('OP03-047 Zeff', () => {
  it('QA-OP03 Q23: [DON!! x1] its attack deals damage: trash 7 before the [Trigger] decision', () => {
    const g = onBoard(1);
    attack(g);
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    expectDecision(g, 'trigger', 'p2');
  });

  it('with no DON!! given the damage effect does not activate', () => {
    const g = onBoard(0);
    attack(g);
    expectDecision(g, 'trigger', 'p2');
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it("QA-OP03 Q22: [On Play] returns an opponent's cost 3 and may decline the deck trash", () => {
    const g = fromHand();
    play(g, ID);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    decline(g);
    expect(hand(g, 'p2')).toEqual([V.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('[On Play]: a cost 4 is not eligible; your own Character is (R17); then trash 2', () => {
    const g = fromHand();
    play(g, ID);
    payDon(g);
    expect(pickable(g)).not.toContain(g.find('p2', 'characters', V.c4));
    pick(g, [g.find('p1', 'characters', V.c2)]);
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
  });

  it('[On Play]: returning nothing still offers the deck trash', () => {
    const g = fromHand();
    play(g, ID);
    payDon(g);
    expectDecision(g, 'choose', 'p1');
    g.act({ type: 'done' });
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
