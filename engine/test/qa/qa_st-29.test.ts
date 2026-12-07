/**
 * Bandai's official ST29 Q&A (qa_st-29.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_st-29.json.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import {
  accept,
  payDon,
  BLUE,
  dec,
  expectDecision,
  game,
  passBlock,
  PLAIN_BLUE,
  V,
} from '../cards/helpers.ts';
import { cardsIn, mk, plantOpponentEffect } from '../cards/helpers-st29old.ts';
import { EGG4 } from '../cards/helpers-st29old.ts';

describe('ST29-008 Nami', () => {
  it('Q2: with the top Life card already face-up, no Life card can be turned face-up instead of the K.O.', () => {
    const g = mk(
      { characters: ['ST29-008', EGG4], life: [{ card: V.c1, faceUp: true }, V.c2, V.c3] },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } });
    g.act({ type: 'pick', choice: g.find('p1', 'characters', EGG4) });
    expect(dec(g)?.kind).not.toBe('optional');
    expect(cardsIn(g, 'p1', 'characters')).toEqual(['ST29-008']);
  });
});

describe('ST29-014 Roronoa Zoro', () => {
  const ID = 'ST29-014';
  const start = (target: { card: string; rested: boolean }) =>
    mk({ hand: [ID], costArea: { active: 10, rested: 0 } }, { characters: [target] });

  it('Q4: [Rush: Character] still cannot attack an active Character, only a rested one', () => {
    const g = start({ card: V.c1, rested: false });
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
    const z = g.find('p1', 'characters', ID);
    expect(
      g.isLegal({
        type: 'attack',
        attacker: z,
        target: g.find('p2', 'characters', V.c1),
        player: 'p1',
      }),
    ).toBe(false);
    const h = start({ card: V.c1, rested: true });
    h.act({ type: 'playCard', card: h.find('p1', 'hand', ID) });
    expect(
      h.isLegal({
        type: 'attack',
        attacker: h.find('p1', 'characters', ID),
        target: h.find('p2', 'characters', V.c1),
        player: 'p1',
      }),
    ).toBe(true);
  });
});

/** A plain [Blocker] Character ([Brook]). */
const BROOK = 'ST29-011';

describe('OP14-060 Donquixote Doflamingo against attacks that keep their attacker restricted (ST29-014, ST29-016)', () => {
  const DOFLA = 'OP14-060';
  /** p2 (turn 4) attacks p1's rested BLUE Character; p1's Leader is Doflamingo. */
  const defend = (
    attacker: string | { card: string; playedThisTurn: boolean },
    extra: string[] = [],
  ) => {
    const g = game(
      {
        leader: DOFLA,
        characters: [{ card: BLUE, rested: true }, ...extra],
        life: [V.c1, V.c2, V.c3],
        hand: ['EB01-038'],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [attacker] },
      { turn: 4, activePlayer: 'p2' },
    );
    return g;
  };
  const attackBlue = (g: ReturnType<typeof defend>, card: string) =>
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', card),
      target: g.find('p1', 'characters', BLUE),
    });

  it('Q5: a [Rush: Character] that attacks a Character can have the attack target changed to the Leader', () => {
    const g = defend({ card: 'ST29-014', playedThisTurn: true });
    attackBlue(g, 'ST29-014');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    payDon(g);
    // The Leader is the only legal new target, so it is selected without a question.
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(1);
    expectDecision(g, 'block', 'p1');
  });

  const unblockable = (g: ReturnType<typeof defend>, card: string) => {
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'grant',
        keyword: 'Unblockable',
        target: g.find('p2', 'characters', card),
        amount: 0,
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p2',
      },
    }).state;
  };

  it("Q6: an [Unblockable] Character's attack on a Character can still be redirected by Doflamingo", () => {
    const g = defend(V.c5);
    unblockable(g, V.c5);
    attackBlue(g, V.c5);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    payDon(g);
    // The Leader is the only legal new target, so it is selected without a question.
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(1);
  });

  it("Q7: EB01-038 Oh Come My Way's [Counter] can move an [Unblockable] attacker's attack to a [Blocker] Character (planted: the card is not scripted)", () => {
    const g = defend(V.c5, [BROOK]);
    unblockable(g, V.c5);
    g.state = withAbilities(g.state, 'EB01-038', [
      {
        id: 'counter',
        kind: 'activate',
        when: 'counter',
        cost: [{ donMinus: 1 }],
        effect: [
          {
            do: {
              redirectAttack: {
                to: {
                  from: 'characters',
                  owner: 'you',
                  pick: { exactly: 1 },
                },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    // Doflamingo's own effect is declined; the Counter is used instead.
    attackBlue(g, V.c5);
    expectDecision(g, 'optional', 'p1');
    g.act({ type: 'optional', accept: false });
    // An [Unblockable] attacker cannot be blocked: no Blocker is offered.
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
    passBlock(g);
    expect(dec(g)?.kind).toBe('counter');
    g.act({ type: 'activate', card: g.find('p1', 'hand', 'EB01-038'), ability: 'counter' });
    accept(g);
    payDon(g);
    // The selected Character must be a different one from the rested BLUE already attacked.
    if (dec(g)?.kind === 'choose')
      g.act({ type: 'pick', choice: g.find('p1', 'characters', BROOK) });
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(1);
    expect(g.eventsOfType('AttackRedirected')[0]).toMatchObject({
      target: g.find('p1', 'characters', BROOK),
    });
  });
});
