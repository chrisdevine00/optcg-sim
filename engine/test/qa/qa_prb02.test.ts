/**
 * Bandai's official PRB02 Q&A (qa_prb02.pdf), checked against the engine. One `it` per ruling,
 * named `Q<n>` after the row in docs/research/qa-audit/qa_prb02.json.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, applyOp, type Ability } from '../../src/testing.ts';
import {
  accept,
  dec,
  decline,
  don,
  expectDecision,
  option,
  pick,
  times,
  V,
  BLUE,
} from '../cards/helpers.ts';
import {
  cardsIn,
  finishBattle,
  mk,
  plantCharEffect,
  plantLeaderEffect,
} from '../cards/helpers-prbst.ts';
import { COUNTER_EVENT } from '../cards/helpers-w6c2.ts';

describe('PRB02-002 Trafalgar Law', () => {
  it('Q2: with 0 power or less it can still be saved from removal by its own -2000 power replacement', () => {
    const ID = 'PRB02-002';
    const g = mk({ characters: [ID] }, {}, { turn: 4, activePlayer: 'p2' });
    const law = g.find('p1', 'characters', ID);
    // Drive it to 0 power or less (7000 - 8000).
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'power',
        target: law,
        amount: -8000,
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p2',
      },
    }).state;
    expect(g.power(law)).toBeLessThanOrEqual(0);
    plantLeaderEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.power(law)).toBe(7000 - 8000 - 2000);
  });
});

describe('PRB02-004 Jewelry Bonney (Q3 to Q5)', () => {
  const ID = 'PRB02-004';
  const LEADER = 'OP07-019';
  /** OP07-019 is not scripted: plant its text, "(1): rest up to 1 of your opponent's Leader or Characters". */
  const bonneyLeader = (g: ReturnType<typeof mk>) => {
    g.state = withAbilities(g.state, LEADER, [
      {
        id: 'ooa',
        kind: 'auto',
        when: ['onOpponentAttack'],
        oncePerTurn: true,
        cost: [{ restDon: 1 }],
        costOptional: true,
        effect: [
          {
            do: {
              rest: {
                from: ['leader', 'characters'],
                owner: 'opponent',
                pick: { upTo: 1 },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
  };
  const attack = (g: ReturnType<typeof mk>, nth = 0) =>
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c4, nth),
      target: g.leader('p1'),
    });

  it('Q3: DON!! set active by this Character during an attack can then be rested by the Leader OP07-019 in the same attack', () => {
    const g = mk(
      { leader: LEADER, characters: [ID], costArea: { active: 0, rested: 3 } },
      { characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    bonneyLeader(g);
    attack(g);
    // Both triggers are p1's: resolve the character's DON!! refresh first.
    expectDecision(g, 'order', 'p1');
    const first = g
      .legal()
      .find((a) => a.type === 'order' && JSON.stringify(a).includes('#opp-attack'))!;
    g.act(first);
    option(g, '1');
    accept(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });

  it("Q4: an [On Your Opponent's Attack] effect that did nothing still used its Once Per Turn: not offered again that turn", () => {
    const g = mk(
      { characters: [ID], hand: [COUNTER_EVENT], costArea: { active: 5, rested: 0 } },
      { characters: [V.c4, V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    attack(g, 0);
    // No rested DON!! to set active: nothing asked, straight to the block.
    expect(dec(g)?.kind).toBe('block');
    // Rest a DON!! during the same attack, as an Event's cost would, then attack again.
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'activate', card: g.find('p1', 'hand', COUNTER_EVENT), ability: 'counter' });
    finishBattle(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 1 });
    attack(g, 1);
    // The effect is spent for the turn: no question about setting DON!! active, straight to the block.
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 1 });
  });

  // ENGINE GAP: runBattle (engine/src/flow.ts, case 'attack') collects the defender's [On Your
  // Opponent's Attack] triggers in the same `fire` call as the attacker's [When Attacking], so they are
  // already queued when the [When Attacking] effect removes the Character. The engine still asks
  // Bonney for her DON!! count after she has been K.O.'d; the ruling says she cannot activate.
  it.fails(
    "Q5: if the attacker's [When Attacking] removes this Character, its [On Your Opponent's Attack] is not activated",
    () => {
      const g = mk(
        { characters: [ID], costArea: { active: 3, rested: 2 } },
        { characters: [V.c4] },
        { turn: 4, activePlayer: 'p2' },
      );
      g.state = withAbilities(g.state, V.c4, [
        {
          id: 'wa',
          kind: 'auto',
          when: ['whenAttacking'],
          effect: [{ do: { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } } }],
        } as unknown as Ability,
      ]);
      attack(g);
      // The K.O. resolves first: Bonney is gone before her trigger would be put on the stack.
      expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
      expect(dec(g)?.kind).toBe('block');
      expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
    },
  );
});

describe('PRB02-006 Roronoa Zoro', () => {
  it('Q7: no other Character that can be rested: the replacement cannot be used and Zoro is rested', () => {
    const ID = 'PRB02-006';
    const g = mk(
      { characters: [ID, V.c3] },
      { characters: [BLUE] },
      { turn: 4, activePlayer: 'p2' },
    );
    // The other Character "cannot be rested" (a printed or granted restriction).
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cannotBeRested',
        target: g.find('p1', 'characters', V.c3),
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p1',
      },
    }).state;
    plantCharEffect(g, BLUE, {
      rest: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
    });
    pick(g, [g.find('p1', 'characters', ID)]);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    if (dec(g)?.kind === 'optional') decline(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(false);
  });
});

describe('PRB02-014 Sabo', () => {
  it('Q9: with 14 cards in the trash, trashing EB01-042 Scarlet as a cost makes 15 and Sabo costs 3 to play with it', () => {
    const SABO = 'PRB02-014';
    const SCARLET = 'EB01-042';
    const g = mk({
      characters: [SCARLET],
      hand: [SABO],
      trash: times(14, V.c1),
      costArea: { active: 3, rested: 0 },
    });
    // EB01-042 is not scripted: its text is planted.
    g.state = withAbilities(g.state, SCARLET, [
      {
        id: 'main',
        kind: 'activate',
        when: 'activateMain',
        costOptional: true,
        cost: [{ trashSelf: true }],
        effect: [
          {
            do: {
              play: {
                what: {
                  from: 'hand',
                  owner: 'you',
                  filter: {
                    all: [{ category: ['Character'] }, { type: 'Dressrosa' }, { cost: { lte: 3 } }],
                  },
                  pick: { upTo: 1 },
                },
                rested: true,
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    expect(g.card(g.find('p1', 'hand', SABO)).cost).toBe(6);
    g.act({ type: 'activate', card: g.find('p1', 'characters', SCARLET), ability: 'main' });
    if (dec(g)?.kind === 'optional') accept(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'hand', SABO)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([SABO]);
  });
});
