/**
 * Bandai's official OP05 Q&A (qa_op05.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_op05.json.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import {
  dec,
  endCounter,
  expectDecision,
  game,
  passBlock,
  PLAIN_BLUE,
  PURPLE,
  V,
} from '../cards/helpers.ts';
import { ENEL } from '../cards/helpers-robin.ts';

/** p2 (turn 4) attacks p1's Enel Leader, whose only Life card is `lifeCard`. Stops at the Trigger. */
const hit = (lifeCard: string, handCards: string[], attacker: string = V.c7) => {
  const g = game(
    { leader: ENEL, life: [lifeCard], hand: handCards, deck: [PURPLE, PURPLE, PURPLE, PURPLE] },
    { leader: PLAIN_BLUE, characters: [attacker] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', attacker), target: g.leader('p1') });
  passBlock(g);
  endCounter(g);
  return g;
};

/** Answer every pending decision of p1 with its first option until p2 is back in the Main Phase. */
const settle = (g: ReturnType<typeof hit>) => {
  for (let i = 0; i < 20; i++) {
    const d = dec(g);
    if (!d || (d.kind === 'main' && d.player === 'p2')) return;
    if (d.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    else if (d.kind === 'optional') g.act({ type: 'optional', accept: true });
    else if (d.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    else if (d.kind === 'choose' && d.options?.length)
      g.act({ type: 'pick', choice: { option: d.options[0]!.id } });
    else if (d.kind === 'choose')
      g.act(g.legal().find((a) => a.type === 'pick') ?? { type: 'done' });
    else throw new Error(`stuck at ${JSON.stringify(d)}`);
  }
};

describe('OP05-098 Enel', () => {
  it("Q38: after the Life card's [Trigger] raised Life from 0 to 1 (OP03-118), Enel's effect still activates", () => {
    // OP03-118 Ikoku Sovereignty is not scripted: its [Trigger] is planted,
    // "You may trash 2 cards from your hand: add up to 1 card from the top of your deck to Life".
    const IKOKU = 'OP03-118';
    const g = hit(IKOKU, [V.c1, V.c2, V.c3]);
    g.state = withAbilities(g.state, IKOKU, [
      {
        id: 'trigger',
        kind: 'trigger',
        cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 2 } } }],
        costOptional: true,
        effect: [
          {
            do: {
              move: {
                what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
                to: { zone: 'life', position: 'top' },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    settle(g);
    // Life: 0 -> 1 by the Trigger -> 2 by Enel; the damaged card is in the trash.
    expect(g.life('p1')).toBe(2);
    expect(
      g.eventsOfType('EffectActivated').some((e) => JSON.stringify(e).includes('OP05-098')),
    ).toBe(true);
  });

  // ENGINE GAP: after the Trigger plays Shura, the engine resolves Enel's effect first and Shura's
  // [On Play] second without giving the player an `order` decision (the first decision is Enel's
  // "trash 1 card from your hand"). The ruling says the player chooses the order.
  it.fails(
    "Q39: when the Life card is OP05-106 Shura played by its [Trigger], you order Enel's effect and Shura's [On Play]",
    () => {
      // OP05-106 Shura is not scripted: its text is planted ([Trigger] play this card; the [On Play]
      // is a stand-in that draws 1).
      const SHURA = 'OP05-106';
      const g = hit(SHURA, [V.c1]);
      g.state = withAbilities(g.state, SHURA, [
        {
          id: 'trigger',
          kind: 'trigger',
          effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
        } as unknown as Ability,
        {
          id: 'on-play',
          kind: 'auto',
          when: ['onPlay'],
          effect: [{ do: { draw: 1 } }],
        } as unknown as Ability,
      ]);
      expectDecision(g, 'trigger', 'p1');
      g.act({ type: 'trigger', activate: true });
      const d = expectDecision(g, 'order', 'p1');
      const labels = JSON.stringify(d.options);
      expect(labels).toContain('Enel');
      expect(labels).toContain('Shura');
      expect(d.options).toHaveLength(2);
      // Either order is legal.
      expect(g.legal().filter((a) => a.type === 'order')).toHaveLength(2);
    },
  );

  it('Q40: against Double Attack with 1 Life both damage points are dealt first; Enel adds a Life card only after the Damage Step', () => {
    // ST22-003 Edward.Newgate has a printed [Double Attack].
    const g = hit(V.c3, [V.c1, V.c2], 'ST22-003');
    settle(g);
    expect(g.eventsOfType('GameEnded')).toHaveLength(0);
    expect(g.life('p1')).toBe(1);
  });
});
