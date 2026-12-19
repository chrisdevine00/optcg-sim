/**
 * Bandai's official OP12 Q&A (qa_op12.pdf), checked against the engine. One `it` per ruling, named
 * `Q<n>` after the row in docs/research/qa-audit/qa_op12.json.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, applyOp, type Ability } from '../../src/testing.ts';
import { deckIssues } from '../../src/index.ts';
import { cards } from '../fixtures/index.ts';
import {
  accept,
  BLUE,
  dec,
  decline,
  don,
  endCounter,
  expectDecision,
  game,
  hand,
  none,
  option,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  passBlock,
  payDon,
  PURPLE,
  takeDamage,
  trash,
  V,
} from '../cards/helpers.ts';
import {
  at,
  activateAb,
  choices,
  EVENTS,
  mk,
  RAYLEIGH_C,
  RAYLEIGH_LEADER,
  RED_3000,
  RED_LEADER,
  ZORO_LEADER,
} from '../cards/helpers-op12g1.ts';
import {
  cardsOf,
  counterStep,
  donArea,
  finishOrder,
  SHC,
  SHC_LEADER,
  useCounter,
} from '../cards/helpers-luffyace.ts';
import { SLASH_LEADER, SLASH3, theirs } from '../cards/helpers-lfa.ts';
import { plantOpponentEffect } from '../cards/helpers-rgl-penel.ts';
import { BN, mine, opp } from '../cards/helpers-op12g2.ts';
import { asksUse, acceptUse, declineUse } from '../cards/helpers-w57.ts';
import type { TestGame } from '../fixtures/index.ts';

/** Two copies of one Event: "reveal 2 Events with the same card number". */
const EV = EVENTS[0];
const TWIN = [EV, EV];
/** A yellow vanilla [Monkey.D.Luffy] (not red). */
const LUFFY_YELLOW = 'ST09-011';
const BASE = { active: 4, rested: 3 };
/** OP12-040 Kuzan: the Leader that draws for trashed cards. A Whitebeard Pirates vanilla (cost 4). */
const NAVY_LEADER_040 = 'OP12-040';
const WHITEBEARD_CHAR = 'OP02-003';
/** p2's turn: an opposing effect K.O.s Borsalino, whose replacement is offered. */
const borsalinuHit = (leader: string) => {
  const g = mine({ leader, characters: ['OP12-053', V.c2], hand: [V.c1, V.c3] }, {}, opp);
  plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } });
  pick(g, [g.find('p1', 'characters', 'OP12-053')]);
  return g;
};
const canAcceptCost = (g: TestGame) => g.isLegal({ type: 'optional', accept: true, player: 'p1' });
const revealTwins = (g: TestGame) =>
  pick(g, [g.find('p1', 'hand', EV, 0), g.find('p1', 'hand', EV, 1)]);

describe('OP12-001 Silvers Rayleigh', () => {
  it('Q1: a card whose base cost is 5 or more cannot be in the deck even if an effect can lower its cost', () => {
    // ST23-001 Uta: printed cost 6, "give this card in your hand -4 cost" when a 10000-power Character is out.
    const issues = deckIssues(
      { leader: 'OP12-001', main: ['ST23-001', V.c4, V.c1] },
      cards(),
      'free',
    ).filter((i) => i.code === 'deckRestriction');
    expect(issues.flatMap((i) => i.cards)).toEqual(['ST23-001']);
  });
});

