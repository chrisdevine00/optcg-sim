/**
 * Official Q&A (OP-18) rulings, one test per ruling that the card's own test does not already
 * assert. The ledger is docs/research/qa-audit/qa_op18.json; `Q<n>` is the row there.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addMost,
  BLUE,
  dec,
  don,
  expectDecision,
  game,
  hand,
  none,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  trash,
  V,
} from '../cards/helpers.ts';
import { candidates, ids, OPP, plantOpponentEffect, settle } from '../cards/helpers-a10g1.ts';
import { ALA2, ALA5, mk, trigGame } from '../cards/helpers-op18-g1.ts';
import { finishBattle, mine, skipRefreshOn } from '../cards/helpers-op18-g2.ts';
import { counterStep, useCounter } from '../cards/helpers-luffyace.ts';
import { koBy } from '../cards/helpers-w3s.ts';
import { CP2, CP_LEADER, VIVI_LEADER } from '../cards/helpers-op18-w2.ts';
import { SHC3, STAGE2, STAGE3, STAGE5 } from '../cards/helpers-op18.ts';

/** P-700 Monkey.D.Luffy: "treated as a card with all card names, types, and attributes". */
const ALL_NAMES_LEADER = 'P-700';
const KO_ONE = { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } };
const KO_TWO = { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 2 } } };

