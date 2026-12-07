/**
 * Bandai's official OP06 Q&A (qa_op06.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_op06.json.
 */
import { describe, expect, it } from 'vitest';
import { project } from '@optcg/engine';
import {
  accept,
  BLUE,
  expectDecision,
  game,
  hand,
  option,
  pick,
  play,
  PLAIN_BLUE,
  V,
} from '../cards/helpers.ts';
import { damageGame, HANCOCK } from '../cards/helpers-hancock-rosi.ts';

describe('OP06-058 Gravity Blade Raging Tiger', () => {
  const start = () => {
    const g = game(
      { leader: HANCOCK, hand: ['OP06-058'], costArea: { active: 7, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c6, V.c5] },
    );
    play(g, 'OP06-058');
    pick(g, [g.find('p2', 'characters', V.c6), g.find('p2', 'characters', V.c5)]);
    return g;
  };

  it('Q27: the owner of the two Characters (not the player of the Event) chooses the order they go to the bottom', () => {
    const g = start();
    expectDecision(g, 'order', 'p2');
  });

  it('Q28: the player of the Event is not told the order: the cards at the bottom of the opponent deck stay hidden', () => {
    const g = start();
    g.act(g.legal().find((a) => a.type === 'order')!);
    const deck = project(g.state, 'p1').zones.p2.deck;
    expect(deck.slice(-2).map((c) => c.card)).toEqual([null, null]);
  });
});

describe('OP06-106 Kouzuki Hiyori', () => {
  it('Q50: the card added from hand to Life is placed face-down and is not shown to the opponent', () => {
    const g = game(
      {
        leader: HANCOCK,
        hand: ['OP06-106', BLUE],
        life: [V.c1, V.c2],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP06-106');
    accept(g);
    option(g, 'top');
    pick(g, [g.find('p1', 'hand', BLUE)]);
    const top = g.zone('p1', 'life')[0]!;
    expect(top.card).toBe(BLUE);
    expect(top.faceUp).toBe(false);
    expect(project(g.state, 'p2').zones.p1.life[0]!.card).toBeNull();
  });
});

describe("OP06-115 You're the One Who Should Disappear.", () => {
  it('Q54: with 0 Life and no card in hand the [Trigger] can still add the top card of the deck to Life', () => {
    const g = damageGame('OP06-115', {
      leader: HANCOCK,
      life: ['OP06-115'],
      hand: [],
      deck: [V.c1, V.c2],
    });
    g.act({ type: 'trigger', activate: true });
    accept(g);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
