/**
 * Official Q&A (OP-10) rulings, one test per ruling that the card's own test does not already
 * assert. The ledger is docs/research/qa-audit/qa_op10.json; `Q<n>` is the row there.
 */
import { describe, expect, it } from 'vitest';
import type { InstanceId } from '@optcg/engine';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import {
  accept,
  addMost,
  dec,
  decline,
  don,
  expectDecision,
  game,
  hand,
  none,
  option,
  payDon,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  trash,
  V,
} from '../cards/helpers.ts';
import { counterStep, useCounter } from '../cards/helpers-luffyace.ts';
import {
  activate,
  canPick,
  DP,
  ids,
  mk,
  OPP,
  plantOpponentEffect,
} from '../cards/helpers-a10g1.ts';
import { C8, DR2, DR3, raiseCost, USOPP_LEADER } from '../cards/helpers-a10g2.ts';
import { koByEffect } from '../cards/helpers-op14g4.ts';
import { buff } from '../cards/helpers-op11g1.ts';
import { trigAgainst } from '../cards/helpers-a10g4.ts';
import { trigGame } from '../cards/helpers-op18-g1.ts';
import { SN3 } from '../cards/helpers-w7c1.ts';
import { KIN_1000, KIN_6 } from '../cards/helpers-w6c2.ts';
import { koBy } from '../cards/helpers-w3s.ts';

const KO_TWO = { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 2 } } };

/** Plant `abilities` on `card` (every copy in the game). */
const plant = (g: ReturnType<typeof game>, card: string, abilities: object[]): void => {
  g.state = withAbilities(g.state, card, abilities as Ability[]);
};

/** Answer whatever the effects ask p1, taking the first offered answer, until p1 is back to `main`. */
function drive(g: ReturnType<typeof game>, max = 30): void {
  for (let i = 0; i < max; i++) {
    const d = dec(g);
    if (!d || d.kind === 'main' || d.kind === 'block') return;
    if (d.kind === 'optional') g.act({ type: 'optional', accept: true });
    else if (d.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    else if (d.kind === 'choose') {
      const next = g.legal().find((a) => a.type === 'pick');
      if (next) g.act(next);
      else g.act({ type: 'done' });
    } else return;
  }
}

describe('OP10-003 Sugar (Leader)', () => {
  it('Q1: using a Counter Event and declining its "you may trash" cost still adds the DON!!', () => {
    const g = counterStep({
      leader: 'OP10-003',
      hand: ['OP04-016', V.c1],
      costArea: { active: 5, rested: 0 },
    });
    const before = don(g, 'p1');
    useCounter(g, 'OP04-016');
    expectDecision(g, 'optional', 'p1');
    decline(g); // the cost of the Event's own effect
    if (dec(g)?.kind === 'choose') option(g, '1');
    const after = don(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.active).toBe(before.active + 1); // the Event costs 0
  });

  it("Q2: an Event's [Trigger] from the Life area does not add a DON!!", () => {
    const g = trigGame('OP04-016', { leader: 'OP10-003', deck: [V.c1, V.c2] });
    const before = don(g, 'p1');
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c7)]); // its -3000 power
    expect(don(g, 'p1')).toEqual(before);
  });

  it("Q3: [End of Your Turn] reads the Character's power with this turn's boosts still on it", () => {
    const g = mk(
      { leader: 'OP10-003', characters: [DP.p5], costArea: { active: 3, rested: 2 } },
      {},
    );
    // 5000 printed: not enough on its own; +1000 this turn makes it 6000 when the effect looks.
    buff(g, g.find('p1', 'characters', DP.p5), 1000);
    g.act({ type: 'endTurn' });
    expectDecision(g, 'choose', 'p1');
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 1 });
  });
});