describe('OP18-001 Karoo (Leader)', () => {
  it('Q1: two {Alabasta} Characters K.O.d at once by an opponent effect still draw only 1 card', () => {
    const g = mk({ leader: 'OP18-001', characters: [ALA2, ALA5] }, {}, OPP);
    plantOpponentEffect(g, KO_TWO);
    pick(g, [g.find('p1', 'characters', ALA2), g.find('p1', 'characters', ALA5)]);
    settle(g);
    expect(g.zone('p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toHaveLength(1);
  });
});

describe('OP18-005 Kung Fu Jugon', () => {
  it('Q4: a Leader treated as having all card names counts as a [Kung Fu Jugon]', () => {
    const g = mk({ leader: ALL_NAMES_LEADER, characters: ['OP18-005'] });
    // 0 printed power, +1000 for the Character itself and +1000 for the Leader.
    expect(g.power(g.find('p1', 'characters', 'OP18-005'))).toBe(2000);
  });

  it('Q5: that same Leader lets Koza gain [Rush] and +1000 as if it were [Nefeltari Vivi]', () => {
    const g = mk({ leader: ALL_NAMES_LEADER, characters: ['OP18-006'] });
    const koza = g.find('p1', 'characters', 'OP18-006');
    expect(g.power(koza)).toBe(5000);
    expect(g.card(koza).keywords).toContain('Rush');
  });
});

describe("OP18-018 Let's Go, Karoo!!", () => {
  it('Q8: an {Alabasta} Character played after the [Main] resolved does not get the +1000', () => {
    const g = mk({ hand: ['OP18-018', ALA2], characters: [ALA5] });
    play(g, 'OP18-018');
    expect(g.power(g.find('p1', 'characters', ALA5))).toBe(7000);
    play(g, ALA2);
    expect(g.power(g.find('p1', 'characters', ALA2))).toBe(4000);
  });
});

describe('OP18-019 Quack!!!', () => {
  it('Q9: with no Characters at all the [Main] still gives an opponent Character -3000', () => {
    const g = mk({ hand: ['OP18-019'] }, { characters: [V.c4] });
    expect(g.zone('p1', 'characters')).toEqual([]);
    play(g, 'OP18-019');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(3000);
  });
});

/** "You may [pay all your Life]": with no Life the payment is refused, so the player declines. */
const refuseUnpayable = (g: Parameters<typeof dec>[0]) => {
  const player = dec(g)!.player;
  expect(g.isLegal({ type: 'optional', accept: true, player })).toBe(false);
  g.act({ type: 'optional', accept: false, player });
};

describe('OP18-020 Stop Fighting!!!', () => {
  // The official answer: with 0 Life cards the effect cannot be used at all. The engine's
  // `lifeToHand { n: 'all' }` cost is payable with none (M6b-Q97, engine/src/effects/eval.ts), so
  // the Counter resolves and gives -5000. The card's own test still asserts that reading.
  it('Q10: with 0 Life cards the [Counter] cannot be used: no -5000 to the opponent', () => {
    const g = counterStep(
      { leader: VIVI_LEADER, hand: ['OP18-020'], life: [], costArea: { active: 1, rested: 0 } },
      { characters: [V.c3] },
    );
    const attacker = g.find('p2', 'characters', V.c7);
    const offered = g.legal().some((a) => a.type === 'activate' && a.ability === 'counter');
    if (offered) {
      useCounter(g, 'OP18-020');
      if (dec(g)?.kind === 'optional') refuseUnpayable(g);
    }
    expect(g.power(attacker)).toBe(9000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });
});

describe('OP18-022 Monkey.D.Luffy (Leader)', () => {
  it('Q12: a Leader set active by its [When Attacking] and still active next turn simply stays active', () => {
    const g = mk({ leader: { card: 'OP18-022', don: 3 } });
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    accept(g);
    finishBattle(g);
    expect(skipRefreshOn(g, g.leader('p1'))).toBe(1);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });
});

describe('OP18-026 Sanji', () => {
  it('Q13: Sanji removed by an opponent effect can be trashed by his own effect instead', () => {
    const g = mk({ characters: ['OP18-026'] }, {}, OPP);
    plantOpponentEffect(g, KO_ONE);
    pick(g, [g.find('p1', 'characters', 'OP18-026')]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(ids(g, 'p1', 'trash')).toEqual(['OP18-026']);
    // Trashed by his own effect: it is not a K.O.
    expect(g.events.some((e) => e.type === 'KO')).toBe(false);
  });
});

describe('OP18-029 Tony Tony.Chopper', () => {
  it('Q14: Chopper set active by his [When Attacking] and still active next turn simply stays active', () => {
    const g = mine({ characters: ['OP18-029'], costArea: { active: 0, rested: 3 } });
    const chopper = g.find('p1', 'characters', 'OP18-029');
    g.act({ type: 'attack', attacker: chopper, target: g.leader('p2') });
    addMost(g);
    finishBattle(g);
    expect(g.card(chopper).rested).toBe(false);
    expect(skipRefreshOn(g, chopper)).toBe(1);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.card(chopper).rested).toBe(false);
  });
});

describe('OP18-031 Nico Robin', () => {
  const hitBy = (
    chars: NonNullable<NonNullable<Parameters<typeof mk>[0]>['characters']>,
    target: string,
  ) => {
    const g = mk({ characters: chars }, {}, OPP);
    plantOpponentEffect(g, KO_ONE);
    pick(g, [g.find('p1', 'characters', target)]);
    return g;
  };

  it('Q15: an active Robin removed by an opponent effect can rest herself instead', () => {
    const g = hitBy(['OP18-031'], 'OP18-031');
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP18-031']);
    expect(g.card(g.find('p1', 'characters', 'OP18-031')).rested).toBe(true);
  });

  it('Q16: an already rested Robin cannot rest herself to save one of your Characters', () => {
    const g = hitBy([{ card: 'OP18-031', rested: true }, SHC3], SHC3);
    expect(g.decider).toBe('p2');
    expect(dec(g)?.kind).not.toBe('optional');
    expect(ids(g, 'p1', 'trash')).toEqual([SHC3]);
  });

  it("Q17: the [End of Your Turn] sets only your own DON!! active, never the opponent's", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: ['OP18-031'], costArea: { active: 0, rested: 2 } },
      { leader: PLAIN_BLUE, costArea: { active: 0, rested: 2 } },
    );
    g.act({ type: 'endTurn' });
    // The effect sets "your" DON!!: the opponent's two rested DON!! are not touched and not offered.
    expect(don(g, 'p2')).toMatchObject({ active: 0, rested: 2 });
    for (let i = 0; i < 4 && g.decider === 'p1' && dec(g)?.kind === 'choose'; i++) {
      const d = dec(g)!;
      if (d.options?.length) g.act({ type: 'pick', choice: { option: d.options[0]!.id } });
      else g.act({ type: 'done' });
    }
    const set = g.events.filter((e) => e.type === 'SetActive' && 'don' in e);
    expect(set.map((e) => (e as unknown as { player: string }).player)).toEqual(['p1']);
  });
});

describe('OP18-034 Franky', () => {
  it('Q18: the [On Play] can play a {Straw Hat Crew} Stage with a cost of 5 or less from the hand', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP18-034', STAGE2, STAGE5],
        costArea: { active: 6, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP18-034');
    expect(candidates(g)).toContain(g.find('p1', 'hand', STAGE2));
    pick(g, [g.find('p1', 'hand', STAGE2)]);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([STAGE2]);
  });
});

