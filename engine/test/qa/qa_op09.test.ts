/**
 * Q&A audit of OP-09 (docs/research/qa-audit/qa_op09.json): one test per ruling on a scripted card.
 * Rulings already asserted exactly by a card test are cited in the ledger instead of repeated here.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { applyOp, withAbilities, withKeywords, type Ability } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import {
  accept,
  addMost,
  dec,
  don,
  endCounter,
  expectDecision,
  game,
  none,
  passBlock,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  V,
} from '../cards/helpers.ts';
import {
  addCost,
  BB_LEADER,
  EGG_LEADER,
  hitWith,
  mk as mk3,
  OTHER_LEADER,
  activate,
  canAttack,
} from '../cards/helpers-a09g3.ts';
import {
  attackLeader,
  BLK,
  boost,
  canBlockWith,
  canPick,
  finishBattle,
  mk,
  shrink,
} from '../cards/helpers-a09g1.ts';
import { BLOCKER, counterStep, rep, rested, useCounter } from '../cards/helpers-a09g4.ts';
import { payReturn } from '../cards/helpers-w5c1.ts';
import { plant } from '../cards/helpers-op15g2.ts';
import { returnNow } from '../cards/helpers-w5c1.ts';
import { orderAll } from '../cards/helpers-op15g2.ts';

const R = (card: string) => ({ card, rested: true });
const cardsIn = (g: TestGame, p: 'p1' | 'p2', zone: Parameters<TestGame['zone']>[1]) =>
  g.zone(p, zone).map((c) => c.card);

describe('OP09-001 Shanks', () => {
  it("Q2: the opponent's Leader attacking triggers it just as a Character does", () => {
    const g = game(
      { leader: 'OP09-001', characters: [V.c1] },
      { leader: PLAIN_BLUE, characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(5000);
    finishBattle(g);
    // The Once Per Turn is spent: a Character attacking afterwards asks nothing.
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c4),
      target: g.leader('p1'),
    });
    expect(dec(g)?.kind).toBe('block');
  });
});

describe('OP09-009 Benn.Beckman', () => {
  it('Q3: a Character trashed by the [On Play] does not get its [On K.O.]', () => {
    const octopako = 'EB05-022'; // [On K.O.] Draw 2 cards
    const g = mk({ hand: ['OP09-009'] }, { characters: [octopako], hand: [V.c1] });
    play(g, 'OP09-009');
    pick(g, [g.find('p2', 'characters', octopako)]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([octopako]);
    expect(g.zone('p2', 'hand')).toHaveLength(1); // no draw
    expect(dec(g)?.kind).toBe('main');
  });
});

describe('OP09-014 Limejuice', () => {
  it('Q4: a chosen Blocker that later has 5000 or more still cannot activate [Blocker] this turn', () => {
    const g = mk({ hand: ['OP09-014'], characters: [V.c4] }, { characters: [BLK.c2] });
    play(g, 'OP09-014');
    pick(g, [g.find('p2', 'characters', BLK.c2)]);
    boost(g, g.find('p2', 'characters', BLK.c2), 4000); // 2000 -> 6000
    attackLeader(g, g.find('p1', 'characters', V.c4));
    expectDecision(g, 'block', 'p2');
    expect(canBlockWith(g, g.find('p2', 'characters', BLK.c2))).toBe(false);
  });
});

describe('OP09-018 Get Out of Here!', () => {
  const ten = { active: 10, rested: 0 };
  it('Q5: K.O.s a single Character with 4000 power', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: ['OP09-018'], costArea: ten },
      { leader: PLAIN_BLUE, characters: [V.c2] },
    );
    play(g, 'OP09-018');
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([V.c2]);
  });

  it('Q6: a Character at -2000 power and one at 6000 total 4000: both can be K.O.d', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: ['OP09-018'], costArea: ten },
      { leader: PLAIN_BLUE, characters: [V.c1, V.c4] },
    );
    shrink(g, g.find('p2', 'characters', V.c1), 5000); // 3000 -> -2000
    expect(g.power(g.find('p2', 'characters', V.c1))).toBe(-2000);
    play(g, 'OP09-018');
    pick(g, [g.find('p2', 'characters', V.c4), g.find('p2', 'characters', V.c1)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p2', 'trash').sort()).toEqual([V.c1, V.c4].sort());
  });
});

describe('OP09-022 Lim', () => {
  it('Q7: a Character played rested by Lim is not "rested by your effect" (no [Your Turn] trigger)', () => {
    const perona = 'OP10-036'; // [Your Turn] [Once Per Turn] If a Character is rested by your effect, set a DON!! active
    const g = game(
      {
        leader: 'OP09-022',
        hand: [V.c1],
        characters: [perona],
        costArea: { active: 4, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, V.c1);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
    expect(dec(g)?.kind).toBe('main');
  });
});

describe('OP09-031 Donquixote Doflamingo', () => {
  it('Q9: with only two Doflamingos, both rested, only one is set active', () => {
    const ID = 'OP09-031';
    const g = mk({ characters: [R(ID), R(ID)] });
    g.act({ type: 'endTurn' });
    orderAll(g);
    const states = g.zone('p1', 'characters').map((c) => c.rested);
    expect(states.filter((r) => !r)).toHaveLength(1);
    expect(states.filter((r) => r)).toHaveLength(1);
  });
});

describe('OP09-032 Donquixote Rosinante', () => {
  it("Q11: rested by the attacker's [When Attacking], Rosinante is still set active by his own effect", () => {
    const ID = 'OP09-032';
    const g = game(
      { leader: 'ST01-001', characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, V.c4, [
      {
        id: 'wa',
        kind: 'auto',
        when: ['whenAttacking'],
        effect: [{ do: { rest: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    expectDecision(g, 'block', 'p1');
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
});

describe('OP09-037 Lim', () => {
  it('Q12: with only three Lims, all rested, only one is set active', () => {
    const ID = 'OP09-037';
    const g = mk({ characters: [R(ID), R(ID), R(ID)] });
    g.act({ type: 'endTurn' });
    orderAll(g);
    const states = g.zone('p1', 'characters').map((c) => c.rested);
    expect(states.filter((r) => !r)).toHaveLength(1);
    expect(states.filter((r) => r)).toHaveLength(2);
  });
});

describe('OP09-041 Soul Franky Swing Arm Boxing Solid', () => {
  it('Q13: a Blocker set active by the [Counter] cannot block in the same battle', () => {
    const ID = 'OP09-041';
    const g = counterStep({
      leader: 'OP09-022',
      hand: [ID],
      characters: [rested(BLK.c2), rested(V.c1)],
      costArea: { active: 3, rested: 0 },
    });
    useCounter(g, ID);
    pick(g, [g.leader('p1')]);
    pick(g, [g.find('p1', 'characters', BLK.c2)]);
    expect(g.card(g.find('p1', 'characters', BLK.c2)).rested).toBe(false);
    expect(canBlockWith(g, g.find('p1', 'characters', BLK.c2))).toBe(false);
    expect(g.legal().some((a) => a.type === 'block')).toBe(false);
    expectDecision(g, 'counter', 'p1');
  });
});

describe('OP09-061 Monkey.D.Luffy', () => {
  const turn = () =>
    game(
      {
        leader: 'OP09-061',
        characters: [V.c1, V.c3],
        costArea: { active: 5, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );

  it('Q17: two separate DON!! -1 in one turn do not fire it: it needs 2 returned at the same time', () => {
    const g = turn();
    returnNow(g, V.c1, 1);
    returnNow(g, V.c1, 1);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
  });

  it('Q18: Black Maria returning 2 or more DON!! at the end of the turn still fires it', () => {
    const g = game(
      {
        leader: 'OP09-061',
        characters: ['OP08-074'],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE, costArea: { active: 4, rested: 0 } },
    );
    g.act({ type: 'activate', card: g.find('p1', 'characters', 'OP08-074'), ability: 'ramp' });
    addMost(g);
    g.act({ type: 'endTurn' });
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.min).toBe(4);
    for (let i = 0; i < 4; i++) g.act({ type: 'pick', choice: { from: 'costRested' } });
    // 4 returned at once: Luffy adds 1 active and 1 rested DON!!.
    expectDecision(g, 'choose', 'p1');
    addMost(g, 2);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 2 });
  });
});

describe('OP09-086 Jesus Burgess', () => {
  it('Q25: attacked while rested with 7 cards in trash, a +1000 Counter trashed from hand lifts the trash to 8 and he gains +2000 in total', () => {
    const ID = 'OP09-086';
    const COUNTER = 'OP02-060'; // [Counter] +1000
    const g = game(
      {
        leader: 'OP16-080',
        characters: [R(ID)],
        hand: [COUNTER],
        trash: Array.from({ length: 7 }, () => V.c1),
      },
      { leader: PLAIN_BLUE, characters: [V.c5] }, // 7000
      { turn: 4, activePlayer: 'p2' },
    );
    const burgess = g.find('p1', 'characters', ID);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: burgess });
    if (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: false }); // Teach Leader's redirect
    passBlock(g);
    expect(g.power(burgess)).toBe(6000); // 5000 + 1000 for 4..7 cards
    g.act({ type: 'counter', card: g.find('p1', 'hand', COUNTER), target: burgess });
    // 8 cards in the trash: +2000 from his own text, +1000 from the Counter = 8000.
    expect(g.power(burgess)).toBe(8000);
    endCounter(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
  });
});

describe('OP09-089 Stronger', () => {
  it('Q26: the drawn card is already in hand (and visible to its owner) when the -2 cost target is chosen', () => {
    const ID = 'OP09-089';
    const g = mk3(
      { leader: BB_LEADER, characters: [ID], hand: [V.c1, V.c2], deck: [V.c4, V.c5] },
      { characters: [V.c5] },
    );
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expectDecision(g, 'choose', 'p1');
    expect(cardsIn(g, 'p1', 'hand').sort()).toEqual([V.c2, V.c4].sort());
    expect(g.zone('p1', 'hand').every((c) => c.card !== undefined)).toBe(true);
  });
});

/** The four negation rulings printed under OP09-093, OP09-097 and OP09-098. */
const OPP_LUFFY = { card: 'OP09-061', don: 1 }; // gives its own Characters +1 cost
const winnerOf = (g: TestGame) => queries.result(g.state);