describe('OP10-008 Scotch', () => {
  const ROCK = 'OP10-017';
  const SCOTCH = 'OP10-008';

  it('Q4: Scotch played with a full field, trashing the Rock that played it, can play another Rock', () => {
    // Mirror of the ruling: here Scotch is played first and Rock is the Character trashed.
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: [SCOTCH, ROCK, SCOTCH],
        characters: [V.c1, V.c2, V.c3, V.c4],
        costArea: { active: 5, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, SCOTCH); // 5 Characters: [On Play] plays a Rock from the hand
    pick(g, [g.find('p1', 'hand', ROCK)]);
    // The field would be 6: Scotch (the one just played) is the Character trashed.
    pick(g, [g.find('p1', 'characters', SCOTCH)]);
    // Rock's [On Play]: no [Scotch] any more, so it can play the other Scotch from the hand.
    pick(g, [g.find('p1', 'hand', SCOTCH)]);
    drive(g);
    expect(ids(g, 'p1', 'characters')).toContain(SCOTCH);
    expect(ids(g, 'p1', 'characters')).toContain(ROCK);
    expect(hand(g, 'p1')).toEqual([]);
  });
});

describe('OP10-016 Monet', () => {
  it('Q7: with no opposing Character to give -1000 to, she can still give the rested DON!!', () => {
    const g = mk(
      { characters: ['OP10-016'], costArea: { active: 2, rested: 3 } },
      { characters: [] },
    );
    activate(g, g.find('p1', 'characters', 'OP10-016'), 'give-don');
    addMost(g);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(2);
  });
});

describe('OP10-017 Rock', () => {
  const ROCK = 'OP10-017';
  const SCOTCH = 'OP10-008';

  it('Q8: Rock played with 4 other Characters, trashed to play Scotch, lets Scotch play another Rock', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: [ROCK, SCOTCH, ROCK],
        characters: [V.c1, V.c2, V.c3, V.c4],
        costArea: { active: 5, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, ROCK); // 5 Characters: [On Play] plays a Scotch from the hand
    pick(g, [g.find('p1', 'hand', SCOTCH)]);
    pick(g, [g.find('p1', 'characters', ROCK)]); // trashed to make room
    // Scotch's [On Play]: no [Rock] on the field now, so it plays the other Rock.
    pick(g, [g.find('p1', 'hand', ROCK)]);
    drive(g);
    expect(ids(g, 'p1', 'characters')).toContain(ROCK);
    expect(ids(g, 'p1', 'characters')).toContain(SCOTCH);
    expect(hand(g, 'p1')).toEqual([]);
  });
});

describe('OP10-022 Trafalgar Law (Leader)', () => {
  it('Q10: a revealed card that is not a {Supernovas} Character goes back on top of Life face-down', () => {
    const g = game(
      {
        leader: { card: 'OP10-022', don: 1 },
        characters: [SN3, V.c2],
        life: [V.c3, V.c1, V.c2],
      },
      { leader: PLAIN_BLUE },
    );
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(g.eventsOfType('CardRevealed').some((e) => e.reason === 'effect')).toBe(true);
    const top = g.zone('p1', 'life')[0]!;
    expect(top.card).toBe(V.c3);
    expect(top.faceUp).toBe(false);
    expect(g.life('p1')).toBe(3);
  });
});

describe("OP10-027 Kin'emon", () => {
  it("Q12: two 1000-power [Kin'emon] in the trash: only one is placed, together with this Character", () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: ['OP10-027'],
        trash: [KIN_1000, KIN_1000, V.c1],
        hand: [KIN_6],
      },
      { leader: PLAIN_BLUE },
    );
    const deck = g.zone('p1', 'deck').length;
    activate(g, g.find('p1', 'characters', 'OP10-027'), 'activate');
    drive(g);
    expect(g.zone('p1', 'deck')).toHaveLength(deck + 2); // this Character and ONE from the trash
    expect(ids(g, 'p1', 'trash').filter((c) => c === KIN_1000)).toHaveLength(1);
  });
});

