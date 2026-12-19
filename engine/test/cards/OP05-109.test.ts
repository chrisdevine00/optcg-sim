/** OP05-109 Pagaya: [Once Per Turn] when a [Trigger] activates, draw 2 cards and trash 2 cards from your hand. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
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
import { damageWith, KAL } from './helpers-kalgara.ts';

const ID = 'OP05-109';
const HINO = 'OP05-116'; // [Trigger] K.O. a Character by Life count; a clean stand-in
const D = [V.c1, V.c2, V.c3, V.c4, V.c5];

describe('OP05-109 Pagaya', () => {
  it('when your own [Trigger] activates, draws 2 and trashes 2 from the hand', () => {
    const g = damageWith(HINO, { characters: [ID], hand: [BLUE], deck: D }, { characters: [V.c7] });
    g.act({ type: 'trigger', activate: true });
    // Hino Bird Zap has no candidate here (their Characters cost more than their Life), so Pagaya follows at once
    // hand: BLUE + 2 drawn, then trash 2 of them
    pick(g, [g.find('p1', 'hand', BLUE), g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p1', 'trash')).toHaveLength(3); // Hino Bird Zap and the 2 trashed
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it("the opponent's [Trigger] counts too, on your own turn (Q&A OP05 Q46)", () => {
    const g = game(
      { leader: KAL, characters: [ID, V.c5], hand: [BLUE], deck: D },
      { leader: PLAIN_BLUE, life: [HINO, V.c1, V.c2] },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c5), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: true });
    none(g); // Hino Bird Zap (p2): up to 1 K.O.; p2 chooses nobody
    pick(g, [g.find('p1', 'hand', BLUE), g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('does nothing when the [Trigger] is not activated (the card just goes to the hand)', () => {
    const g = damageWith(HINO, { characters: [ID], hand: [BLUE], deck: D });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1').sort()).toEqual([BLUE, HINO].sort());
    expect(g.zone('p1', 'deck')).toHaveLength(D.length);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('[Once Per Turn]: a second [Trigger] in the same turn draws nothing more', () => {
    const g = damageWith(
      HINO,
      { characters: [ID], hand: [BLUE], deck: D, life: [HINO, HINO, V.c1] },
      { characters: [V.c7, V.c6] },
    );
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', BLUE), g.find('p1', 'hand', V.c1)]);
    const deckAfterFirst = g.zone('p1', 'deck').length;
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c6), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'main', 'p2');
    expect(g.zone('p1', 'deck')).toHaveLength(deckAfterFirst);
  });

  it('only the Pagaya on the field reacts: in the hand it does nothing', () => {
    const g = damageWith(HINO, { hand: [ID, BLUE], deck: D });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'main', 'p2');
    expect(g.zone('p1', 'deck')).toHaveLength(D.length);
  });
});