interface Negator {
  /** The game with the negator ready, `p2` describing the opponent; stops before the target is chosen. */
  start: (p2: object, prep?: (g: TestGame) => void) => TestGame;
  /** Choose this opposing Character as the target. */
  target: (g: TestGame, id: string) => void;
  /** Choose the opposing Leader as the target. */
  targetLeader: (g: TestGame) => void;
}
const teach: Negator = {
  start: (p2, prep) => {
    const g = mk3({ leader: BB_LEADER, hand: ['OP09-093'] }, p2);
    prep?.(g);
    play(g, 'OP09-093');
    activate(g, g.find('p1', 'characters', 'OP09-093'), 'activate');
    return g;
  },
  target: (g, id) => {
    none(g); // the Leader
    pick(g, [id]);
  },
  targetLeader: (g) => {
    pick(g, [g.leader('p2')]);
    if (dec(g)?.kind === 'choose') none(g); // no Character to choose when the opponent has none
  },
};
const vortex: Negator = {
  start: (p2, prep) => {
    const g = counterStep(
      { leader: OTHER_LEADER, hand: ['OP09-097'], costArea: { active: 3, rested: 0 } },
      p2,
      V.c7,
    );
    prep?.(g);
    useCounter(g, 'OP09-097');
    return g;
  },
  target: (g, id) => pick(g, [id]),
  targetLeader: (g) => pick(g, [g.leader('p2')]),
};
const hole: Negator = {
  start: (p2) => {
    const g = mk3({ leader: BB_LEADER, hand: ['OP09-098'] }, p2);
    play(g, 'OP09-098');
    return g;
  },
  target: (g, id) => pick(g, [id]),
  targetLeader: (g) => {
    throw new Error(`Black Hole's [Main] only negates Characters ${g.decider}`);
  },
};
const OCTOPAKO = 'EB05-022'; // [On K.O.] Draw 2 cards (cost 1)