describe('OP18-037 Yokozuna', () => {
  it("Q19: the [On K.O.] can rest an opponent's Stage, Leader or DON!! card, not only a Character", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: ['OP18-037'] },
      {
        leader: PLAIN_BLUE,
        characters: [V.c3],
        stage: STAGE3,
        costArea: { active: 2, rested: 0 },
      },
    );
    koBy(g, 'p1', 'OP18-037', 'p2');
    const picks = g.legal().filter((a) => a.type === 'pick');
    const asText = (c: unknown) => JSON.stringify(c);
    // The Leader, the Character, the Stage and a DON!! card are all offered.
    expect(picks.some((a) => a.type === 'pick' && a.choice === g.leader('p2'))).toBe(true);
    expect(picks.some((a) => a.type === 'pick' && a.choice === g.find('p2', 'stage', STAGE3))).toBe(
      true,
    );
    expect(
      picks.some((a) => a.type === 'pick' && a.choice === g.find('p2', 'characters', V.c3)),
    ).toBe(true);
    const donPick = picks.find((a) => a.type === 'pick' && typeof a.choice !== 'string');
    expect(donPick, asText(picks)).toBeDefined();
    g.act(donPick!);
    expect(don(g, 'p2')).toMatchObject({ active: 1, rested: 1 });
  });
});

describe('OP18-041 Ms. All Sunday (Leader)', () => {
  it('Q21: the draw cannot be refused: no "you may" is asked', () => {
    const g = game(
      { leader: 'OP18-041', characters: ['OP01-083'] },
      { leader: PLAIN_BLUE, hand: [V.c1, V.c2] },
    );
    koBy(g, 'p1', 'OP01-083', 'p2');
    expect(hand(g, 'p1')).toEqual([BLUE]);
    // The only decision left is the opponent's choice of the card to trash.
    expect(dec(g)?.kind).not.toBe('optional');
    expectDecision(g, 'choose', 'p2');
  });
});

describe('OP18-046 Mr.0 & Ms. All Sunday', () => {
  it('Q23: each target may be given 0, 1 or 2 rested DON!!, so giving none at all is allowed', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP18-046'],
        characters: [V.c3],
        costArea: { active: 9, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP18-046');
    for (let i = 0; i < 3; i++) {
      const d = expectDecision(g, 'choose', 'p1');
      expect(d.options?.map((o) => o.label)).toEqual(['2 DON!!', '1 DON!!', 'None']);
      g.act({ type: 'pick', choice: { option: d.options!.at(-1)!.id } });
    }
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(g.card(g.find('p1', 'characters', V.c3)).don).toBe(0);
    expect(g.card(g.find('p1', 'characters', 'OP18-046')).don).toBe(0);
    expect(don(g, 'p1').rested).toBe(9); // all spent on the card's own cost, none given away
  });
});

describe('OP18-051 Mr.4 & Miss.MerryChristmas', () => {
  // Rest 5 DON!!: the card costs 2, so 7 active DON!! leave exactly 5 to rest.
  const start = (theirs: string[], mineOnField: string[] = []) => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP18-051'],
        characters: mineOnField,
        costArea: { active: 7, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: theirs },
    );
    play(g, 'OP18-051');
    accept(g);
    return g;
  };
  const pickBoth = (g: ReturnType<typeof start>, low: string, high: string) => {
    // The two slots are "cost 5 or less" and "cost 6 or less": the engine asks the 5 slot first.
    pick(g, [low as never]);
    pick(g, [high as never]);
  };

  it("Q24: one of my Characters and one of the opponent's go to the bottom of their own owners' decks", () => {
    const g = start([V.c5], [V.c4]);
    pickBoth(g, g.find('p1', 'characters', V.c4), g.find('p2', 'characters', V.c5));
    // One card for each owner: nothing to order.
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'deck').at(-1)?.card).toBe(V.c4);
    expect(g.zone('p2', 'deck').at(-1)?.card).toBe(V.c5);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP18-051']);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
  });

  it("Q24 (both are the opponent's): the opponent, as owner of both cards, orders them", () => {
    const g = start([V.c6, V.c5]);
    pickBoth(g, g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c6));
    expectDecision(g, 'order', 'p2');
    settle(g);
    expect(
      g
        .zone('p2', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c5, V.c6].sort());
    expect(dec(g)?.player).toBe('p1');
  });

  it('Q24 (both are mine): I order them myself', () => {
    const g = start([], [V.c6, V.c5]);
    pickBoth(g, g.find('p1', 'characters', V.c5), g.find('p1', 'characters', V.c6));
    expectDecision(g, 'order', 'p1');
    settle(g);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c5, V.c6].sort());
  });

  it('Q24 (the pair is reachable in either field order): a cost 6 and a cost 5 Character are both placed', () => {
    // Whichever of the two the first prompt offers, the other is still choosable afterwards.
    const g = start([V.c5, V.c6]);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(candidates(g)).toContain(g.find('p2', 'characters', V.c6));
    pick(g, [g.find('p2', 'characters', V.c6)]);
    settle(g);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
  });
});

