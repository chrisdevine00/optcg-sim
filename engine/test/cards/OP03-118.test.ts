/** OP03-118 Ikoku Sovereignty. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  endCounter,
  expectDecision,
  game,
  hand,
  none,
  passBlock,
  pick,
  PLAIN_BLUE,
  V,
} from './helpers.ts';
import { ca, counterStep, RED_LEADER, triggerGame, useCounter, zoneIds } from './helpers-op03g5.ts';
import { withAbilities } from '../../src/testing.ts';
import type { Ability } from '../../../cards/src/dsl.ts';

const ID = 'OP03-118';
const start = () =>
  counterStep(
    { leader: RED_LEADER, hand: [ID], characters: [V.c3], costArea: ca(2) },
    {},
    V.c7, // 9000 power
  );

/** p2 attacks with a [Double Attack] Character; p1's first Life card is [Ikoku Sovereignty]. */
function doubleAttackGame() {
  const g = game(
    { leader: RED_LEADER, hand: [V.c1, V.c2], deck: [V.c4, V.c5], life: [ID, V.c3] },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.state = withAbilities(g.state, V.c7, [
    {
      id: 'da',
      kind: 'permanent',
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Double Attack' } }],
    } as Ability,
  ]);
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  passBlock(g);
  endCounter(g);
  expectDecision(g, 'trigger', 'p1');
  return g;
}

describe('OP03-118 Ikoku Sovereignty', () => {
  it('[Counter] +5000 power to your Leader during this battle', () => {
    const g = start();
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(10000);
    endCounter(g);
    expect(g.life('p1')).toBe(3); // 10000 stops the 9000 attacker
    expect(g.power(g.leader('p1'))).toBe(5000); // the battle is over
  });

  it('[Counter] can give the +5000 to a Character instead', () => {
    const g = start();
    useCounter(g, ID);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(10000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Counter] "up to 1": the Event may give nothing', () => {
    const g = start();
    useCounter(g, ID);
    none(g);
    endCounter(g);
    if (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(2); // 9000 beats the 5000 Leader
  });

  it('[Trigger] trash 2 cards from your hand: add the top deck card to the top of your Life', () => {
    const g = triggerGame(ID, { hand: [V.c1, V.c2], deck: [V.c4, V.c5] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    accept(g);
    expect(zoneIds(g, 'p1', 'trash')).toEqual(expect.arrayContaining([V.c1, V.c2, ID]));
    expect(zoneIds(g, 'p1', 'life')[0]).toBe(V.c4);
    expect(zoneIds(g, 'p1', 'life')).toHaveLength(2);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('[Trigger] needs 2 cards: with 1 card in hand it cannot be activated', () => {
    const g = triggerGame(ID, { hand: [V.c1] });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([V.c1, ID]);
  });

  it('QA-OP03 Q47: the [Trigger] resolves between the two points of a Double Attack, so the added card is there for the second damage', () => {
    const g = doubleAttackGame();
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    accept(g);
    if (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    // the added card (V.c4) was on top when the second damage was processed: it was taken
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c3]);
    expect(zoneIds(g, 'p1', 'hand')).toEqual([V.c4]);
  });
});