/** OP03-040 is banned and not scripted (no abilities, so nothing to negate): give it an inert stand-in text. */
const namiText = (g: TestGame): void => {
  g.state = withAbilities(g.state, 'OP03-040', [
    {
      id: 'nami',
      kind: 'permanent',
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 0 } }],
    } as unknown as Ability,
  ]);
};
const negators: {
  card: string;
  name: string;
  nami: number;
  ko: number;
  other: number;
  n: Negator;
}[] = [
  { card: 'OP09-093', name: 'Marshall.D.Teach', nami: 28, ko: 29, other: 30, n: teach },
  { card: 'OP09-097', name: 'Black Vortex', nami: 33, ko: 34, other: 35, n: vortex },
  { card: 'OP09-098', name: 'Black Hole', nami: 37, ko: 38, other: 39, n: hole },
];

for (const { card, name, nami, ko, other, n } of negators) {
  describe(`${card} ${name}`, () => {
    if (card !== 'OP09-098') {
      it(`Q${nami}: an opposing Nami [OP03-040] negated and then drawn out of cards still loses`, () => {
        const g = n.start({ leader: 'OP03-040', deck: [V.c1] }, namiText);
        n.targetLeader(g);
        expect(g.card(g.leader('p2')).negated).toBe(true);
        g.state = applyOp(g.state, { op: 'draw', player: 'p2', n: 1 }).state;
        expect(winnerOf(g)).toMatchObject({ winner: 'p1' });
      });
    }

    it(`Q${ko}: a negated Character that is K.O.'d does not get its [On K.O.]`, () => {
      const g = n.start({ characters: [OCTOPAKO], hand: [V.c1] });
      n.target(g, g.find('p2', 'characters', OCTOPAKO));
      if (card !== 'OP09-098') {
        // Black Hole K.O.s a cost 4 or less Character itself; the other two need a K.O. here.
        expect(g.card(g.find('p2', 'characters', OCTOPAKO)).negated).toBe(true);
        g.state = applyOp(g.state, {
          op: 'ko',
          card: g.find('p2', 'characters', OCTOPAKO),
          by: 'p1',
        }).state;
      }
      while (dec(g)?.kind === 'trigger' || dec(g)?.kind === 'optional')
        g.act({ type: 'optional', accept: true });
      expect(cardsIn(g, 'p2', 'trash')).toEqual([OCTOPAKO]);
      expect(cardsIn(g, 'p2', 'hand')).toEqual([V.c1]); // nothing drawn
    });

    it(`Q${other}: negating a card does not undo effects it receives from another card`, () => {
      // p2's Leader OP09-061 with a DON!! given: all of its Characters gain +1 cost.
      const base = card === 'OP09-098' ? V.c4 : V.c3;
      const g = n.start({ leader: OPP_LUFFY, characters: [base] });
      const id = g.find('p2', 'characters', base);
      const before = g.card(id).cost;
      expect(before).toBe(card === 'OP09-098' ? 5 : 4);
      n.target(g, id);
      expect(g.card(id).negated).toBe(true);
      expect(g.card(id).cost).toBe(before);
    });
  });
}

