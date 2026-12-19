/** OP08-105 Jewelry Bonney. */
import { describe, expect, it } from 'vitest';
import {
  endCounter,
  expectDecision,
  option,
  hand,
  passBlock,
  pick,
  takeDamage,
  trash,
  V,
} from './helpers.ts';
import { attackLeader, finishBattle, mk, plant } from './helpers-op08g1.ts';

const ID = 'OP08-105';
const deck = [V.c2, V.c3, V.c5, V.c6, V.c7];
const start = (don = 1) =>
  mk(
    { characters: [{ card: ID, don }, V.c4, V.c5], deck, costArea: { active: 9, rested: 0 } },
    { life: [V.c1, V.c1, V.c1, V.c1] },
  );
/** The V.c4 Character hits the opposing Leader; the opponent does not block or counter. */
const hit = (g: ReturnType<typeof start>, who: string = V.c4) => {
  attackLeader(g, g.find('p1', 'characters', who));
  passBlock(g);
  endCounter(g);
  takeDamage(g);
};

describe('OP08-105 Jewelry Bonney', () => {
  it('[DON!! x1] [Your Turn] [Once Per Turn]: when your opponent loses a Life card to damage, draws 2 and trashes 1', () => {
    const g = start();
    hit(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  it('QA-OP08 Q23: also when an effect removes the Life card (trashing it, no damage)', () => {
    const g = start();
    plant(g, 'p1', {
      move: {
        what: { from: 'lifeTop', owner: 'opponent', pick: { exactly: 1 } },
        to: { zone: 'trash' },
      },
    });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it("QA-OP08 Q26: looking at the opponent's Life, the cards staying in it, does not fire", () => {
    const g = start();
    plant(g, 'p1', { lookAtLife: { owner: 'opponent', n: 1, place: 'topOrBottom' } });
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p2', 'life')).toHaveLength(4);
  });

  it("QA-OP08 Q27: a Life card added to the opponent's hand and then another added to their Life: the removal still draws 2 and trashes 1", () => {
    const g = start();
    plant(g, 'p1', {
      move: {
        what: { from: 'lifeTop', owner: 'opponent', pick: { exactly: 1 } },
        to: { zone: 'hand' },
      },
    });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  it('QA-OP08 Q29: a damaged Life card with [Trigger]: the opponent chooses to activate it first, then Bonney draws 2 and trashes 1', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }, V.c4], deck, costArea: { active: 9, rested: 0 } },
      { life: [ID, V.c1, V.c1], deck },
    );
    attackLeader(g, g.find('p1', 'characters', V.c4));
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('once per turn: a second removal in the same turn draws nothing', () => {
    const g = start();
    hit(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    finishBattle(g);
    hit(g, V.c5);
    finishBattle(g);
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it('needs a DON!! card given to Bonney', () => {
    const g = start(0);
    hit(g);
    finishBattle(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  it('does not fire when your own Life card is removed', () => {
    const g = start();
    plant(g, 'p1', {
      move: {
        what: { from: 'lifeTop', owner: 'you', pick: { exactly: 1 } },
        to: { zone: 'trash' },
      },
    });
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger]: draws 2 cards and trashes 1 card from your hand', () => {
    const g = mk(
      { life: [ID, V.c1, V.c1], deck },
      { characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(trash(g, 'p1').sort()).toEqual([V.c2, ID].sort());
  });
});