describe('OP10-030 Smoker', () => {
  it("Q14: after Smoker's [Activate: Main], a Character's [End of Your Turn] cannot set DON!! active", () => {
    // OP07-021 Urouge: [End of Your Turn] Set up to 1 of your DON!! cards as active (planted, it is not scripted).
    const board = () => {
      const g = mk(
        { characters: ['OP10-030', 'OP07-021'], costArea: { active: 0, rested: 3 } },
        {},
      );
      plant(g, 'OP07-021', [
        {
          id: 'e',
          kind: 'auto',
          when: ['endOfYourTurn'],
          effect: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 1 } } } }],
        },
      ]);
      return g;
    };
    // Control: without Smoker's effect the [End of Your Turn] sets 1 DON!! active.
    const control = board();
    control.act({ type: 'endTurn' });
    expectDecision(control, 'choose', 'p1');
    option(control, '1');
    expect(don(control, 'p1')).toMatchObject({ active: 1, rested: 2 });

    const g = board();
    activate(g, g.find('p1', 'characters', 'OP10-030'), 'activate');
    option(g, '0'); // Smoker itself sets nothing
    g.act({ type: 'endTurn' });
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 3 });
  });
});

describe('OP10-032 Tashigi', () => {
  // The official answer: yes. The engine offers no replacement at all when Tashigi herself is also
  // among the cards K.O.d by the same effect: both are K.O.d.
  it.fails(
    'Q16: K.O.d together with another green Character while active, she can rest instead: only she is K.O.d',
    () => {
      const G3 = 'OP01-043';
      const g = mk({ characters: ['OP10-032', G3] }, {}, OPP);
      plantOpponentEffect(g, KO_TWO);
      pick(g, [g.find('p1', 'characters', 'OP10-032'), g.find('p1', 'characters', G3)]);
      expectDecision(g, 'optional', 'p1');
      accept(g);
      expect(ids(g, 'p1', 'characters')).toEqual([G3]);
      expect(ids(g, 'p1', 'trash')).toEqual(['OP10-032']);
    },
  );
});

describe('OP10-042 Usopp (Leader)', () => {
  const HAND4 = [V.c1, V.c2, V.c3, V.c4];

  // The official answer: the player picks the order. The engine asks for no order between Usopp's
  // effect and the [On K.O.]: Usopp's confirmation always comes first (they are separate batches).
  it.fails(
    "Q18: a Dressrosa Character's [On K.O.] and Usopp's [Opponent's Turn] effect can resolve in either order",
    () => {
      const g = mk(
        { leader: USOPP_LEADER, characters: [DR3], hand: [V.c1, V.c2, V.c3, V.c4, V.c5] },
        {},
        OPP,
      );
      // An [On K.O.] that draws, so the order changes the outcome (Usopp needs 5 or less cards).
      plant(g, DR3, [{ id: 'k', kind: 'auto', when: ['onKO'], effect: [{ do: { draw: 1 } }] }]);
      koByEffect(g, 'p1', DR3);
      expectDecision(g, 'order', 'p1');
    },
  );

  it("Q46: Usopp's effect resolves before the [On Play] of a Character played by an [On K.O.]", () => {
    const g = mk(
      { leader: USOPP_LEADER, characters: ['OP10-090'], hand: HAND4, trash: ['OP04-092'] },
      { characters: [C8] },
      OPP,
    );
    // OP04-092 Rebecca (cost 1, {Dressrosa}) has an [On Play] that is not scripted: plant one that draws.
    plant(g, 'OP04-092', [
      { id: 'op', kind: 'auto', when: ['onPlay'], effect: [{ do: { draw: 1 } }] },
    ]);
    koByEffect(g, 'p1', 'OP10-090');
    // Resolve the Franky [On K.O.] first, then see which draw comes first.
    const d = dec(g);
    if (d?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    drive(g);
    const activated = g
      .eventsOfType('EffectActivated')
      .map((e) => (e as unknown as { card: string }).card);
    const usopp = activated.indexOf(USOPP_LEADER);
    const rebecca = activated.indexOf('OP04-092');
    expect(usopp, activated.join(',')).toBeGreaterThanOrEqual(0);
    expect(rebecca, activated.join(',')).toBeGreaterThanOrEqual(0);
    expect(usopp).toBeLessThan(rebecca);
  });

  const bartolomeo = (cost: number) => {
    const g = mk({ leader: USOPP_LEADER, characters: ['OP04-089'] }, {}, OPP);
    const barto = g.find('p1', 'characters', 'OP04-089');
    expect(g.card(barto).cost).toBe(4); // base 3, +1 from Usopp
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cost',
        target: barto,
        amount: -cost,
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p2',
      },
    }).state;
    return g.card(barto).cost;
  };

  // The official answer: 2. Usopp's permanent +1 is processed first (3 to 4), then the -2 (4 to 2).
  // The engine reads Usopp's "cost of 2 or more" after the timed -2, sees 1, and drops the +1: 1.
  it.fails(
    'Q47: Bartolomeo (base cost 3) at 4 under Usopp and given -2 cost this turn ends at cost 2',
    () => {
      expect(bartolomeo(2)).toBe(2);
    },
  );

  it('Q48: given -3 cost, Bartolomeo falls to cost 1 or less, Usopp stops applying, and it ends at cost 0', () => {
    expect(bartolomeo(3)).toBe(0);
  });

  // The official answer: 0. The turn player's [Your Turn] -3 (Issho) is processed first, taking the
  // cost to 0, and Usopp's +1 never applies. A permanent -3 shares Usopp's stage, which reads the
  // printed cost 3, so the engine applies the +1 as well: 3 - 3 + 1 = 1.
  it.fails(
    "Q49: with the turn player's permanent -3 cost effect processed first, Usopp's +1 never applies: cost 0",
    () => {
      const g = mk(
        { leader: USOPP_LEADER, characters: ['OP04-089'] },
        { characters: ['OP03-078'] },
        OPP,
      );
      plant(g, 'OP03-078', [
        {
          id: 'p',
          kind: 'permanent',
          conditions: [{ yourTurn: true }],
          apply: [{ cost: { target: { from: 'characters', owner: 'opponent' }, amount: -3 } }],
        },
      ]);
      expect(g.card(g.find('p1', 'characters', 'OP04-089')).cost).toBe(0);
    },
  );
});

