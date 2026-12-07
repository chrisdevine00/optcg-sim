/** Bandai Q&A audit: ST-23 to ST-28. */
import { describe, expect, it } from 'vitest';
import { applyOp, internals, withAbilities, type Ability } from '../../src/testing.ts';
import {
  accept,
  dec,
  don,
  endCounter,
  expectDecision,
  game,
  option,
  passBlock,
  payDon,
  pick,
  play,
  PLAIN_BLUE,
  V,
} from '../cards/helpers.ts';
import { RED8 } from '../cards/helpers-lfb.ts';
import { CG5, ids, mk, SUPERNOVAS_LEADER } from '../cards/helpers-lfc.ts';
import {
  BP_LEADER,
  canPick,
  fill,
  koByBattle,
  mk as mk27,
  SAN_GOROU_8000,
  SANJI_7000,
  SHC_MULTI_LEADER,
} from '../cards/helpers-st2627.ts';
import { plantOpponentEffect } from '../cards/helpers-rgl-penel.ts';

/** A stand-in for OP01-047 Trafalgar Law's play step: play a Character of cost 3 or less from hand. */
const LAW_PLAY = {
  id: 'law',
  kind: 'activate',
  when: 'activateMain',
  effect: [
    {
      do: {
        play: {
          what: {
            from: 'hand',
            owner: 'you',
            filter: { all: [{ category: ['Character'] }, { cost: { lte: 3 } }] },
            pick: { upTo: 1 },
          },
        },
      },
    },
  ],
} as unknown as Ability;

describe('ST23-001 Uta', () => {
  it('Q2: with a 10000-power Character, Uta in hand counts as cost 2 for an effect playing cost 3 or less', () => {
    const g = mk({ hand: ['ST23-001'], characters: [RED8, V.c1] });
    g.state = withAbilities(g.state, V.c1, [LAW_PLAY]);
    expect(g.card(g.find('p1', 'hand', 'ST23-001')).cost).toBe(2);
    g.act({ type: 'activate', card: g.find('p1', 'characters', V.c1), ability: 'law' });
    pick(g, [g.find('p1', 'hand', 'ST23-001')]);
    expect(ids(g, 'p1', 'characters')).toContain('ST23-001');
  });
});

describe('ST23-002 Shanks', () => {
  it('Q3: an opposing Character whose base power was raised to 8000 by an effect gives Shanks -3 cost in hand', () => {
    const g = mk({ hand: ['ST23-002'] }, { characters: [V.c5] });
    expect(g.card(g.find('p1', 'hand', 'ST23-002')).cost).toBe(9);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'basePower',
        target: g.find('p2', 'characters', V.c5),
        amount: 8000,
        duration: { kind: 'thisTurn', turn: internals(g.state).turn },
        controller: 'p2',
      },
    }).state;
    expect(g.card(g.find('p1', 'hand', 'ST23-002')).cost).toBe(6);
  });
});