describe('OP09-093 Marshall.D.Teach (duration)', () => {
  it("Q31: the Character that cannot attack stays unable through the opponent's next turn, then can again", () => {
    const g = teach.start({ characters: [V.c5] });
    teach.target(g, g.find('p2', 'characters', V.c5));
    const c = () => g.find('p2', 'characters', V.c5);
    g.act({ type: 'endTurn' }); // p2's next turn
    expect(canAttack(g, c(), g.leader('p1'))).toBe(false);
    g.act({ type: 'endTurn' }); // p1
    g.act({ type: 'endTurn' }); // p2 again
    expect(canAttack(g, c(), g.leader('p1'))).toBe(true);
  });
});

describe('OP09-098 Black Hole (more rulings)', () => {
  it('Q37: used from the [Trigger] on an opposing Nami [OP03-040], the Leader is negated and an empty deck still loses', () => {
    const g = hitWith(
      'OP09-098',
      OTHER_LEADER,
      { life: ['OP09-098', V.c1] },
      { leader: 'OP03-040', deck: [V.c1] },
    );
    namiText(g);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).negated).toBe(true);
    g.state = applyOp(g.state, { op: 'draw', player: 'p2', n: 1 }).state;
    expect(winnerOf(g)).toMatchObject({ winner: 'p1' });
  });

  it('Q40: a Jack [OP08-084] given -3 cost by another effect can be K.O.d: negation removes its own +4 cost', () => {
    const JACK = 'OP08-084'; // not scripted: stand-in for "This Character gains +4 cost" (base cost 7)
    const g = mk3({ leader: BB_LEADER, hand: ['OP09-098'] }, { characters: [JACK] });
    g.state = withAbilities(g.state, JACK, [
      {
        id: 'plus4',
        kind: 'permanent',
        apply: [{ cost: { target: { from: 'self', owner: 'you' }, amount: 4 } }],
      } as unknown as Ability,
    ]);
    addCost(g, 'p2', JACK, -3);
    expect(g.card(g.find('p2', 'characters', JACK)).cost).toBe(8); // 7 + 4 - 3
    play(g, 'OP09-098');
    pick(g, [g.find('p2', 'characters', JACK)]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([JACK]); // cost 7 - 3 = 4 after the negation
  });
});