describe('OP18-054 Mr.8 & Ms. Monday', () => {
  it('Q25: Mr.8 himself removed by an opponent effect can be saved by trashing 1 card from the hand', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: ['OP18-054'], hand: [V.c1] },
      { leader: PLAIN_BLUE },
      OPP,
    );
    plantOpponentEffect(g, KO_ONE);
    pick(g, [g.find('p1', 'characters', 'OP18-054')]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP18-054']);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });
});

describe('OP18-056 Mr.13 & Ms.Friday', () => {
  it('Q26: a different Mr.13 already on the field can be placed at the bottom of the deck as the cost', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP18-056'],
        characters: ['OP18-056'],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE, hand: [V.c1, V.c2] },
    );
    const before = g.find('p1', 'characters', 'OP18-056');
    play(g, 'OP18-056');
    accept(g);
    // The older copy is the only other {Baroque Works} Character: it is the cost.
    expect(g.zone('p1', 'deck').at(-1)?.card).toBe('OP18-056');
    expect(g.zone('p1', 'characters').map((c) => c.instance)).not.toContain(before);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    // And the opponent trashes 1 card of their own choice.
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c1)]);
    expect(trash(g, 'p2')).toEqual([V.c1]);
  });
});

describe('OP18-061 Iceburg', () => {
  it('Q27: the [On Play] can add a Stage card that is not {Water Seven}', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP18-061'],
        deck: [STAGE5, BLUE, BLUE, BLUE, BLUE, BLUE],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP18-061');
    expect(candidates(g)).toEqual([g.find('p1', 'deck', STAGE5)]);
    pick(g, [g.find('p1', 'deck', STAGE5)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([STAGE5]);
  });
});

describe('OP18-071 Trebol', () => {
  it('Q28: Trebol himself removed by an opponent effect can be saved by DON!! -1', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: ['OP18-071'], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE },
      OPP,
    );
    plantOpponentEffect(g, KO_ONE);
    pick(g, [g.find('p1', 'characters', 'OP18-071')]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP18-071']);
    expect(don(g, 'p1').deck).toBe(8);
  });
});

describe('OP18-076 Shark Submerge 3', () => {
  it('Q29: a Leader of 6000 base power lowered to 5000 by another effect can still be given +1000', () => {
    // OP02-001 (6000 power) is inert on the opponent's turn.
    const g = game(
      { leader: 'OP02-001', stage: 'OP18-076' },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      OPP,
    );
    plantOpponentEffect(g, {
      power: { target: { from: 'leader', owner: 'opponent' }, amount: -1000, duration: 'thisTurn' },
    });
    expect(g.power(g.leader('p1'))).toBe(5000);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});

describe('OP18-078 Mini-Merry', () => {
  it('Q30: the [Activate: Main] gives rested DON!! to at most 4 cards in total, never 5', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        stage: 'OP18-078',
        characters: [V.c1, V.c2, V.c3, V.c4],
        costArea: { active: 0, rested: 5 },
      },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'activate', card: g.find('p1', 'stage', 'OP18-078'), ability: 'give-don' });
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(4);
    const all = [
      g.leader('p1'),
      ...[V.c1, V.c2, V.c3, V.c4].map((c) => g.find('p1', 'characters', c)),
    ];
    pick(g, all.slice(0, 4));
    // The fifth cannot be added: the choice is full and the 5th DON!! stays rested in the cost area.
    expect(don(g, 'p1').rested).toBe(1);
    expect(g.card(all[4]!).don).toBe(0);
  });
});

describe('OP18-089 Dorry', () => {
  it('Q31: the opponent chooses which card they trash from their hand', () => {
    const g = mine(
      { hand: ['OP18-089', BLUE], costArea: { active: 5, rested: 0 } },
      {
        hand: [V.c1, V.c2],
      },
    );
    play(g, 'OP18-089');
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(g.decider).toBe('p2');
    pick(g, [g.find('p2', 'hand', V.c1)]);
    expect(trash(g, 'p2')).toEqual([V.c1]);
  });
});