describe('OP12-003 Crocus', () => {
  it('Q2: two Events with the same card number can be revealed for the cost', () => {
    const g = mk({ characters: ['OP12-003'], hand: [...TWIN, RED_3000] });
    g.state = applyOp(g.state, {
      op: 'ko',
      card: at(g, 'p1', 'characters', 'OP12-003'),
      by: 'p2',
    }).state;
    accept(g);
    revealTwins(g);
    pick(g, [g.find('p1', 'hand', RED_3000)]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([RED_3000]);
    expect(g.eventsOfType('CardRevealed').filter((e) => e.card === EV)).toHaveLength(2);
  });
});

describe('OP12-004 Kouzuki Oden', () => {
  it('Q3: two Events with the same card number can be revealed for the cost', () => {
    const g = mk({ characters: ['OP12-004'], hand: [...TWIN] });
    activateAb(g, at(g, 'p1', 'characters', 'OP12-004'), 'activate');
    revealTwins(g);
    expect(g.power(at(g, 'p1', 'characters', 'OP12-004'))).toBe(5000);
  });
});

describe('OP12-006 Shakuyaku', () => {
  it('Q4: the [On Play] can add a [Monkey.D.Luffy] of any color, not only red', () => {
    const g = game(
      {
        leader: RED_LEADER,
        hand: ['OP12-006'],
        deck: [V.c1, LUFFY_YELLOW, V.c2, V.c3, V.c4, V.c5],
        costArea: BASE,
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP12-006');
    expect(choices(g)).toEqual([g.find('p1', 'deck', LUFFY_YELLOW)]);
    pick(g, [g.find('p1', 'deck', LUFFY_YELLOW)]);
    expect(hand(g, 'p1')).toEqual([LUFFY_YELLOW]);
  });
});

describe('OP12-009 Jinbe', () => {
  it('Q5: two Events with the same card number can be revealed for the cost', () => {
    const g = mk({ hand: ['OP12-009', ...TWIN] });
    play(g, 'OP12-009');
    accept(g);
    revealTwins(g);
    const jinbe = at(g, 'p1', 'characters', 'OP12-009');
    expect(g.card(jinbe).keywords).toContain('Rush');
    expect(g.power(jinbe)).toBe(5000);
  });
});

describe('OP12-013 Hatchan', () => {
  it('Q6: two Events with the same card number can be revealed for the cost', () => {
    const g = mk({ characters: ['OP12-013'], hand: [...TWIN], costArea: BASE });
    activateAb(g, at(g, 'p1', 'characters', 'OP12-013'), 'activate');
    revealTwins(g);
    option(g, '2');
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(2);
  });
});

describe('OP12-014 Boa Hancock', () => {
  it('Q7: the [On Play] can add a [Monkey.D.Luffy] of any color, not only red', () => {
    const g = game(
      {
        leader: SHC_LEADER,
        hand: ['OP12-014'],
        deck: [V.c1, LUFFY_YELLOW, V.c2, V.c3, V.c4, V.c5],
        costArea: BASE,
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP12-014');
    expect(choices(g)).toEqual([g.find('p1', 'deck', LUFFY_YELLOW)]);
    pick(g, [g.find('p1', 'deck', LUFFY_YELLOW)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([LUFFY_YELLOW]);
  });

  it('Q8: the DON!! given to Hancock go back rested when she is trashed, so they can be the ones given', () => {
    const g = game(
      {
        leader: SHC_LEADER,
        characters: [{ card: 'OP12-014', don: 2 }],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    expect(don(g, 'p1')).toMatchObject({ rested: 0, given: 2 });
    activateAb(g, at(g, 'p1', 'characters', 'OP12-014'), 'activate');
    // Only the Leader is left to receive them: the two DON!! she carried are available (rested).
    option(g, '2');
    expect(g.card(g.leader('p1')).don).toBe(2);
    expect(don(g, 'p1')).toMatchObject({ rested: 0, given: 2, active: 3 });
    expect(trash(g, 'p1')).toEqual(['OP12-014']);
  });
});

describe('OP12-015 Monkey.D.Luffy', () => {
  it('Q9: given DON!! on different cards (Leader and Character, 1 each) count as a total of 2', () => {
    const g = game(
      {
        leader: { card: SHC_LEADER, don: 1 },
        characters: ['OP12-015', { card: SHC.franky4, don: 1 }],
      },
      { leader: PLAIN_BLUE },
    );
    expect(g.power(at(g, 'p1', 'characters', 'OP12-015'))).toBe(4000 + 2000);
  });

  it('Q10: two Events with the same card number can be revealed for the cost', () => {
    const g = mk({ hand: ['OP12-015', ...TWIN, RED_3000], costArea: BASE });
    play(g, 'OP12-015');
    accept(g);
    revealTwins(g);
    pick(g, [g.find('p1', 'hand', RED_3000)]);
    expect(cardsOf(g, 'p1', 'characters')).toContain(RED_3000);
  });
});

describe('OP12-016 To Never Doubt--That Is Power!', () => {
  const ID = 'OP12-016';
  const start = (p1: Record<string, unknown> = {}) =>
    mk({ leader: RAYLEIGH_LEADER, hand: [ID], costArea: { active: 4, rested: 0 }, ...p1 });

  it('Q11: with 1 or fewer active DON!! the [Main] cost cannot be paid, so the effect does not happen', () => {
    const g = start({ costArea: { active: 1, rested: 0 } });
    play(g, ID);
    expect(canAcceptCost(g)).toBe(false);
    decline(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('Q12: without a [Silvers Rayleigh] on the field the [Main] cannot be paid', () => {
    const g = start({ leader: RED_LEADER, characters: [V.c3] });
    play(g, ID);
    expect(canAcceptCost(g)).toBe(false);
  });

  it('Q13: the DON!! can be given to a [Silvers Rayleigh] Character', () => {
    const g = start({ characters: [RAYLEIGH_C] });
    play(g, ID);
    accept(g);
    pick(g, [at(g, 'p1', 'characters', RAYLEIGH_C)]);
    expect(g.card(at(g, 'p1', 'characters', RAYLEIGH_C)).don).toBe(2);
  });
});

describe('OP12-017 Color of Observation Haki', () => {
  const ID = 'OP12-017';
  const deck = [V.c1, V.c4, SHC.franky4, V.c2, V.c3, V.c5];
  const start = (p1: Record<string, unknown> = {}) =>
    mk({
      leader: RAYLEIGH_LEADER,
      hand: [ID],
      deck,
      costArea: { active: 3, rested: 0 },
      ...p1,
    });

  it('Q14: with no active DON!! the [Main] cannot be paid, so the effect does not happen', () => {
    const g = start({ costArea: { active: 0, rested: 3 } });
    play(g, ID);
    expect(canAcceptCost(g)).toBe(false);
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('Q15: without a [Silvers Rayleigh] on the field the [Main] cannot be paid', () => {
    const g = start({ leader: RED_LEADER });
    play(g, ID);
    expect(canAcceptCost(g)).toBe(false);
  });

  it('Q16: the DON!! can be given to a [Silvers Rayleigh] Character', () => {
    const g = start({ characters: [RAYLEIGH_C] });
    play(g, ID);
    accept(g);
    pick(g, [at(g, 'p1', 'characters', RAYLEIGH_C)]);
    expect(g.card(at(g, 'p1', 'characters', RAYLEIGH_C)).don).toBe(1);
    expectDecision(g, 'choose', 'p1');
  });

  it('Q17: a non-red Character with cost 3 or more is not offered (red Event or red Character only)', () => {
    const g = start();
    play(g, ID);
    accept(g);
    // Among the top 4 (V.c1, V.c4, SHC.franky4, V.c2): the red Character is the only candidate.
    expect(choices(g)).toEqual([g.find('p1', 'deck', SHC.franky4)]);
    expect(choices(g)).not.toContain(g.find('p1', 'deck', V.c4));
  });
});

describe('OP12-018 Color of the Supreme King Haki', () => {
  it('Q18: with no active DON!! the [Counter] still gives +2000, but the -1000 to the opponent does not happen', () => {
    const g = counterStep(
      { leader: RAYLEIGH_LEADER, hand: ['OP12-018'], ...donArea(0, 3) },
      { characters: [V.c2] },
      V.c5,
    );
    useCounter(g, 'OP12-018');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
    expect(dec(g)?.kind).toBe('counter');
    endCounter(g);
  });
});

describe('OP12-019 Color of Arms Haki', () => {
  const ID = 'OP12-019';
  const start = (p1: Record<string, unknown> = {}) =>
    mk({ leader: RAYLEIGH_LEADER, hand: [ID], costArea: { active: 3, rested: 0 }, ...p1 });

  it('Q19: with no active DON!! the [Main] cannot be paid', () => {
    const g = start({ costArea: { active: 0, rested: 3 } });
    play(g, ID);
    expect(canAcceptCost(g)).toBe(false);
  });

  it('Q20: without a [Silvers Rayleigh] on the field the [Main] cannot be paid', () => {
    const g = start({ leader: RED_LEADER, characters: [V.c3] });
    play(g, ID);
    expect(canAcceptCost(g)).toBe(false);
  });

  it('Q21: the DON!! can be given to a [Silvers Rayleigh] Character', () => {
    const g = start({ characters: [RAYLEIGH_C, V.c3] });
    play(g, ID);
    accept(g);
    pick(g, [at(g, 'p1', 'characters', RAYLEIGH_C)]);
    expect(g.card(at(g, 'p1', 'characters', RAYLEIGH_C)).don).toBe(1);
    pick(g, [at(g, 'p1', 'characters', V.c3)]);
    expect(g.power(at(g, 'p1', 'characters', V.c3))).toBe(5000 + 1000);
  });
});

describe('OP12-024 Gyukimaru', () => {
  it('Q26: DON!! given 1 each to the Leader and two Characters count as a total of 3', () => {
    const g = game(
      {
        leader: { card: SHC_LEADER, don: 1 },
        characters: [
          { card: 'OP12-024', don: 1 },
          { card: V.c3, don: 1 },
        ],
      },
      { leader: PLAIN_BLUE, characters: [V.c6, V.c7] },
    );
    g.act({
      type: 'attack',
      attacker: at(g, 'p1', 'characters', 'OP12-024'),
      target: g.leader('p2'),
    });
    // Base cost 6 or less: the cost 6 Character is a target, the cost 7 one is not.
    expect(choices(g)).toEqual([g.find('p2', 'characters', V.c6)]);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(true);
  });
});

describe('OP12-027 Koushirou', () => {
  it('Q27: with two active Koushirou K.O.d together by an opponent effect, both can rest to save each other', () => {
    const g = theirs(
      SLASH_LEADER,
      { characters: ['OP12-027', 'OP12-027'] },
      { leader: PLAIN_BLUE },
    );
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent' } });
    // Each one is "other than this Character" for the other: accept both replacements.
    let asked = 0;
    while (dec(g)?.kind === 'optional' && asked < 4) {
      asked++;
      accept(g);
    }
    expect(asked).toBe(2);
    expect(cardsOf(g, 'p1', 'characters')).toEqual(['OP12-027', 'OP12-027']);
    expect(g.zone('p1', 'characters').every((c) => g.card(c.instance).rested)).toBe(true);
  });
});

describe('OP12-028 Kouzuki Hiyori', () => {
  it('Q28: the [Activate: Main] can add a non-green <Slash> card', () => {
    const g = game(
      {
        leader: ZORO_LEADER,
        characters: ['OP12-028'],
        deck: [V.c1, SLASH3, V.c2, V.c4, V.c5, V.c6],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    activateAb(g, at(g, 'p1', 'characters', 'OP12-028'), 'look');
    expect(choices(g)).toContain(g.find('p1', 'deck', SLASH3));
    pick(g, [g.find('p1', 'deck', SLASH3)]);
    expect(hand(g, 'p1')).toEqual([SLASH3]);
  });
});

describe('OP12-034 Perona', () => {
  it('Q29: the [On Play] can add a non-green <Slash> card', () => {
    const g = game(
      {
        leader: ZORO_LEADER,
        hand: ['OP12-034'],
        deck: [V.c1, SLASH3, V.c2, V.c4, V.c5, V.c6],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP12-034');
    expect(choices(g)).toContain(g.find('p1', 'deck', SLASH3));
    pick(g, [g.find('p1', 'deck', SLASH3)]);
    expect(hand(g, 'p1')).toEqual([SLASH3]);
  });
});

describe('OP12-036 Roronoa Zoro', () => {
  it('Q30: effects cannot play it from the hand; it can still be played by paying its cost, or by an effect from the trash', () => {
    const planted = (from: 'hand' | 'trash') =>
      [
        {
          id: 'planted',
          kind: 'activate',
          when: 'activateMain',
          effect: [
            {
              do: {
                play: {
                  what: { from, owner: 'you', filter: { cost: { lte: 4 } }, pick: { upTo: 1 } },
                },
              },
            },
          ],
        },
      ] as unknown as Ability[];
    const g = game(
      { leader: PLAIN_PURPLE, hand: ['OP12-036'], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    g.state = withAbilities(g.state, PLAIN_PURPLE, planted('hand'));
    activateAb(g, g.leader('p1'), 'planted');
    // The effect has nothing it may play from the hand (up to 1: it may only be skipped).
    expect(choices(g)).toEqual([]);
    none(g);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([]);
    // Paying the cost as usual is fine.
    play(g, 'OP12-036');
    expect(cardsOf(g, 'p1', 'characters')).toEqual(['OP12-036']);
    // From the trash an effect may play it.
    const h = game(
      { leader: PLAIN_PURPLE, trash: ['OP12-036'], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    h.state = withAbilities(h.state, PLAIN_PURPLE, planted('trash'));
    activateAb(h, h.leader('p1'), 'planted');
    expect(choices(h)).toEqual([h.find('p1', 'trash', 'OP12-036')]);
    pick(h, [h.find('p1', 'trash', 'OP12-036')]);
    expect(cardsOf(h, 'p1', 'characters')).toEqual(['OP12-036']);
  });
});

describe('OP12-040 Kuzan', () => {
  it("Q31: a card trashed from hand instead of Borsalino's removal counts, so Kuzan's Leader draws", () => {
    const g = borsalinuHit(NAVY_LEADER_040);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(cardsOf(g, 'p1', 'characters')).toContain('OP12-053');
    expect(trash(g, 'p1')).toEqual([V.c1]);
    // Hand was V.c1 + V.c3; one card trashed, one drawn.
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.zone('p1', 'deck')).toHaveLength(9);
  });
});

describe('OP12-041 Sanji', () => {
  const SHC_A = 'OP01-029';
  const SHC_B = 'OP01-030';
  const draw1 = [{ do: { draw: 1 } }] as never;
  const mainOf = (effect: unknown, cost?: unknown[]): Ability =>
    ({
      id: 'm',
      kind: 'activate',
      when: 'main',
      ...(cost ? { cost } : {}),
      effect,
    }) as unknown as Ability;
  const sanji = (me: object = {}) => {
    const g = game(
      {
        leader: 'OP12-041',
        hand: [SHC_A, SHC_B],
        costArea: { active: 3, rested: 0 },
        ...me,
      },
      { leader: PLAIN_PURPLE, characters: [V.c2], costArea: { active: 5, rested: 0 } },
    );
    g.state = withAbilities(g.state, SHC_A, [mainOf(draw1)]);
    return g;
  };
  const use = (g: TestGame) =>
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'activate-event' });

  it('Q32: the Event activated by the effect is trashed', () => {
    const g = sanji();
    use(g);
    pick(g, [g.find('p1', 'hand', SHC_A)]);
    expect(trash(g, 'p1')).toEqual([SHC_A]);
    expect(hand(g, 'p1')).not.toContain(SHC_A);
  });

  it('Q33: the Event costs nothing to activate this way (only the Leader DON!! -1 is paid)', () => {
    const g = sanji();
    use(g);
    pick(g, [g.find('p1', 'hand', SHC_A)]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
  });

  it('Q34: an activation cost in the Event text (OP09-077 DON!! -2) is still paid', () => {
    const g = sanji({ hand: [SHC_A, 'OP09-077'], costArea: { active: 5, rested: 0 } });
    use(g);
    pick(g, [g.find('p1', 'hand', 'OP09-077')]);
    accept(g);
    payDon(g);
    // 5 - 1 (Sanji) - 2 (the Event's DON!! -2); the printed cost 2 was not paid.
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(2);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(cardsOf(g, 'p2', 'characters')).toEqual([]);
  });

  it('Q35: the "When you activate an Event" effect of OP04-053 Page One triggers', () => {
    const g = sanji({ characters: ['OP04-053'] });
    g.state = withAbilities(g.state, 'OP04-053', [
      {
        id: 'page',
        kind: 'auto',
        when: [{ event: 'eventActivated', by: 'you' }],
        effect: [{ do: { draw: 1 } }],
      } as unknown as Ability,
    ]);
    use(g);
    pick(g, [g.find('p1', 'hand', SHC_A)]);
    // The Event drew 1 and Page One drew 1.
    expect(hand(g, 'p1')).toHaveLength(2 - 1 + 2);
  });

  it('Q36: only [Main] effects can be activated: an Event with just a [Counter] is not offered', () => {
    const g = sanji();
    g.state = withAbilities(g.state, SHC_B, []); // OP01-030 is scripted now: it stands in as an unscripted Event
    g.state = withAbilities(g.state, SHC_A, [
      {
        id: 'counter',
        kind: 'activate',
        when: 'counter',
        effect: [
          {
            do: {
              power: {
                target: { from: 'leader', owner: 'you' },
                amount: 2000,
                duration: 'battle',
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    use(g);
    expect(choices(g)).toEqual([]);
    none(g);
    expect(trash(g, 'p1')).toEqual([]);
  });
});

describe('OP12-046 Zephyr (Navy)', () => {
  it('Q37: with 2 cards in hand counting itself, the [On Play] trashes the 1 card left', () => {
    const g = mine({ hand: ['OP12-046', V.c1], costArea: { active: 5, rested: 0 } });
    play(g, 'OP12-046');
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});

describe('OP12-048 Donquixote Rosinante', () => {
  const koOne = { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } };
  const hit = (me: Parameters<typeof mine>[0], target: string) => {
    const g = mine(me, {}, opp);
    plantOpponentEffect(g, koOne);
    pick(g, [g.find('p1', 'characters', target)]);
    return g;
  };

  it('Q38: an already rested Rosinante cannot use the effect', () => {
    const g = hit({ characters: [{ card: 'OP12-048', rested: true }, BN.c4], hand: [V.c2] }, BN.c4);
    expect(cardsOf(g, 'p1', 'characters')).not.toContain(BN.c4);
    expect(trash(g, 'p1')).toEqual([BN.c4]);
  });

  it('Q39: with no cards in hand the effect cannot be used', () => {
    const g = hit({ characters: ['OP12-048', BN.c4], hand: [] }, BN.c4);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(cardsOf(g, 'p1', 'characters')).not.toContain(BN.c4);
  });

  it('Q40: if Rosinante himself would be removed, he can still rest and trash 1 card to stay', () => {
    const g = hit({ characters: ['OP12-048'], hand: [V.c2] }, 'OP12-048');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual(['OP12-048']);
    expect(g.card(g.find('p1', 'characters', 'OP12-048')).rested).toBe(true);
    expect(trash(g, 'p1')).toEqual([V.c2]);
  });
});

describe('OP12-053 Borsalino', () => {
  it("Q41: the card trashed instead of Borsalino's removal counts for Kuzan's draw", () => {
    const g = borsalinuHit(NAVY_LEADER_040);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(cardsOf(g, 'p1', 'characters')).toContain('OP12-053');
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});

describe('OP12-056 Monkey.D.Garp', () => {
  it("Q42: Kuzan's draw only happens after Garp's effect finishes, so the drawn card cannot be played by it", () => {
    // The Leader is OP12-040 Kuzan (the Q&A names OP12-043, the Character of the same name).
    const g = mine({
      leader: NAVY_LEADER_040,
      hand: ['OP12-056', V.c1, BN.c4],
      deck: [BN.c6, V.c2, V.c3],
      costArea: { active: 8, rested: 0 },
    });
    play(g, 'OP12-056');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    // The Garp play step is open: the blue Navy card on top of the deck is not in hand yet.
    expect(choices(g)).toEqual([g.find('p1', 'hand', BN.c4)]);
    pick(g, [g.find('p1', 'hand', BN.c4)]);
    // Now Kuzan draws: the top card (BN.c6) arrives after the play and stays in hand.
    expect(hand(g, 'p1')).toEqual([BN.c6]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual(['OP12-056', BN.c4]);
  });
});

describe('OP12-057 Ice Block Pheasant Peck', () => {
  it('Q43: the [Counter] can be used even when it is the only card in the hand', () => {
    const g = counterStep({ leader: 'ST06-001', hand: ['OP12-057'], ...donArea(3) });
    useCounter(g, 'OP12-057');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 4000);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual(['OP12-057']);
  });
});

describe('OP12-058 I Will Make Whitebeard the King of the Pirates', () => {
  it('Q44: a revealed card that is not played goes back on top of the deck', () => {
    const g = game(
      {
        leader: 'OP02-001',
        hand: ['OP12-058'],
        deck: [WHITEBEARD_CHAR, V.c1, V.c2],
        costArea: { active: 9, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP12-058');
    decline(g);
    expect(cardsOf(g, 'p1', 'deck')).toEqual([WHITEBEARD_CHAR, V.c1, V.c2]);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([]);
  });
});

describe('OP12-059 Concasser', () => {
  it('Q45: with 3 other Events in the trash the [Counter] counts itself as the 4th and gives +4000', () => {
    const g = counterStep({
      leader: 'OP12-041',
      hand: ['OP12-059'],
      trash: [EV, EV, EV],
      ...donArea(3),
    });
    useCounter(g, 'OP12-059');
    if (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 4000);
  });
});

describe('OP12-060 Boeuf Burst', () => {
  it('Q46: with 7 cards in hand including itself, "6 or less cards: draw 2" still draws 2', () => {
    const g = game(
      {
        leader: 'OP12-041',
        hand: ['OP12-060', V.c1, V.c1, V.c1, V.c1, V.c1, V.c1],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP12-060');
    // The second mode: the option ids are asked in label order.
    const d = expectDecision(g, 'choose', 'p1');
    const drawMode = d.options!.find((o) => /draw 2/i.test(o.label))!;
    option(g, drawMode.id);
    expect(hand(g, 'p1')).toHaveLength(6 + 2);
  });
});

describe('OP12-061 Donquixote Rosinante', () => {
  const LAW5 = 'OP04-087';
  const LAW1 = 'ST03-008';
  const start = (handCards: string[]) =>
    game(
      { leader: 'OP12-061', hand: handCards, costArea: { active: 9, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
  const discount = (g: TestGame) => {
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'law-discount' });
    payDon(g);
  };

  it('Q47: with no Life cards the first effect cannot replace the K.O. of [Trafalgar Law]', () => {
    const g = game(
      { leader: 'OP12-061', characters: [{ card: LAW5, rested: true }], life: [] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', LAW5),
    });
    if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
    if (dec(g)?.kind === 'counter') endCounter(g);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(cardsOf(g, 'p1', 'characters')).toEqual([]);
  });

  it('Q48: playing a Character that is not [Trafalgar Law] does not use up the discount', () => {
    const g = start([V.c4, LAW5]);
    discount(g);
    play(g, V.c4);
    const before = don(g, 'p1').active;
    play(g, LAW5);
    expect(before - don(g, 'p1').active).toBe(3); // 5 - 2
  });

  it('Q49: playing a [Trafalgar Law] with cost 3 or less does not use up the discount', () => {
    const g = start([LAW1, LAW5]);
    discount(g);
    play(g, LAW1);
    const before = don(g, 'p1').active;
    play(g, LAW5);
    expect(before - don(g, 'p1').active).toBe(3);
  });

  it('Q50: a [Trafalgar Law] with cost 4 or more played free by another effect does not use up the discount', () => {
    const g = start([V.c1, LAW5, LAW5]);
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'planted',
        kind: 'auto',
        when: ['onPlay'],
        effect: [
          {
            do: {
              play: {
                what: {
                  from: 'hand',
                  owner: 'you',
                  filter: { name: 'Trafalgar Law' },
                  pick: { exactly: 1 },
                },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    discount(g);
    play(g, V.c1);
    pick(g, [g.find('p1', 'hand', LAW5)]);
    expect(cardsOf(g, 'p1', 'characters').sort()).toEqual([LAW5, V.c1].sort());
    const before = don(g, 'p1').active;
    play(g, LAW5);
    expect(before - don(g, 'p1').active).toBe(3);
  });
});

describe('OP12-073 Trafalgar Law', () => {
  it('Q51: with more DON!! than the opponent, no Character gains +1000 power', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP12-073'],
        characters: ['OP01-045', 'OP05-030'],
        costArea: { active: 8, rested: 0 },
      },
      { leader: PLAIN_BLUE, costArea: { active: 2, rested: 0 } },
    );
    play(g, 'OP12-073');
    expect(g.power(g.find('p1', 'characters', 'OP01-045'))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', 'OP12-073'))).toBe(8000);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 7, deck: 2 });
  });
});

describe('OP12-075 Ms. All Sunday', () => {
  it('Q52: the opponent decides whether they add the DON!! card', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: ['OP12-075'], costArea: { active: 4, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c1], costArea: { active: 3, rested: 0 } },
    );
    play(g, 'OP12-075');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    const d = expectDecision(g, 'choose', 'p2');
    const yes = d.options!.find((o) => /add/i.test(o.label) && !/not/i.test(o.label))!;
    option(g, yes.id);
    expect(don(g, 'p2')).toMatchObject({ active: 4 });
    expect(don(g, 'p1')).toMatchObject({ active: 0 });
  });
});

describe('OP12-078 Brochette Blow', () => {
  it('Q53: with more DON!! than the opponent, no Character can be given -3000 power', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: ['OP12-078'], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c5], costArea: { active: 2, rested: 0 } },
    );
    play(g, 'OP12-078');
    expect(dec(g)?.kind).toBe('main');
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(7000);
    expect(hand(g, 'p1')).toEqual([]);
  });
});

describe('OP12-079 Luffy Is the Man Who Will Be King of the Pirates!!!', () => {
  it('Q54: the card added to the hand is not revealed', () => {
    const g = game(
      {
        leader: 'OP02-026',
        hand: ['OP12-079'],
        deck: [V.c1, V.c2, V.c3, V.c4],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP12-079');
    pick(g, [g.find('p1', 'deck', V.c2)]);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    // (The only reveal is the Event itself being played.)
    expect(g.eventsOfType('CardRevealed').filter((e) => e.card === V.c2)).toHaveLength(0);
  });
});

describe('OP12-081 Koala', () => {
  const KOALA = 'OP12-081';
  const C8 = 'OP12-082';
  const oppTurn = { turn: 4, activePlayer: 'p2' } as const;

  it("Q55: a Character played by a Character card's own [Trigger] does not activate the [Once Per Turn]", () => {
    const g = game(
      { leader: KOALA, costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE, life: ['OP13-106', V.c2, V.c3, V.c4] },
    );
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    expect(dec(g)?.kind).toBe('trigger');
    g.act({ type: 'trigger', activate: true });
    expect(cardsOf(g, 'p2', 'characters')).toEqual(['OP13-106']);
    expect(asksUse(g, KOALA)).toBe(false);
    expect(g.life('p2')).toBe(3);
  });

  it('Q56: a Character with base cost 8 or more played by a Character effect makes them add only 1 Life card', () => {
    const g = game(
      { leader: KOALA },
      {
        leader: PLAIN_BLUE,
        hand: [V.c1, C8],
        life: [V.c1, V.c2, V.c3],
        costArea: { active: 10, rested: 0 },
      },
      oppTurn,
    );
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'planted',
        kind: 'auto',
        when: ['onPlay'],
        effect: [{ do: { play: { what: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } } }],
      } as unknown as Ability,
    ]);
    play(g, V.c1);
    pick(g, [g.find('p2', 'hand', C8)]);
    expect(acceptUse(g, KOALA)).toBe(true);
    // One activation only: no second question, a single Life card taken.
    expect(asksUse(g, KOALA)).toBe(false);
    expect(g.life('p2')).toBe(2);
    expect(hand(g, 'p2')).toEqual([V.c1]);
  });

  it('Q57: declining at the first play, the effect can be used after the second Character has finished its [On Play]', () => {
    const SANJI = 'OP06-119';
    const LINLIN = 'OP08-069';
    const g = game(
      { leader: KOALA },
      {
        leader: PLAIN_BLUE,
        hand: [SANJI, LINLIN],
        deck: [V.c4, V.c5, V.c6],
        life: [],
        costArea: { active: 10, rested: 0 },
      },
      oppTurn,
    );
    g.state = withAbilities(g.state, SANJI, [
      {
        id: 'sanji',
        kind: 'auto',
        when: ['onPlay'],
        effect: [
          {
            do: {
              play: {
                what: {
                  from: 'hand',
                  owner: 'you',
                  filter: { name: 'Charlotte Linlin' },
                  pick: { exactly: 1 },
                },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    g.state = withAbilities(g.state, LINLIN, [
      {
        id: 'linlin',
        kind: 'auto',
        when: ['onPlay'],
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
    // Answer whatever p2 owes until Koala's "use this effect?" is asked or the turn is back in Main.
    const advance = () => {
      for (let steps = 0; steps < 8 && !asksUse(g, KOALA) && dec(g)?.kind !== 'main'; steps++) {
        const d = dec(g)!;
        if (d.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
        else if (d.kind === 'choose') pick(g, choices(g).slice(0, 1));
        else if (d.kind === 'optional') g.act({ type: 'optional', accept: true });
        else throw new Error(`unexpected decision ${JSON.stringify(d)}`);
      }
    };
    play(g, SANJI);
    advance();
    // Asked for Sanji's play (or Linlin's, before her [On Play] has resolved): decline.
    declineUse(g, KOALA);
    advance();
    // Asked again once Linlin's [On Play] has put a card in the Life area: use it now.
    expect(asksUse(g, KOALA), `decision: ${JSON.stringify(dec(g))}`).toBe(true);
    expect(g.life('p2')).toBe(1);
    g.act({ type: 'optional', accept: true });
    expect(g.life('p2')).toBe(0);
    expect(hand(g, 'p2')).toEqual([V.c4]);
  });
});

describe('OP12-099 Kalgara', () => {
  const KALGARA = 'OP12-099';
  const hit = (g: TestGame, attacker: string, target: string) => {
    g.act({ type: 'attack', attacker, target });
    passBlock(g);
    endCounter(g);
    takeDamage(g);
  };

  it("Q58: it triggers on a card removed from either player's Life cards", () => {
    const opp = game(
      { leader: PLAIN_PURPLE, characters: [KALGARA], deck: [BLUE, BLUE, BLUE] },
      { leader: PLAIN_BLUE, life: [PURPLE, PURPLE, PURPLE] },
    );
    hit(opp, opp.leader('p1'), opp.leader('p2'));
    expect(hand(opp, 'p1')).toEqual([BLUE]);
    // Your own Life: a planted effect takes your top Life card to your hand.
    const own = game(
      { leader: PLAIN_PURPLE, characters: [KALGARA], life: [V.c2, V.c3], deck: [BLUE, BLUE] },
      { leader: PLAIN_BLUE },
    );
    own.state = withAbilities(own.state, PLAIN_PURPLE, [
      {
        id: 'planted',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              move: {
                what: { from: 'lifeTop', owner: 'you', pick: { exactly: 1 } },
                to: { zone: 'hand' },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    activateAb(own, own.leader('p1'), 'planted');
    expect(own.life('p1')).toBe(1);
    expect(hand(own, 'p1').sort()).toEqual([BLUE, V.c2].sort());
  });

  it('Q59: two Kalgara on one Life removal draw only 1 card in all', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [KALGARA, KALGARA], deck: [BLUE, BLUE, BLUE] },
      { leader: PLAIN_BLUE, life: [PURPLE, PURPLE, PURPLE] },
    );
    hit(g, g.leader('p1'), g.leader('p2'));
    // Both fire together: the player orders them; the second finds the draw barred.
    finishOrder(g);
    expect(g.life('p2')).toBe(2);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });
});

describe('OP12-102 Shirahoshi', () => {
  it('Q60: if she herself would be removed by an opponent effect she can turn the top Life card face-up to stay', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: ['OP12-102'], life: [V.c1, V.c2, V.c3] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } });
    accept(g);
    expect(cardsOf(g, 'p1', 'characters')).toEqual(['OP12-102']);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
  });
});

describe('OP12-118 Jewelry Bonney', () => {
  it('Q61: with 7 or fewer rested cards nothing happens, so no DON!! is set as active either', () => {
    const rested = (card: string) => ({ card, rested: true });
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP12-118', V.c1],
        characters: [rested(V.c1), rested(V.c2)],
        costArea: { active: 10, rested: 0 },
        deck: [V.c2, V.c3, V.c4],
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP12-118');
    // 5 rested DON!! + 2 rested Characters = 7.
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 5 });
  });
});