describe('OP09-105 Sanji [Trigger]', () => {
  it('Q44: with 1 card in hand the Life card is still added from the top of the deck', () => {
    const g = hitWith('OP09-105', EGG_LEADER, { hand: [V.c2], deck: [V.c5, V.c6] });
    g.act({ type: 'trigger', activate: true });
    accept(g);
    expect(cardsIn(g, 'p1', 'life')).toEqual([V.c5, V.c1]);
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(cardsIn(g, 'p1', 'hand')).toEqual([]);
  });
});

describe('OP09-118 Gol.D.Roger', () => {
  it("Q49: another Character's attack blocked while the opponent has 0 Life wins the game", () => {
    const ID = 'OP09-118';
    const g = game(
      { leader: OTHER_LEADER, characters: [ID, V.c4], life: rep(2, V.c1) },
      { leader: PLAIN_BLUE, characters: [BLOCKER], life: [] },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c4), target: g.leader('p2') });
    expectDecision(g, 'block', 'p2');
    g.act({ type: 'block', blocker: g.find('p2', 'characters', BLOCKER) });
    expect(winnerOf(g)).toMatchObject({ winner: 'p1' });
  });

  // ENGINE GAP: the blocker's [On Block] (the non-turn player's) resolves before Roger's "when your opponent
  // activates [Blocker]" (the turn player's), so the Life is already 0 when Roger's condition is read and
  // the engine declares p1 the winner. The turn player's effect should resolve first (Life 1 and 1: no win).
  it.fails(
    "Q50: the block's own [On Block] emptying the Life afterwards does not win (checked when [Blocker] is activated)",
    () => {
      const ID = 'OP09-118';
      const SHINOBU = 'ST09-007'; // [Blocker]; [On Block] you may add 1 Life card to hand (stand-in below)
      const g = game(
        { leader: OTHER_LEADER, characters: [ID], life: [V.c1] },
        { leader: PLAIN_BLUE, characters: [SHINOBU], life: [V.c1] },
      );
      g.state = withKeywords(g.state, SHINOBU, ['Blocker']);
      g.state = withAbilities(g.state, SHINOBU, [
        {
          id: 'on-block',
          kind: 'auto',
          when: ['onBlock'],
          optional: true,
          cost: [{ lifeToHand: { from: 'topOrBottom', n: 1 } }],
          effect: [
            {
              do: {
                power: { target: { from: 'self', owner: 'you' }, amount: 4000, duration: 'battle' },
              },
            },
          ],
        } as unknown as Ability,
      ]);
      g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
      g.act({ type: 'block', blocker: g.find('p2', 'characters', SHINOBU) });
      expectDecision(g, 'optional', 'p2');
      accept(g);
      if (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
      expect(g.life('p2')).toBe(0);
      expect(winnerOf(g)).toBeNull();
    },
  );
});