/** A Trigger revealed from Life when the Leader has no "CP" type: nothing at all happens. */
const noCpTrigger = (card: string, expectUntouched: (g: ReturnType<typeof trigGame>) => void) => {
  const g = trigGame(card, { leader: PLAIN_PURPLE, deck: [V.c1, V.c2] });
  g.act({ type: 'trigger', activate: true });
  // No draw, no choice: the whole [Trigger] needs a "CP" Leader.
  expect(hand(g, 'p1')).toEqual([]);
  expect(dec(g)?.kind).not.toBe('choose');
  expectUntouched(g);
};

describe('OP18-099 Kaku', () => {
  it('Q32: without a "CP" Leader the [Trigger] does nothing: no draw and no Character placed', () => {
    noCpTrigger('OP18-099', (g) => {
      expect(g.zone('p2', 'characters')).toHaveLength(1);
      expect(g.zone('p2', 'deck')).toHaveLength(10);
    });
  });
});

describe('OP18-100 Kalifa', () => {
  it('Q33: without a "CP" Leader the [Trigger] does nothing: no draw and nothing rested', () => {
    noCpTrigger('OP18-100', (g) => {
      expect(g.card(g.leader('p2')).rested).toBe(false);
      expect(g.card(g.find('p2', 'characters', V.c7)).rested).toBe(true); // it attacked
    });
  });
});

describe('OP18-103 Jabra', () => {
  it('Q34: without a "CP" Leader the [Trigger] does nothing: no draw and no Character placed', () => {
    noCpTrigger('OP18-103', (g) => {
      expect(g.zone('p2', 'characters')).toHaveLength(1);
      expect(g.zone('p2', 'deck')).toHaveLength(10);
    });
  });
});

describe('OP18-105 Spandam', () => {
  it('Q35: after the revealed card used its [Trigger] it is back in the hand and Spandam is trashed', () => {
    // OP18-116 is an Event: played from Life it would go to the trash, revealed it must not.
    const g = trigGame('OP18-105', { leader: CP_LEADER, hand: ['OP18-116', CP2] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', 'OP18-116')]);
    pick(g, [g.find('p2', 'characters', V.c7)]); // its [Trigger]: rest up to 1 of their Characters
    expect(g.card(g.find('p2', 'characters', V.c7)).rested).toBe(true);
    expect(hand(g, 'p1').sort()).toEqual(['OP18-116', CP2].sort());
    expect(trash(g, 'p1')).toEqual(['OP18-105']);
  });
});

describe('OP18-113 Rob Lucci', () => {
  it('Q36: without a "CP" Leader the [Trigger] does nothing: no draw and no Character placed', () => {
    noCpTrigger('OP18-113', (g) => {
      expect(g.zone('p2', 'characters')).toHaveLength(1);
      expect(g.zone('p2', 'deck')).toHaveLength(10);
    });
  });
});

describe('OP18-117 Buster Call', () => {
  // The official answer: with 0 Life cards nothing happens and the Event is trashed. The engine's
  // `trashLife { n: 'all' }` cost is payable with none (M6b-Q97, eval.ts and run.ts), so with a
  // [Spandam] Leader it asks "you may", and accepting trashes every Character and plays Vice Admirals.
  it('Q37: with 0 Life cards the [Main] does nothing and the card is trashed', () => {
    const g = game(
      {
        leader: 'OP18-079',
        hand: ['OP18-117'],
        life: [],
        characters: ['OP18-100'],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c4] },
    );
    g.act({ type: 'playCard', card: g.find('p1', 'hand', 'OP18-117') });
    if (dec(g)?.kind === 'optional') refuseUnpayable(g);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP18-100']);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4]);
    expect(ids(g, 'p1', 'trash')).toEqual(['OP18-117']);
  });
});

describe('OP18-119 Saint Shamrock', () => {
  it('Q38: played from the trash by its own [On K.O.] it counts as played this turn for [Activate: Main]', () => {
    const g = game(
      { leader: 'OP18-060', characters: ['OP18-119'], hand: [BLUE], trash: ['OP18-085'] },
      { leader: PLAIN_BLUE },
    );
    koBy(g, 'p1', 'OP18-119', 'p2');
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    // The Leader, Saint Gunko, draws 2 when a Character is played from the trash, then trashes 1.
    pick(g, [g.zone('p1', 'hand')[0]!.instance]);
    const shamrock = g.find('p1', 'characters', 'OP18-119');
    g.act({ type: 'activate', card: shamrock, ability: 'play-holy-knight' });
    pick(g, [g.find('p1', 'trash', 'OP18-085')]);
    expect(ids(g, 'p1', 'characters').sort()).toEqual(['OP18-085', 'OP18-119'].sort());
  });
});
