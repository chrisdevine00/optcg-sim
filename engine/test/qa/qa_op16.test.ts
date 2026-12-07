/**
 * Bandai's official OP-16 Q&A (qa_op16.pdf, 2026-10-30) checked against the engine, ruling by ruling.
 * Ledger: docs/research/qa-audit/qa_op16.json (rows keyed by `n`, the order in the PDF).
 */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import {
  accept,
  BLUE,
  decline,
  endCounter,
  expectDecision,
  game,
  hand,
  none,
  option,
  passBlock,
  pick,
  play,
  PLAIN_BLUE,
  takeDamage,
  don,
  payDon,
  PURPLE,
  trash,
  V,
} from '../cards/helpers.ts';
import {
  ACE_LEADER,
  BIG10,
  canAccept,
  canActivate,
  IMPEL_V,
  offers,
  RED_LEADER,
  SHANKS_V,
  WB7,
  WB8,
  WB9,
  WB_LEADER,
} from '../cards/helpers-op16g1.ts';
import { BLACK_8000, trig, TRIG_EVENT } from '../cards/helpers-op16g4.ts';
import { WITH_TRIGGER } from '../cards/helpers-w7c2.ts';
import { oppAttack } from '../cards/helpers-op17g1.ts';
import { IMPEL_4, PRISONER, activate, koBy } from '../cards/helpers-w3s.ts';
import { mine, MR3_G } from '../cards/helpers-op16g2.ts';
import { settle } from '../cards/helpers-op16g3.ts';
import { counterStep, useCounter } from '../cards/helpers-luffyace.ts';
import { acceptUse } from '../cards/helpers-w57.ts';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import { plantOpponentEffect } from '../cards/helpers-rgl-penel.ts';
import { ATMOS } from '../cards/helpers-op17g1.ts';
import { ids, NAVY1, orderAll as orderAllHr } from '../cards/helpers-hancock-rosi.ts';

/** A hand of only 7000 and 9000 power Characters cannot pay "Character card with 8000 power". */
const NEAR = [WB7, WB9];

/**
 * "A Character card with 8000 power" means exactly 8000: with only 7000 / 9000 power Characters
 * in hand the optional cost cannot be accepted, with an 8000 one it can.
 */
function exactly8000(
  card: string,
  active: number,
  opp: Parameters<typeof game>[1]['characters'] = [],
  need: string[] = [WB8],
) {
  const mk = (cards: string[]) =>
    game(
      { leader: RED_LEADER, hand: [card, ...cards], costArea: { active, rested: 0 } },
      { leader: PLAIN_BLUE, characters: opp },
    );
  const near = mk(NEAR);
  play(near, card);
  expect(canAccept(near)).toBe(false);
  const exact = mk(need);
  play(exact, card);
  expect(canAccept(exact)).toBe(true);
}

describe('OP16-001 Portgas.D.Ace', () => {
  it('Q1: a Whitebeard Pirates Character with 7000 power or less cannot be given [Rush]', () => {
    const g = game({ leader: ACE_LEADER, characters: [WB7, V.c1] }, { leader: PLAIN_BLUE });
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'rush' });
    expect(offers(g, g.find('p1', 'characters', WB7))).toBe(false);
    expect(offers(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expectDecision(g, 'main', 'p1'); // nobody is eligible, so there is nothing to choose
    expect(g.card(g.find('p1', 'characters', WB7)).keywords).not.toContain('Rush');
  });
});

describe('OP16-002 Izo', () => {
  it('Q2: "Character card with 8000 power" means exactly 8000, not 7000 or less nor 9000 or more', () => {
    exactly8000('OP16-002', 1);
  });
});