describe('OP09-068 Tony Tony.Chopper', () => {
  it('Q51: the [Blocker] it gained is not removed by a later "negate the effect" on it', () => {
    const ID = 'OP09-068';
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [{ card: ID, rested: true }],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c3] },
    );
    g.act({ type: 'endTurn' });
    payReturn(g, 1);
    plant(g, 'p2', {
      negate: {
        target: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
        duration: 'thisTurn',
      },
    });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
});

describe('OP09-084 Catarina Devon', () => {
  it('Q52: the [Blocker] it gained is not removed by a later "negate the effect" on it', () => {
    const ID = 'OP09-084';
    const g = mk3({ leader: BB_LEADER, characters: [ID] }, { characters: [V.c3] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    const d = expectDecision(g, 'choose', 'p1');
    g.act({ type: 'pick', choice: { option: d.options![2]!.id } }); // Blocker
    g.act({ type: 'endTurn' });
    plant(g, 'p2', {
      negate: {
        target: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
        duration: 'thisTurn',
      },
    });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    if (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: false }); // the Leader's redirect
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });
});

describe('OP09-058 Special Muggy Ball', () => {
  it('Q53: the opponent may choose a Character that cannot be removed by your effects; it stays on the field', () => {
    const guard = {
      id: 'g',
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: 'cannotBeRemovedByOpponentEffects',
          },
        },
      ],
    } as unknown as Ability;
    const g = mk3({ hand: ['OP09-058'] }, { characters: [V.c2, V.c1] });
    g.state = withAbilities(g.state, V.c2, [guard]);
    play(g, 'OP09-058');
    expectDecision(g, 'choose', 'p2');
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c2, V.c1]);
    expect(cardsIn(g, 'p2', 'hand')).toEqual([]);
  });
});

describe('OP09-115 Ice Block Partisan', () => {
  // ENGINE GAP: `matches` (engine/src/effects/eval.ts) reads `def.hasTrigger` from the printed card and
  // ignores negation, so a Character with a [Trigger] whose effect is negated is still offered as a target.
  it.fails(
    'Q54: a Character whose effect is negated no longer counts as having a [Trigger]',
    () => {
      const TRIG = 'OP01-082'; // cost 2, has a [Trigger]
      const g = mk3({ leader: BB_LEADER, hand: ['OP09-115'] }, { characters: [TRIG, V.c1] });
      plant(g, 'p1', {
        negate: {
          target: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
          duration: 'thisTurn',
        },
      });
      pick(g, [g.find('p2', 'characters', TRIG)]);
      expect(g.card(g.find('p2', 'characters', TRIG)).negated).toBe(true);
      play(g, 'OP09-115');
      expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
      expect(cardsIn(g, 'p2', 'characters')).toEqual([TRIG, V.c1]);
    },
  );
});