describe('OP10-049 Sabo', () => {
  // The official answer: yes. As for Tashigi (Q16), the engine offers no replacement when Sabo is
  // himself among the cards K.O.d by the same effect: both are K.O.d.
  it.fails(
    'Q20: Sabo K.O.d together with another base cost 7 or less Character can return himself to the hand instead',
    () => {
      const g = mk({ characters: ['OP10-049', V.c7] }, {}, OPP);
      plantOpponentEffect(g, KO_TWO);
      pick(g, [g.find('p1', 'characters', 'OP10-049'), g.find('p1', 'characters', V.c7)]);
      expectDecision(g, 'optional', 'p1');
      accept(g);
      expect(ids(g, 'p1', 'characters')).toEqual([V.c7]);
      expect(hand(g, 'p1')).toEqual(['OP10-049']);
    },
  );
});

describe('OP10-057 Leo', () => {
  it('Q21: adding only 1 card still places the rest at the bottom and trashes 1 card from the hand', () => {
    const DR_EVENT = 'OP04-094';
    const g = game(
      {
        leader: USOPP_LEADER,
        hand: ['OP10-057', V.c2],
        deck: [DR_EVENT, V.c1, V.c3, V.c4, V.c5, V.c6],
        costArea: { active: 1, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP10-057');
    accept(g);
    pick(g, [g.find('p1', 'deck', DR_EVENT)]); // only 1 card added
    drive(g);
    expect(hand(g, 'p1')).toEqual([DR_EVENT]);
    expect(trash(g, 'p1')).toEqual([V.c2]); // the 1 card trashed from the hand
    // The 4 cards not taken went to the bottom; the 6th card of the deck is still on top.
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c6);
  });
});

describe('OP10-058 Rebecca', () => {
  const start = (extraField: string[] = []) => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP10-058', DR2, DR3],
        deck: [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6],
        characters: extraField,
        costArea: { active: 7, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [C8] },
    );
    plant(g, DR2, [{ id: 'a', kind: 'auto', when: ['onPlay'], effect: [{ do: { draw: 1 } }] }]);
    plant(g, DR3, [{ id: 'b', kind: 'auto', when: ['onPlay'], effect: [{ do: { draw: 1 } }] }]);
    play(g, 'OP10-058');
    pick(g, [g.find('p1', 'hand', DR2), g.find('p1', 'hand', DR3)]);
    return g;
  };

  // The official answer: the player picks the order of the two [On Play] effects. The engine asks
  // nothing: the two Characters are played one after the other and their effects resolve in the
  // order they were played (each play is its own batch, so `drainPending` sees no group to order).
  it.fails(
    'Q23: the player who played the two Characters chooses the order of their [On Play] effects',
    () => {
      const g = start();
      pick(g, [g.find('p1', 'hand', DR2)]); // played active; DR3 rested
      expectDecision(g, 'order', 'p1');
    },
  );

  // The official answer: no, A was trashed before its [On Play] resolved. The engine still resolves
  // A's [On Play] (planted here as a draw) although A is already in the trash.
  it.fails('Q24: a Character trashed before its [On Play] resolves cannot then activate it', () => {
    // 3 others + Rebecca = 4; the first play makes 5, the second needs one trashed: the first one.
    const g = start([V.c1, V.c2, V.c3]);
    pick(g, [g.find('p1', 'hand', DR2)]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', DR2)]); // trash the Character just played, play DR3 rested
    drive(g);
    expect(ids(g, 'p1', 'characters')).toContain(DR3);
    expect(ids(g, 'p1', 'characters')).not.toContain(DR2);
    expect(ids(g, 'p1', 'trash')).toContain(DR2);
    // Rebecca drew 1, and only DR3's [On Play] draw happened.
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});

describe('OP10-069 Fighting Fish', () => {
  it('Q26: the only DON!! given is returned by the cost: [DON!! x1] no longer holds, so no K.O.', () => {
    const g = mk(
      { characters: [{ card: 'OP10-069', don: 1 }], costArea: { active: 0, rested: 0 } },
      { characters: [V.c1] },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'OP10-069'),
      target: g.leader('p2'),
    });
    accept(g);
    payDon(g);
    // The given DON!! went back to the DON!! deck: no candidate and no K.O.
    expect(g.card(g.find('p1', 'characters', 'OP10-069')).don).toBe(0);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});

describe('OP10-070 Trebol', () => {
  it('Q27: a Character covered by [On Play] stays covered when its base power later becomes 2000 or more', () => {
    // EB01-061 Mr.2.Bon.Kurei has 1000 base power: its [When Attacking] raises its base power.
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP10-070'],
        characters: ['EB01-061'],
        costArea: { active: 4, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP10-070');
    const kurei = g.find('p1', 'characters', 'EB01-061');
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'basePower',
        target: kurei,
        amount: 6000,
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p1',
      },
    }).state;
    expect(g.card(kurei).power).toBe(6000);
    koBy(g, 'p1', 'EB01-061', 'p2');
    expect(ids(g, 'p1', 'characters')).toContain('EB01-061');
  });
});

describe('OP10-071 Donquixote Doflamingo', () => {
  it("Q28: two Doflamingo can both use [On Your Opponent's Attack], resting the DON!! the first one added", () => {
    const g = mk(
      {
        characters: ['OP10-071', 'OP10-071'],
        costArea: { active: 1, rested: 7 },
        donDeck: 2,
      },
      { characters: [V.c7] },
      OPP,
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    // Each one: rest 1 DON!!, add 1 from the DON!! deck as active.
    for (let i = 0; i < 12 && dec(g)?.player === 'p1' && dec(g)?.kind !== 'block'; i++) {
      const d = dec(g)!;
      if (d.kind === 'optional') g.act({ type: 'optional', accept: true });
      else if (d.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
      else if (d.options?.length) g.act({ type: 'pick', choice: { option: d.options[0]!.id } });
      else if (g.legal().some((a) => a.type === 'pick'))
        g.act(g.legal().find((a) => a.type === 'pick')!);
      else g.act({ type: 'done' });
    }
    expect(don(g, 'p1')).toMatchObject({ deck: 0, rested: 9, active: 1 });
  });
});

describe('OP10-098 Liberation', () => {
  it('Q35: a Character K.O.d while its effect is negated cannot activate its [On K.O.]', () => {
    const run = (negate: boolean) => {
      const g = trigAgainst('OP10-098', { characters: ['OP18-037'] });
      if (negate) {
        g.act({ type: 'trigger', activate: true });
        none(g); // no Leader
        pick(g, [g.find('p2', 'characters', 'OP18-037')]);
      } else {
        g.act({ type: 'trigger', activate: false });
      }
      drive(g);
      koBy(g, 'p2', 'OP18-037', 'p1');
      return g;
    };
    // Control: not negated, [On K.O.] rests up to 1 of the opponent's cards (asked of p2).
    expect(dec(run(false))?.kind).toBe('choose');
    // Negated: nothing is asked.
    expect(dec(run(true))?.kind).not.toBe('choose');
  });

  it('Q36: negating a card does not remove keywords granted to it by other cards', () => {
    // p2's turn: p2's Scotch (printed [Blocker]) was given [Rush] by another card's effect before the attack.
    const g = game(
      { leader: 'ST01-001', life: ['OP10-098', 'ST05-007'] },
      { leader: PLAIN_BLUE, characters: [V.c7, 'OP10-008'] },
      { turn: 4, activePlayer: 'p2' },
    );
    const scotch = g.find('p2', 'characters', 'OP10-008');
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'grant',
        target: scotch,
        amount: 0,
        keyword: 'Rush',
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p2',
      },
    }).state;
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    g.act({ type: 'trigger', activate: true });
    none(g); // no Leader
    pick(g, [scotch]);
    const kw = g.card(scotch).keywords;
    expect(kw).not.toContain('Blocker'); // its own printed keyword is negated
    expect(kw).toContain('Rush'); // the one another card gave it is not
  });

  const main = (mine: string[], theirs: string[]) =>
    game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP10-098'],
        characters: mine,
        costArea: { active: 6, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: theirs },
    );
  it('Q50: a base cost 7 Character whose cost was lowered to 5 cannot be K.O.d', () => {
    const g = main([], [V.c7, V.c4]);
    raiseCost(g, g.find('p2', 'characters', V.c7), -2); // current cost 5, base cost 7
    play(g, 'OP10-098');
    // First K.O. (base cost 4 or less): only the cost 4 Character; the lowered one is not offered.
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    // Second K.O. (base cost 6 or less): nobody is left to choose, so nothing more is asked.
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7]);
  });

  it('Q51: a base cost 5 Character at current cost 4 cannot be the base cost 4 or less K.O.: only 1 K.O. in all', () => {
    const g = main([], [V.c6, V.c5]);
    raiseCost(g, g.find('p2', 'characters', V.c5), -1); // current cost 4, base cost 5
    play(g, 'OP10-098');
    // The base cost 4 or less K.O. has no target, so only the base cost 6 or less one is asked.
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c5]);
  });
});