describe('OP16-003 Edward.Newgate', () => {
  it('Q3: "Character cards with 8000 power" means exactly 8000 (two 8000s are needed)', () => {
    exactly8000('OP16-003', 8, [], [WB8, 'OP16-016']);
    // Two 8000 cards plus a near miss: the near miss is never offered as one of the two.
    const g = game(
      {
        leader: WB_LEADER,
        hand: ['OP16-003', WB8, 'OP16-016', WB7, WB9],
        costArea: { active: 8, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
    );
    play(g, 'OP16-003');
    accept(g);
    expect(offers(g, g.find('p1', 'hand', WB7))).toBe(false);
    expect(offers(g, g.find('p1', 'hand', WB9))).toBe(false);
  });

  it('Q4: a Leader that already has [Double Attack] keeps it and still gets +2000 power on your turn', () => {
    // OP06-022 Yamato: printed [Double Attack], 5000 power.
    const g = game({ leader: 'OP06-022', characters: ['OP16-003'] }, { leader: PLAIN_BLUE });
    const leader = g.leader('p1');
    expect(g.card(leader).keywords).toContain('Double Attack');
    expect(g.power(leader)).toBe(7000);
    // And the Double Attack still deals 2 damage.
    g.act({ type: 'attack', attacker: leader, target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    takeDamage(g);
    expect(g.life('p2')).toBe(1);
  });
});

describe('OP16-007 Jozu', () => {
  it('Q5: "Character card with 8000 power" means exactly 8000', () => {
    exactly8000('OP16-007', 7, [V.c3]);
  });
});

describe('OP16-008 Squard', () => {
  it('Q6: "10000 base power" means exactly 10000: 9000 (even with a DON!!) and 12000 do not qualify', () => {
    const g = game(
      {
        leader: RED_LEADER,
        hand: ['OP16-008'],
        characters: [BIG10, SHANKS_V, { card: WB9, don: 1 }, 'P-041'],
        costArea: { active: 5, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c6] },
    );
    play(g, 'OP16-008');
    accept(g);
    expect(offers(g, g.find('p1', 'characters', BIG10))).toBe(true);
    expect(offers(g, g.find('p1', 'characters', SHANKS_V))).toBe(true);
    expect(offers(g, g.find('p1', 'characters', WB9))).toBe(false);
    expect(offers(g, g.find('p1', 'characters', 'P-041'))).toBe(false);
  });
});

describe('OP16-009 Speed Jil', () => {
  it('Q7: "Character card with 8000 power" means exactly 8000', () => {
    exactly8000('OP16-009', 4);
  });
});

describe('OP16-010 Namule', () => {
  it('Q8: "Character card with 8000 power" means exactly 8000', () => {
    exactly8000('OP16-010', 1);
  });
});

describe('OP16-011 Vista', () => {
  it('Q9: "Character card with 8000 power" means exactly 8000', () => {
    exactly8000('OP16-011', 6);
  });
});

describe('OP16-014 Marco', () => {
  it('Q10: the [On K.O.] cost "Character card with 8000 power" means exactly 8000', () => {
    const koed = (handCards: string[]) => {
      const g = game(
        { leader: RED_LEADER, hand: handCards, characters: [{ card: 'OP16-014', rested: true }] },
        { leader: PLAIN_BLUE, characters: [V.c7] },
        { turn: 4, activePlayer: 'p2' },
      );
      g.act({
        type: 'attack',
        attacker: g.find('p2', 'characters', V.c7),
        target: g.find('p1', 'characters', 'OP16-014'),
      });
      passBlock(g);
      endCounter(g);
      return g;
    };
    expect(canAccept(koed(NEAR))).toBe(false);
    expect(canAccept(koed([WB8]))).toBe(true);
  });

  it('Q11: when Marco and another Character would be removed together, one use makes it only Marco that is K.O.d', () => {
    const g = game(
      { leader: RED_LEADER, characters: ['OP16-014', ATMOS] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, {
      move: {
        what: { from: 'characters', owner: 'opponent', pick: { upTo: 2 } },
        to: { zone: 'hand' },
      },
    });
    pick(g, [g.find('p1', 'characters', 'OP16-014'), g.find('p1', 'characters', ATMOS)]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    // Only Marco was K.O.d; the other Character was not returned to hand and stays on the field.
    expect(trash(g, 'p1')).toEqual(['OP16-014']);
    expect(ids(g, 'p1', 'characters')).toEqual([ATMOS]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});

describe('OP16-015 Monkey.D.Luffy', () => {
  it('Q12: the trash cost "Character card with 8000 power" means exactly 8000', () => {
    expect(canAccept(oppAttack({ leader: ACE_LEADER, hand: NEAR, characters: ['OP16-015'] }))).toBe(
      false,
    );
    expect(
      canAccept(oppAttack({ leader: ACE_LEADER, hand: [WB8], characters: ['OP16-015'] })),
    ).toBe(true);
  });
});

describe('OP16-018 Rockstar', () => {
  it('Q13: with no Character card of 6000 power or more in hand, the replacement is unavailable and the Character is K.O.d', () => {
    const g = game(
      {
        leader: RED_LEADER,
        hand: [V.c3, V.c1], // 5000 and 3000 power Characters, an Event-free hand
        characters: ['OP16-018', { card: 'OP09-016', rested: true }],
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', 'OP09-016'),
    });
    passBlock(g);
    endCounter(g);
    // The prompt may still be asked (the hand stays hidden) but it cannot be accepted.
    expect(canAccept(g)).toBe(false);
    if (g.legal().some((a) => a.type === 'optional')) decline(g);
    expect(trash(g, 'p1')).toContain('OP09-016');
    expect(ids(g, 'p1', 'characters')).toEqual(['OP16-018']);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});

describe("OP16-019 Let's Show 'Em What We're Made Of!!", () => {
  it('Q14: "Character cards ... and 8000 power" means exactly 8000', () => {
    const g = game(
      {
        leader: RED_LEADER,
        hand: ['OP16-019', ...NEAR, WB8],
        costArea: { active: 9, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP16-019');
    expect(offers(g, g.find('p1', 'hand', WB8))).toBe(true);
    expect(offers(g, g.find('p1', 'hand', WB7))).toBe(false);
    expect(offers(g, g.find('p1', 'hand', WB9))).toBe(false);
  });
});

describe("OP16-020 If You're Coming with Me... Kiss Your Lives Goodbye!!", () => {
  it('Q15: "Character card with 8000 power" means exactly 8000', () => {
    exactly8000('OP16-020', 1);
  });
});

/** Yellow {Land of Wano} Leader and the cost 8 [Marshall.D.Teach] hand card. */
const WANO_LEADER_Y = 'ST09-001';
const TEACH_C = 'OP09-092';

/** A vanilla that carries the planted effects of these tests. */
const PURPLE_SRC = 'ST05-007';

/** P-900 Monkey.D.Luffy: the sealed-event Leader "treated as a card with all card names, types, and attributes". */
const ALL_LEADER = 'P-900';
const rested = (card: string) => ({ card, rested: true });

describe('OP16-022 Monkey.D.Luffy (Leader)', () => {
  it('Q16: with no Characters on the field the DON!! cannot be set active', () => {
    const g = game(
      { leader: 'OP16-022', costArea: { active: 0, rested: 3 } },
      { leader: PLAIN_BLUE },
    );
    expect(canActivate(g, g.leader('p1'), 'set-don')).toBe(false);
    // Control: with an {Impel Down} Character alone the ability is available.
    const h = game(
      { leader: 'OP16-022', characters: [IMPEL_4], costArea: { active: 0, rested: 3 } },
      { leader: PLAIN_BLUE },
    );
    expect(canActivate(h, h.leader('p1'), 'set-don')).toBe(true);
  });
});

describe('OP16-025 Bunkov', () => {
  it('Q17: a Leader treated as every card name counts as [Antlerkov]: the Character is played without one', () => {
    const g = game(
      { leader: ALL_LEADER, hand: [V.c1, V.c3], characters: ['OP16-025'] },
      { leader: PLAIN_BLUE },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'OP16-025'),
      target: g.leader('p2'),
    });
    expectDecision(g, 'choose', 'p1');
    expect(offers(g, g.find('p1', 'hand', V.c1))).toBe(true);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP16-025', V.c1]);
  });
});

describe('OP16-026 Emporio.Ivankov', () => {
  it('Q18: taking no {Impel Down} card still allows playing a Character with a cost of 2 or less', () => {
    // No {Impel Down} card among the top 3: nothing to take, the play step still comes.
    const g = game(
      {
        leader: RED_LEADER,
        hand: ['OP16-026', V.c2],
        deck: [V.c3, V.c5, V.c6, BLUE, BLUE],
        costArea: { active: 4, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP16-026');
    none(g);
    orderAllHr(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP16-026', V.c2]);
    // Same when an {Impel Down} card is on offer and the player simply declines to take it.
    const h = game(
      {
        leader: RED_LEADER,
        hand: ['OP16-026', V.c2],
        deck: [IMPEL_V, V.c3, V.c5, BLUE, BLUE],
        costArea: { active: 4, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(h, 'OP16-026');
    none(h);
    orderAllHr(h);
    pick(h, [h.find('p1', 'hand', V.c2)]);
    expect(ids(h, 'p1', 'characters')).toEqual(['OP16-026', V.c2]);
  });
});

describe('OP16-029 Antlerkov', () => {
  it('Q19: a Leader treated as every card name counts as [Bunkov]: the Character is played without one', () => {
    const g = game(
      { leader: ALL_LEADER, hand: [V.c1, V.c3], characters: ['OP16-029'] },
      { leader: PLAIN_BLUE },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'OP16-029'),
      target: g.leader('p2'),
    });
    expectDecision(g, 'choose', 'p1');
    expect(offers(g, g.find('p1', 'hand', V.c1))).toBe(true);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP16-029', V.c1]);
  });
});

describe('OP16-033 Morley', () => {
  it('Q20: when an active Morley would be K.O.d it may rest itself and 1 other card instead', () => {
    const g = game(
      { leader: RED_LEADER, characters: ['OP16-033'] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, {
      ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
    });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    // Morley and the Leader are the only 2 cards that can be rested, so both are (no choice is asked).
    const morley = g.find('p1', 'characters', 'OP16-033');
    expect(ids(g, 'p1', 'characters')).toEqual(['OP16-033']);
    expect(g.card(morley).rested).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(trash(g, 'p1')).toEqual([]);
  });
});

describe('OP16-034 Monkey.D.Luffy', () => {
  const power = (chars: string[]) => {
    const g = game(
      { leader: 'OP16-022', characters: [{ card: 'OP16-034', don: 1 }, ...chars] },
      { leader: PLAIN_BLUE },
    );
    return g.power(g.find('p1', 'characters', 'OP16-034'));
  };

  it('Q21: as the only Character with 1 DON!! given, it still gets +1000 (itself counts)', () => {
    expect(power([])).toBe(0 + 1000 + 1000);
  });

  it('Q22: with one [Rosinante & Law] the extra names do not add up: 2 different card names, +2000', () => {
    expect(power(['EB04-038'])).toBe(1000 + 2000);
  });

  it('Q23: two [Rosinante & Law] are the same card name: still +2000', () => {
    expect(power(['EB04-038', 'EB04-038'])).toBe(1000 + 2000);
  });

  it('Q24: with a [Trafalgar Law] and a [Rosinante & Law] there are 3 different card names: +3000', () => {
    expect(power(['OP13-031', 'EB04-038'])).toBe(1000 + 3000);
  });
});

describe('OP16-035 Roronoa Zoro', () => {
  it('Q25: resting none of the opponent cards still allows the trash and giving the rested DON!!', () => {
    const g = mine({ hand: ['OP16-035', V.c1] }, { characters: [V.c3] });
    play(g, 'OP16-035');
    none(g); // rest up to 1 of the opponent's cards: choose nothing
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    option(g, '3');
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.card(g.leader('p1')).don).toBe(3);
  });
});

describe('OP16-040 Gum-Gum Hammer Rifle', () => {
  it('Q26: [Mr.3(Galdino)] on the opponent field does not count: nothing is prevented from becoming active', () => {
    // OP16-022 is itself a [Monkey.D.Luffy]; the [Mr.3(Galdino)] is the opponent's.
    const g = mine({ hand: ['OP16-040'] }, { characters: [MR3_G, rested(V.c4)] });
    play(g, 'OP16-040');
    expectDecision(g, 'main', 'p1');
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false); // refreshed as usual
  });

  it('Q59: a Leader treated as every card name counts as [Monkey.D.Luffy] and [Mr.3(Galdino)]', () => {
    const g = game(
      { leader: ALL_LEADER, hand: ['OP16-040'], costArea: { active: 1, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [rested(V.c4)] },
    );
    play(g, 'OP16-040');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true); // did not become active
  });
});

describe('OP16-041 Buggy (Leader)', () => {
  const five = [IMPEL_4, V.c1, V.c2, V.c3, V.c4];
  // ENGINE GAP: the engine reads "removed from the field" as any move off the field, the Character
  // limit included (the script's own `rulings` note, M6b-Q17/Q42/Q43). Bandai's ruling says that
  // trashing a Character to make room for a new one does not count, so after the trash the engine
  // still asks "use Buggy's effect?" (an `optional` decision) and would play the [Prisoner].
  it.fails(
    'Q27: trashing an {Impel Down} Character to make room for a new one does not let you play [Prisoner of Impel Down]',
    () => {
      const g = game(
        {
          leader: { card: 'OP16-041', don: 1 },
          hand: [V.c5, PRISONER],
          characters: five,
          costArea: { active: 9, rested: 0 },
        },
        { leader: PLAIN_BLUE },
      );
      play(g, V.c5);
      // The field is full: one of the five must be trashed to play the new Character.
      pick(g, [g.find('p1', 'characters', IMPEL_4)]);
      expect(trash(g, 'p1')).toEqual([IMPEL_4]);
      expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
      expectDecision(g, 'main', 'p1');
      expect(hand(g, 'p1')).toEqual([PRISONER]);
      expect(ids(g, 'p1', 'characters')).not.toContain(PRISONER);
    },
  );

  it('Q28: an {Impel Down} Character returned to hand by your own effect does let you play [Prisoner of Impel Down]', () => {
    const g = game(
      {
        leader: { card: 'OP16-041', don: 1 },
        hand: [PRISONER],
        characters: [IMPEL_4, PURPLE_SRC],
      },
      { leader: PLAIN_BLUE },
    );
    g.state = withAbilities(g.state, PURPLE_SRC, [
      {
        id: 'own-bounce',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              move: {
                what: {
                  from: 'characters',
                  owner: 'you',
                  filter: { name: 'Sphinx' },
                  pick: { exactly: 1 },
                },
                to: { zone: 'hand' },
              },
            },
          },
        ],
      } as Ability,
    ]);
    activate(g, g.find('p1', 'characters', PURPLE_SRC), 'own-bounce');
    acceptUse(g, 'OP16-041');
    pick(g, [g.find('p1', 'hand', PRISONER)]);
    expect(ids(g, 'p1', 'characters')).toContain(PRISONER);
    expect(hand(g, 'p1')).toEqual([IMPEL_4]);
  });
});

describe('OP16-045 Crocodile', () => {
  it('Q29: Crocodile may return itself to hand as the cost, then an {Impel Down} Character with a cost of 2 or less is played', () => {
    const g = mine({ hand: ['OP16-045', IMPEL_V] });
    play(g, 'OP16-045');
    accept(g);
    // Crocodile (cost 4) is the only Character that can be returned: it is taken at once.
    pick(g, [g.find('p1', 'hand', IMPEL_V)]);
    expect(ids(g, 'p1', 'characters')).toEqual([IMPEL_V]);
    expect(hand(g, 'p1')).toEqual(['OP16-045']);
  });
});

describe('OP16-047 Donquixote Doflamingo', () => {
  it('Q30: the opponent, as owner of the cards, chooses them and orders them at the bottom of their deck', () => {
    const g = game(
      { leader: 'OP16-022', characters: ['OP16-047'] },
      {
        leader: PLAIN_BLUE,
        hand: [BLUE, BLUE, ...Array.from({ length: 6 }, () => PURPLE)],
        deck: [PURPLE, PURPLE],
      },
    );
    g.act({ type: 'activate', card: g.find('p1', 'characters', 'OP16-047'), ability: 'activate' });
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', BLUE, 0), g.find('p2', 'hand', BLUE, 1)]);
    expectDecision(g, 'order', 'p2');
    g.act(g.legal().find((a) => a.type === 'order')!);
    expect(hand(g, 'p2')).toHaveLength(6);
    expect(
      g
        .zone('p2', 'deck')
        .slice(-2)
        .map((c) => c.card),
    ).toEqual([BLUE, BLUE]);
  });
});

describe('OP16-048 Buggy', () => {
  // ENGINE GAP: a Character that is attacked is rested, and the engine only lets an active
  // Character block (Blocker rests it), so the attacked [Prisoner] given [Blocker] is not offered as
  // a blocker; the official answer is that it can block the attack aimed at itself.
  it.fails(
    'Q31: a [Prisoner of Impel Down] that is being attacked and is given [Blocker] can block that attack',
    () => {
      const g = game(
        { leader: 'OP16-022', characters: ['OP16-048', rested(PRISONER)] },
        { leader: PLAIN_BLUE, characters: [V.c6] },
        { turn: 4, activePlayer: 'p2' },
      );
      g.act({
        type: 'attack',
        attacker: g.find('p2', 'characters', V.c6),
        target: g.find('p1', 'characters', PRISONER),
      });
      acceptUse(g, 'OP16-048');
      pick(g, [g.find('p1', 'characters', PRISONER)]);
      const prisoner = g.find('p1', 'characters', PRISONER);
      expect(g.card(prisoner).keywords).toContain('Blocker');
      expectDecision(g, 'block', 'p1');
      expect(g.isLegal({ type: 'block', blocker: prisoner, player: 'p1' })).toBe(true);
    },
  );

  it('Q60: a Leader treated as every card name is a [Prisoner of Impel Down] and can gain [Blocker]', () => {
    const g = game(
      { leader: ALL_LEADER, characters: ['OP16-048'] },
      { leader: PLAIN_BLUE, characters: [V.c6] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c6), target: g.leader('p1') });
    acceptUse(g, 'OP16-048');
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).keywords).toContain('Blocker');
  });
});

describe('OP16-050 Miss Olive', () => {
  it('Q32: Miss Olive may return herself to hand as the cost, then draw 2 and trash 1', () => {
    const g = mine({ hand: ['OP16-050'], deck: [BLUE, BLUE, BLUE] });
    play(g, 'OP16-050');
    accept(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    // Hand: Miss Olive plus the 2 cards drawn; one is trashed.
    expect(hand(g, 'p1')).toHaveLength(3);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(hand(g, 'p1')).toContain('OP16-050');
    expect(trash(g, 'p1')).toEqual([BLUE]);
  });
});

describe("OP16-057 Captain Buggy's Our Savior!!", () => {
  it('Q33: a Leader treated as every card name counts as a [Prisoner of Impel Down]: 1 real one is enough', () => {
    const g = counterStep(
      {
        leader: ALL_LEADER,
        hand: ['OP16-057'],
        characters: [PRISONER],
        costArea: { active: 1, rested: 0 },
      },
      {},
      V.c6,
    );
    useCounter(g, 'OP16-057');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });
});

describe('OP16-058 The Prisoners Are Rioting!!', () => {
  it('Q34: a Leader treated as every card name is a [Prisoner of Impel Down]: its base power becomes 7000', () => {
    const g = game(
      {
        leader: ALL_LEADER,
        hand: ['OP16-058'],
        characters: [PRISONER],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP16-058');
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', PRISONER))).toBe(7000);
  });
});

describe('OP16-060 Sengoku', () => {
  it('Q35: only 1 or 2 {Admiral} Characters may be played ("up to 3")', () => {
    const g = game(
      {
        leader: 'OP16-060',
        hand: ['OP16-063', 'OP16-065', PURPLE_SRC],
        costArea: { active: 8, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'admirals' });
    payDon(g);
    pick(g, [g.find('p1', 'hand', 'OP16-063'), g.find('p1', 'hand', 'OP16-065')]);
    settle(g);
    expect(ids(g, 'p1', 'characters').sort()).toEqual(['OP16-063', 'OP16-065']);
    // And a single one is as good.
    const h = game(
      { leader: 'OP16-060', hand: ['OP16-063', 'OP16-065'], costArea: { active: 8, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    h.act({ type: 'activate', card: h.leader('p1'), ability: 'admirals' });
    payDon(h);
    pick(h, [h.find('p1', 'hand', 'OP16-063')]);
    settle(h);
    expect(ids(h, 'p1', 'characters')).toEqual(['OP16-063']);
    expect(hand(h, 'p1')).toEqual(['OP16-065']);
  });
});

describe('OP16-063 Kuzan', () => {
  /** Kuzan's [Activate: Main] on the opponent's `V.c3`, then (planted) it gains [Blocker] this turn; p1 then attacks. */
  const run = (useKuzan: boolean) => {
    const g = game(
      {
        leader: RED_LEADER,
        characters: ['OP16-063', PURPLE_SRC],
        costArea: { active: 1, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c3] },
    );
    const target = g.find('p2', 'characters', V.c3);
    if (useKuzan) {
      g.act({
        type: 'activate',
        card: g.find('p1', 'characters', 'OP16-063'),
        ability: 'no-block',
      });
      // A Character that has no [Blocker] is a legal choice.
      expect(offers(g, target)).toBe(true);
      pick(g, [target]);
    }
    g.state = withAbilities(g.state, PURPLE_SRC, [
      {
        id: 'give-blocker',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              grant: {
                target: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
                keyword: 'Blocker',
                duration: 'thisTurn',
              },
            },
          },
        ],
      } as Ability,
    ]);
    activate(g, g.find('p1', 'characters', PURPLE_SRC), 'give-blocker');
    expect(g.card(target).keywords).toContain('Blocker');
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'OP16-063'),
      target: g.leader('p2'),
    });
    return { g, target };
  };

  it('Q36: an opponent Character without [Blocker] can be chosen; gaining [Blocker] later that turn does not let it block', () => {
    const { g, target } = run(true);
    expect(g.isLegal({ type: 'block', blocker: target, player: 'p2' })).toBe(false);
  });

  it('Q36 (control): without the Activate: Main the same Character blocks', () => {
    const { g, target } = run(false);
    expect(g.isLegal({ type: 'block', blocker: target, player: 'p2' })).toBe(true);
  });
});

describe('OP16-067 Tsuru', () => {
  it('Q37: with no {Navy} card added, the trash of 1 card from hand still happens', () => {
    const g = game(
      {
        leader: RED_LEADER,
        hand: ['OP16-067', V.c4],
        deck: [V.c1, V.c2, V.c3, V.c5, V.c6, BLUE, BLUE],
        costArea: { active: 1, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP16-067');
    none(g);
    orderAllHr(g);
    pick(g, [g.find('p1', 'hand', V.c4)]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([V.c4]);
  });
});

describe('OP16-073 Borsalino', () => {
  it('Q38: an already active Borsalino can still pay DON!! -2 and gain [Blocker]', () => {
    const g = game(
      { leader: RED_LEADER, characters: ['OP16-073'], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'endTurn' });
    accept(g);
    payDon(g);
    const b = g.find('p1', 'characters', 'OP16-073');
    expect(g.card(b).rested).toBe(false);
    expect(g.card(b).keywords).toContain('Blocker');
    expect(don(g, 'p1').deck).toBe(9);
  });
});

describe('OP16-074 Magellan', () => {
  it('Q39: the DON!! returned by [On Play] and [On K.O.] are chosen by their owner, the opponent', () => {
    const g = game(
      { leader: 'OP16-022', hand: ['OP16-074'], costArea: { active: 8, rested: 0 } },
      {
        leader: PLAIN_BLUE,
        characters: [{ card: PURPLE, don: 1 }],
        costArea: { active: 2, rested: 2 },
      },
    );
    play(g, 'OP16-074');
    expectDecision(g, 'choose', 'p2');
    // [On K.O.]: K.O.d by an effect of the opponent, they still choose the 4 DON!! they return.
    const h = game(
      { leader: PLAIN_BLUE, characters: ['OP16-074'] },
      { leader: PLAIN_BLUE, costArea: { active: 3, rested: 3 } },
    );
    koBy(h, 'p1', 'OP16-074', 'p2');
    expectDecision(h, 'choose', 'p2');
  });
});

describe('OP16-077 "Buddha" Sengoku', () => {
  it('Q40: with only 1 {Navy} card added, or none, the trash of 1 card from hand still happens', () => {
    const deck = [V.c1, V.c2, V.c3, V.c5, V.c6, BLUE, BLUE];
    const g = game(
      { leader: RED_LEADER, hand: ['OP16-077', V.c4], deck, costArea: { active: 1, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP16-077');
    none(g);
    orderAllHr(g);
    pick(g, [g.find('p1', 'hand', V.c4)]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([V.c4, 'OP16-077']);
    // Exactly one {Navy} card added: also trashes.
    const navy = [NAVY1, V.c1, V.c2, V.c3, V.c5, BLUE, BLUE];
    const h = game(
      {
        leader: RED_LEADER,
        hand: ['OP16-077', V.c4],
        deck: navy,
        costArea: { active: 1, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(h, 'OP16-077');
    pick(h, [h.find('p1', 'deck', NAVY1)]);
    orderAllHr(h);
    pick(h, [h.find('p1', 'hand', V.c4)]);
    expect(hand(h, 'p1')).toEqual([NAVY1]);
    expect(trash(h, 'p1')).toEqual([V.c4, 'OP16-077']);
  });
});

// Q41 (OP16-079 Yamato): asserted by engine/test/cards/OP16-079.test.ts, not repeated here.

describe('OP16-080 Marshall.D.Teach (Leader)', () => {
  it('Q42: an attack redirected to this Leader is an attack on the Leader, so it is a Leader battle, not a battle with a Character', () => {
    // OP12-020 Roronoa Zoro (its own [Activate: Main] is not scripted) attacks a Character, and the
    // attack is redirected to the Teach Leader: the Leader takes the hit and Zoro's attack is not
    // a battle with a Character.
    const g = game(
      {
        leader: 'OP16-080',
        characters: [rested(V.c3)],
        hand: [WITH_TRIGGER],
        life: [V.c1, V.c2, V.c3, V.c4],
      },
      { leader: { card: 'OP12-020', don: 3 } },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.leader('p2'),
      target: g.find('p1', 'characters', V.c3),
    });
    accept(g);
    pick(g, [g.find('p1', 'hand', WITH_TRIGGER)]);
    // The Leader is the only legal new target (the Character is not {Blackbeard Pirates}): taken at once.
    passBlock(g);
    endCounter(g);
    takeDamage(g);
    expect(g.life('p1')).toBe(3); // a Life card was taken: the Leader was attacked
    expect(ids(g, 'p1', 'characters')).toEqual([V.c3]); // the Character was never battled
  });
});

describe('OP16-081 Otama', () => {
  // OPEN QUESTION, not decided: the official answer lets Otama give -2000 when only the opponent has a
  // Character with a cost of 8 or more, but the card (official card list, 2026-11) reads "If you have a
  // Character with a cost of 8 or more", and the script follows that text: the rest cost is paid and
  // nothing else happens. The test records what the answer says.
  it.fails(
    'Q43: with no cost 8 Character of your own but one on the opponent field, -2000 can still be given',
    () => {
      const g = game(
        { leader: RED_LEADER, characters: ['OP16-081'] },
        { leader: PLAIN_BLUE, characters: [BIG10] },
      );
      g.act({ type: 'activate', card: g.find('p1', 'characters', 'OP16-081'), ability: 'shrink' });
      expect(offers(g, g.find('p2', 'characters', BIG10))).toBe(true);
    },
  );
});

describe('OP16-084 Kouzuki Momonosuke', () => {
  /** Momonosuke with its cost raised by `n` (a cost modifier standing in for another effect). */
  const withCost = (n: number) => {
    const g = game(
      {
        leader: WANO_LEADER_Y,
        characters: ['OP16-084'],
        trash: ['OP16-085'],
        costArea: { active: 9, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cost',
        target: g.find('p1', 'characters', 'OP16-084'),
        amount: n,
        controller: 'p1',
        duration: { kind: 'thisTurn', turn: 3 },
      },
    }).state;
    return g;
  };
  const canTrash = (g: ReturnType<typeof withCost>) =>
    g.isLegal({
      type: 'activate',
      card: g.find('p1', 'characters', 'OP16-084'),
      ability: 'recur',
      player: 'p1',
    });

  it('Q44: with a cost of 19 or less it cannot be trashed with its effect (and so plays nothing from the trash); 20 can', () => {
    const g19 = withCost(14);
    expect(g19.card(g19.find('p1', 'characters', 'OP16-084')).cost).toBe(19);
    expect(canTrash(g19)).toBe(false);
    expect(trash(g19, 'p1')).toEqual(['OP16-085']);
    const g20 = withCost(15);
    expect(canTrash(g20)).toBe(true);
  });
});

describe('OP16-087 Shinobu', () => {
  it('Q45: without a [Kouzuki Momonosuke] the Character is still trashed and 1 card is drawn', () => {
    const g = game(
      {
        leader: WANO_LEADER_Y,
        hand: ['OP16-087'],
        deck: [BLUE, BLUE],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP16-087');
    accept(g);
    // No [Kouzuki Momonosuke] to give +20 cost to: "up to 1" asks for nothing or is skipped.
    if (g.legal().some((a) => a.type === 'done')) none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual(['OP16-087']);
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });
});

describe('OP16-094 Portgas.D.Ace', () => {
  it('Q46: the rested DON!! cannot be given to a Character without the {Land of Wano} type', () => {
    const g = game(
      {
        leader: RED_LEADER,
        characters: ['OP16-094', V.c1],
        costArea: { active: 0, rested: 2 },
      },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'activate', card: g.find('p1', 'characters', 'OP16-094'), ability: 'give-don' });
    expect(offers(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(offers(g, g.leader('p1'))).toBe(false); // the Leader is not {Land of Wano} either
    expect(offers(g, g.find('p1', 'characters', 'OP16-094'))).toBe(true);
  });
});

describe('OP16-097 Yamato', () => {
  it('Q47: adding no card from the trash still allows playing a Character with a cost of 2 or less', () => {
    const g = game(
      {
        leader: RED_LEADER,
        hand: ['OP16-097', V.c2],
        trash: [V.c5], // a card that is not {Land of Wano}: nothing can be added
        costArea: { active: 8, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP16-097');
    if (!offers(g, g.find('p1', 'hand', V.c2))) none(g); // the add step: nothing to choose
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters').sort()).toEqual(['OP16-097', V.c2].sort());
    expect(trash(g, 'p1')).toEqual([V.c5]);
  });
});

describe('OP16-098 Yamato', () => {
  it('Q48: only a black [Yamato] with a cost of exactly 8 can be played from the trash', () => {
    const g = game(
      {
        leader: RED_LEADER,
        characters: ['OP16-098'],
        // black cost 8, black cost 4, yellow cost 9, yellow cost 5
        trash: ['OP16-096', 'EB05-046', 'OP04-112', 'ST09-013'],
        costArea: { active: 0, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'activate', card: g.find('p1', 'characters', 'OP16-098'), ability: 'swap' });
    expect(offers(g, g.find('p1', 'trash', 'OP16-096'))).toBe(true);
    for (const c of ['EB05-046', 'OP04-112', 'ST09-013'])
      expect(offers(g, g.find('p1', 'trash', c))).toBe(false);
    // The cost of 6 of the trashed Yamato itself is not eligible either.
    expect(offers(g, g.find('p1', 'trash', 'OP16-098'))).toBe(false);
  });
});

describe('OP16-100 Hallowed Glacier Slash', () => {
  it("Q49: an opponent's Character K.O.d by their own effect during your turn lets you set your [Yamato] Leader as active", () => {
    const g = game(
      {
        leader: { card: 'OP16-079', rested: true },
        hand: ['OP16-100'],
        characters: [V.c1],
        costArea: { active: 4, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [PURPLE] },
    );
    // The opponent's Character K.O.s itself with its own [On Your Opponent's Attack].
    g.state = withAbilities(g.state, PURPLE, [
      {
        id: 'self-ko',
        kind: 'auto',
        when: ['onOpponentAttack'],
        effect: [{ do: { ko: { from: 'characters', owner: 'you', pick: { exactly: 1 } } } }],
      } as Ability,
    ]);
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', V.c1),
      target: g.leader('p2'),
    });
    passBlock(g);
    endCounter(g);
    expect(ids(g, 'p2', 'characters')).toEqual([]); // it K.O.d itself
    expect(trash(g, 'p2')).toEqual([PURPLE]);
    expectDecision(g, 'main', 'p1');
    play(g, 'OP16-100');
    accept(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });
});

describe('OP16-101 Mahoroba', () => {
  it('Q50: the Event itself counts toward the 10 cards in the trash: 9 before, then the K.O. happens', () => {
    const g = game(
      {
        leader: PLAIN_BLUE,
        hand: ['OP16-101'],
        characters: [V.c1],
        trash: Array.from({ length: 9 }, () => V.c1),
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c2] },
    );
    play(g, 'OP16-101');
    pick(g, [g.leader('p1')]);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
  });
});

describe('OP16-103 Van Augur', () => {
  it("Q51: its [Trigger] on your own turn activates the [On K.O.] effect, but that is [Opponent's Turn] only: nothing happens and the card is trashed", () => {
    const g = game(
      { leader: 'OP16-080', hand: [], life: ['OP16-103', V.c1, V.c1], deck: [BLUE, BLUE] },
      { leader: PLAIN_BLUE, characters: [V.c4] },
    );
    g.state = applyOp(g.state, { op: 'damage', player: 'p1', n: 1, by: 'p2' }).state;
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(trash(g, 'p1')).toEqual(['OP16-103']);
    expect(hand(g, 'p1')).toEqual([]); // no card drawn
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000); // no -3000
    expect(g.power(g.leader('p2'))).toBe(5000);
  });
});

describe('OP16-107 Jesus Burgess', () => {
  it('Q52: with 0 cards in hand the [Trigger] cannot be used to play it', () => {
    const g = trig('OP16-107', { leader: PLAIN_BLUE, hand: [] });
    expectDecision(g, 'trigger', 'p1');
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });
});

describe('OP16-111 Boa Sandersonia', () => {
  it('Q53: with 3 Life cards including this one, the [Trigger] can still play it (2 are left)', () => {
    const g = trig('OP16-111', { leader: PLAIN_BLUE, life: ['OP16-111', PURPLE, PURPLE] });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual(['OP16-111']);
    expect(g.life('p1')).toBe(2);
  });
});

describe('OP16-115 Black Vortex', () => {
  it('Q54: [Black Vortex] OP09-097 in the trash cannot be added (any card named [Black Vortex] is excluded)', () => {
    const g = game(
      {
        leader: 'OP16-080',
        hand: ['OP16-115'],
        trash: ['OP09-097', TRIG_EVENT],
        costArea: { active: 1, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP16-115');
    expect(offers(g, g.find('p1', 'trash', 'OP09-097'))).toBe(false);
    expect(offers(g, g.find('p1', 'trash', TRIG_EVENT))).toBe(true);
  });
});

describe('OP16-116 Zehahahahaha!!!', () => {
  it('Q55: with 10 DON!! on your field, [Marshall.D.Teach] is played even if the opponent has 0 Life cards', () => {
    const g = game(
      {
        leader: 'OP16-080',
        hand: ['OP16-116', TEACH_C],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_BLUE, life: [] },
    );
    play(g, 'OP16-116');
    pick(g, [g.find('p1', 'hand', TEACH_C)]);
    expect(ids(g, 'p1', 'characters')).toEqual([TEACH_C]);
    expect(g.life('p2')).toBe(0);
  });
});

describe('OP16-118 Portgas.D.Ace', () => {
  const ace = (extra: string[] = []) =>
    counterStep(
      { leader: PLAIN_BLUE, hand: [BLACK_8000], characters: ['OP16-118', ...extra] },
      {},
      V.c4,
    );
  const useChar = (g: ReturnType<typeof ace>) => {
    g.act({
      type: 'counter',
      card: g.find('p1', 'hand', BLACK_8000),
      target: g.leader('p1'),
    });
  };

  it('Q56: with Ace on the field an 8000 power Character (printed [Counter +1000]) counters as +2000, not +1000', () => {
    const g = ace();
    expect(g.card(g.find('p1', 'hand', BLACK_8000)).counter).toBe(2000);
    useChar(g);
    expect(g.power(g.leader('p1'))).toBe(5000 + 2000);
  });

  it('Q57: with two [Portgas.D.Ace] on the field it is still [Counter +2000], not +4000', () => {
    const g = ace(['OP16-118']);
    expect(g.card(g.find('p1', 'hand', BLACK_8000)).counter).toBe(2000);
    useChar(g);
    expect(g.power(g.leader('p1'))).toBe(5000 + 2000);
  });

  it('Q61: several Counter effects on the same card do not add: only the highest value applies', () => {
    const g = counterStep(
      { leader: PLAIN_BLUE, hand: [BLACK_8000], characters: ['OP16-118', PURPLE_SRC] },
      {},
      V.c4,
    );
    // A second effect, +3000 to Character cards in hand: with Ace's +2000 and the printed +1000
    // only the highest (+3000) counts.
    g.state = withAbilities(g.state, PURPLE_SRC, [
      {
        id: 'more',
        kind: 'permanent',
        apply: [
          {
            counter: {
              target: { from: 'hand', owner: 'you', filter: { category: ['Character'] } },
              value: 3000,
            },
          },
        ],
      } as Ability,
    ]);
    expect(g.card(g.find('p1', 'hand', BLACK_8000)).counter).toBe(3000);
    useChar(g);
    expect(g.power(g.leader('p1'))).toBe(5000 + 3000);
  });
});

describe('OP16-119 Marshall.D.Teach', () => {
  it('Q58: the card added to your Life by [On Play] is not revealed to the opponent', () => {
    const g = game(
      {
        leader: 'OP16-080',
        hand: ['OP16-119'],
        deck: [V.c5, BLUE, PURPLE, V.c1],
        costArea: { active: 8, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP16-119');
    pick(g, [g.find('p1', 'deck', V.c5)]);
    orderAllHr(g);
    expect(g.life('p1')).toBe(4);
    // No reveal event, and nothing in what the opponent is shown names the card put in Life.
    expect(g.eventsOfType('CardRevealed').some((e) => e.card === V.c5)).toBe(false);
    const seenByOpponent = JSON.stringify(projectEvents(g.events, 'p2'));
    expect(seenByOpponent).not.toContain(V.c5);
  });
});