describe('ST24-002 Kid & Killer', () => {
  /** p2's 4000 Character attacks; p1 (Kid & Killer, a stand-in Bonney Leader, all DON!! rested). */
  const attack = (p2Chars: string[] = [V.c4]) => {
    const g = game(
      {
        leader: 'OP07-019',
        characters: ['ST24-002'],
        costArea: { active: 0, rested: 3 },
      },
      { leader: PLAIN_BLUE, characters: p2Chars },
      { turn: 4, activePlayer: 'p2' },
    );
    return g;
  };

  it("Q4: the DON!! set active by Kid & Killer can be rested for Bonney's [On Your Opponent's Attack] in the same attack", () => {
    const g = attack();
    // OP07-019 Jewelry Bonney (unscripted Leader): (1): rest up to 1 of the opponent's Characters.
    g.state = withAbilities(g.state, 'OP07-019', [
      {
        id: 'bonney',
        kind: 'auto',
        when: ['onOpponentAttack'],
        oncePerTurn: true,
        cost: [{ restDon: 1 }],
        effect: [{ do: { rest: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    // Both trigger on the attack: resolve Kid & Killer first, then Bonney.
    expectDecision(g, 'order', 'p1');
    g.act(g.legal().find((a) => a.type === 'order' && a.first.endsWith('#opp-attack'))!);
    accept(g); // trash Kid & Killer
    option(g, '1'); // set 1 DON!! active
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
    expectDecision(g, 'optional', 'p1'); // Bonney's (1) cost is now payable
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
  });

  it("Q5: when the attacker's [When Attacking] K.O. Kid & Killer, its [On Your Opponent's Attack] is not available", () => {
    const g = attack();
    g.state = withAbilities(g.state, V.c4, [
      {
        id: 'wa',
        kind: 'auto',
        when: ['whenAttacking'],
        effect: [{ do: { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    while (dec(g)?.kind === 'choose' && g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });
});

describe('ST24-004 Law & Bepo', () => {
  it('Q6: with 2 rested Characters and none active, it still locks one of them and the Leader gains +2000', () => {
    const rested = (card: string) => ({ card, rested: true });
    const g = mk({ hand: ['ST24-004'] }, { characters: [rested(V.c5), rested(V.c2)] });
    play(g, 'ST24-004');
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(false);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});

describe('ST24-005 X.Drake', () => {
  it('Q8: after Smoker (OP10-030) forbids setting DON!! active with Character effects, the end-of-turn set does nothing', () => {
    const g = mk(
      {
        leader: SUPERNOVAS_LEADER,
        hand: ['ST24-005'],
        characters: ['OP10-030'],
        costArea: { active: 5, rested: 0 },
      },
      { characters: [] },
    );
    g.act({ type: 'activate', card: g.find('p1', 'characters', 'OP10-030'), ability: 'activate' });
    if (dec(g)?.kind === 'choose') option(g, '0');
    play(g, 'ST24-005');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 5 });
    g.act({ type: 'endTurn' });
    if (dec(g)?.kind === 'choose') option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 5 });
  });
});

describe('ST25-003 Crocodile & Mihawk', () => {
  it('Q9: one hand card trashed replaces the removal of it and another {Cross Guild} Character removed together', () => {
    const g = mk(
      { characters: ['ST25-003', CG5], hand: [V.c1, V.c3] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent' } });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(ids(g, 'p1', 'characters').sort()).toEqual(['ST25-003', CG5].sort());
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });
});

describe('ST26-001 Soba Mask', () => {
  it('Q11: with both a [San-Gorou] and a [Sanji] of 7000 base power the discount is still only -5', () => {
    const g = mk27({
      hand: ['ST26-001'],
      characters: [SAN_GOROU_8000, SANJI_7000],
      costArea: { active: 10, rested: 0 },
    });
    expect(g.card(g.find('p1', 'hand', 'ST26-001')).cost).toBe(2);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', 'ST26-001') });
    expect(don(g, 'p1')).toMatchObject({ active: 8, rested: 2 });
  });

  it('Q12: with such a Character it counts as cost 2 for an effect playing cost 3 or less', () => {
    const g = mk27({ hand: ['ST26-001'], characters: [SANJI_7000, V.c1] });
    g.state = withAbilities(g.state, V.c1, [LAW_PLAY]);
    expect(g.card(g.find('p1', 'hand', 'ST26-001')).cost).toBe(2);
    g.act({ type: 'activate', card: g.find('p1', 'characters', V.c1), ability: 'law' });
    pick(g, [g.find('p1', 'hand', 'ST26-001')]);
    expect(ids(g, 'p1', 'characters')).toContain('ST26-001');
  });
});

describe('ST26-005 Monkey.D.Luffy', () => {
  it("Q13: using the [On Play] and [When Attacking] in one turn leaves the Leader's base power at 7000", () => {
    const g = mk27(
      {
        leader: SHC_MULTI_LEADER,
        hand: ['ST26-005'],
        characters: ['ST26-005'],
        costArea: { active: 10, rested: 0 },
      },
      { costArea: { active: 5, rested: 0 } },
    );
    play(g, 'ST26-005');
    accept(g);
    payDon(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'ST26-005', 0),
      target: g.leader('p2'),
    });
    accept(g);
    payDon(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    passBlock(g);
    endCounter(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});

describe('ST27-004 Sanjuan.Wolf', () => {
  it('Q15: its cost may exceed 10: with 28 cards in the trash it is 4 + 7 = 11', () => {
    const g = mk27({ leader: BP_LEADER, characters: ['ST27-004'], trash: fill(28, V.c1) });
    expect(g.card(g.find('p1', 'characters', 'ST27-004')).cost).toBe(11);
  });
});

describe('ST27-005 Marshall.D.Teach', () => {
  it('Q16: [On K.O.] may add Teach himself (black) from the trash to the hand', () => {
    const g = koByBattle({ leader: BP_LEADER }, 'ST27-005');
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'trash', 'ST27-005'))).toBe(true);
    pick(g, [g.find('p1', 'trash', 'ST27-005')]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual(['ST27-005']);
  });
});

describe('ST28-004 Kouzuki Momonosuke', () => {
  it('Q18: the 2 given DON!! may come one each from two different cards (a Character and the Leader, or two Characters)', () => {
    const board = () =>
      game(
        {
          leader: { card: PLAIN_BLUE, don: 1 },
          characters: [
            { card: 'ST28-004', don: 1 },
            { card: V.c1, don: 1 },
          ],
          costArea: { active: 1, rested: 1 },
        },
        { leader: PLAIN_BLUE },
      );
    const run = (
      a: (g: ReturnType<typeof board>) => string,
      b: (g: ReturnType<typeof board>) => string,
    ) => {
      const g = board();
      g.act({
        type: 'activate',
        card: g.find('p1', 'characters', 'ST28-004'),
        ability: 'activate-main',
      });
      expectDecision(g, 'choose', 'p1');
      for (const card of [a(g), b(g)].sort())
        g.act({ type: 'pick', choice: { from: 'given', card } as never });
      return g;
    };
    const leaderAndOther = run(
      (g) => g.leader('p1'),
      (g) => g.find('p1', 'characters', V.c1),
    );
    expect(leaderAndOther.card(leaderAndOther.leader('p1')).don).toBe(0);
    expect(leaderAndOther.card(leaderAndOther.find('p1', 'characters', V.c1)).don).toBe(0);
    expect(leaderAndOther.card(leaderAndOther.find('p1', 'characters', 'ST28-004')).don).toBe(1);
    expect(don(leaderAndOther, 'p1')).toMatchObject({ active: 1, rested: 3 });
    const twoChars = run(
      (g) => g.find('p1', 'characters', 'ST28-004'),
      (g) => g.find('p1', 'characters', V.c1),
    );
    expect(twoChars.card(twoChars.leader('p1')).don).toBe(1);
    expect(twoChars.card(twoChars.find('p1', 'characters', V.c1)).don).toBe(0);
    expect(don(twoChars, 'p1')).toMatchObject({ active: 1, rested: 3 });
  });
});