describe('OP10-116 Damned Punk', () => {
  const cast = (p1Life: (string | { card: string; faceUp: boolean })[], p2Life: string[]) => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP10-116'],
        life: p1Life,
        costArea: { active: 4, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c5], life: p2Life },
    );
    g.act({ type: 'playCard', card: g.find('p1', 'hand', 'OP10-116') });
    return g;
  };

  it('Q41: with no Life cards to look at, the K.O. still happens', () => {
    const g = cast([], []);
    // Nothing to look at: either skipped or asked and answered "none".
    if (
      dec(g)?.kind === 'choose' &&
      !g
        .legal()
        .some(
          (a) =>
            a.type === 'pick' &&
            typeof a.choice === 'string' &&
            g.card(a.choice as InstanceId).zone === 'characters',
        )
    )
      option(g, 'none');
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
  });

  it('Q42: a face-up Life card can be looked at, and stays face-up when placed back', () => {
    const g = cast([{ card: V.c3, faceUp: true }, V.c1, V.c2], [V.c4]);
    option(g, 'you');
    option(g, 'bottom');
    const life = g.zone('p1', 'life');
    expect(life.map((c) => c.card)).toEqual([V.c1, V.c2, V.c3]);
    expect(life.at(-1)!.faceUp).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
  });
});
