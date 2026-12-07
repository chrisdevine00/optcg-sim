/**
 * Bandai Q&A audit, qa_op14_eb04.pdf (OP-14 and EB-04): rulings on scripted cards, each checked by
 * driving the real engine. Rulings already asserted exactly by a card test are cited in the ledger
 * (docs/research/qa-audit/qa_op14_eb04.json) instead of repeated here.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import {
  accept,
  decline,
  dec,
  don,
  expectDecision,
  hand,
  none,
  option,
  pick,
  play,
  V,
} from '../cards/helpers.ts';
import { PLAIN_BLUE, PLAIN_PURPLE, endCounter, game, passBlock } from '../cards/helpers.ts';
import { activate, canPick, koBy, orderAll, pickable, offeredAb } from '../cards/helpers-w3s.ts';
import { canAttack, effectTrash, FM3, FM_LEADER, mine, MER3 } from '../cards/helpers-op14g2.ts';
import { COST10, COST8, donArea, SHC_LEADER } from '../cards/helpers-luffyace.ts';
import { HP3, SN2, SN5, mk, p2Attacks } from '../cards/helpers-w4sb.ts';
import { restedCard, SHC_R4 } from '../cards/helpers-op14g1.ts';
import { plantOpponentEffect } from '../cards/helpers-rgl-penel.ts';
import { trig } from '../cards/helpers-op16g4.ts';
import { koNow, plantOn, rep } from '../cards/helpers-op14g3.ts';
import { plantAndRun } from '../cards/helpers-op14g2.ts';
import { at, activateAb, RED_LEADER } from '../cards/helpers-eb04g1.ts';
import { idsOf } from '../cards/helpers-op15g2.ts';

const pw = (g: ReturnType<typeof mk>, p: 'p1' | 'p2', card: string) =>
  g.power(g.find(p, 'characters', card));

describe('OP14-001 Trafalgar Law', () => {
  const ID = 'OP14-001';

  it('Q1: the swap only takes your own Characters; an opposing Character cannot be one of the two', () => {
    const g = mk({ leader: ID, characters: [SN2, SN5] }, { characters: [SN2, HP3] });
    activate(g, g.leader('p1'), 'swap');
    expect(canPick(g, g.find('p2', 'characters', SN2))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', HP3))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', SN2))).toBe(true);
    pick(g, [g.find('p1', 'characters', SN2)]);
    expect([pw(g, 'p1', SN2), pw(g, 'p1', SN5)]).toEqual([5000, 2000]);
    expect([pw(g, 'p2', SN2), pw(g, 'p2', HP3)]).toEqual([2000, 3000]);
    // With one Character of its own and one of theirs there is nothing to swap.
    const h = mk({ leader: ID, characters: [SN2] }, { characters: [SN5] });
    activate(h, h.leader('p1'), 'swap');
    expectDecision(h, 'main', 'p1');
    expect([pw(h, 'p1', SN2), pw(h, 'p2', SN5)]).toEqual([2000, 5000]);
  });

  it('Q2: if one of the two selected Characters leaves, the other keeps the swapped power', () => {
    const g = mk({ leader: ID, characters: [SN2, SN5] });
    activate(g, g.leader('p1'), 'swap');
    pick(g, [g.find('p1', 'characters', SN2)]);
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', SN5), by: 'p2' }).state;
    expect(idsOf(g, 'p1', 'characters')).toEqual([SN2]);
    expect(pw(g, 'p1', SN2)).toBe(5000);
  });

  it('Q3: swapping with a Law that carries -2000 gives it base 0, so its power is -2000', () => {
    const LAW = 'PRB02-002';
    const g = mk({ leader: ID, characters: [LAW, 'OP14-013'] });
    // Use the Once Per Turn replacement of PRB02-002: an opposing effect K.O.s it, it takes -2000 instead.
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', LAW), by: 'p2' }).state;
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(pw(g, 'p1', LAW)).toBe(5000);
    activate(g, g.leader('p1'), 'swap');
    pick(g, [g.find('p1', 'characters', LAW)]);
    expect(pw(g, 'p1', LAW)).toBe(-2000);
    expect(pw(g, 'p1', 'OP14-013')).toBe(7000);
  });
});

describe('OP14-003 Capone"Gang"Bege', () => {
  it('Q5: a Character whose base power was raised to 7000 can K.O. it with its effect', () => {
    const ID = 'OP14-003';
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c3] },
      { activePlayer: 'p2', turn: 4 },
    );
    const src = g.find('p2', 'characters', V.c3);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'basePower',
        target: src,
        amount: 7000,
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p2',
      },
    }).state;
    expect(g.power(src)).toBe(7000);
    g.state = withAbilities(g.state, V.c3, [
      {
        id: 'k',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } } }],
      } as Ability,
    ]);
    g.act({ type: 'activate', card: src, ability: 'k' });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});

describe('OP14-009 Trafalgar Law', () => {
  it('Q6: the Leader and a Character are swapped; an opposing Character cannot be the selected one', () => {
    const ID = 'OP14-009';
    const g = p2Attacks({ leader: 'ST01-001', characters: [ID, V.c7], hand: [V.c1, V.c2] });
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    const attacker = g.find('p2', 'characters', V.c4);
    expectDecision(g, 'choose', 'p1');
    expect(pickable(g).sort()).toEqual(
      [g.find('p1', 'characters', ID), g.find('p1', 'characters', V.c7)].sort(),
    );
    expect(canPick(g, attacker)).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });
});

describe('OP14-017 Chambres', () => {
  it('Q7: if one of the two swapped Characters leaves, the other keeps the swapped power', () => {
    const g = mk({ hand: ['OP14-017'] }, { characters: [SN2, V.c4] });
    play(g, 'OP14-017');
    pick(g, [g.find('p2', 'characters', SN2)]);
    expect([pw(g, 'p2', SN2), pw(g, 'p2', V.c4)]).toEqual([6000, 2000]);
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p2', 'characters', SN2), by: 'p1' }).state;
    expect(idsOf(g, 'p2', 'characters')).toEqual([V.c4]);
    expect(pw(g, 'p2', V.c4)).toBe(2000);
  });
});

describe("OP14-024 Kin'emon", () => {
  it('Q11: the rest from [On K.O.] can also take an active DON!! card of the opponent', () => {
    const g = mk(
      { characters: ['OP14-024'] },
      { characters: [V.c2], stage: 'OP02-070', costArea: { active: 2, rested: 1 } },
    );
    koBy(g, 'p1', 'OP14-024', 'p2');
    expectDecision(g, 'choose', 'p1');
    const donPicks = g
      .legal()
      .filter((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    expect(donPicks.length).toBeGreaterThan(0);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'stage', 'OP02-070'))).toBe(true);
    g.act(donPicks[0]!);
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(don(g, 'p2')).toMatchObject({ active: 1, rested: 2 });
  });
});

describe('OP14-029 Tashigi', () => {
  it('Q14: the 2 cards rested as the cost are active Leader, Character, Stage or DON!! cards', () => {
    const g = mk({
      characters: ['OP14-029', V.c1, restedCard(V.c2)],
      stage: 'OP02-070',
      costArea: { active: 1, rested: 1 },
    });
    activate(g, g.find('p1', 'characters', 'OP14-029'), 'boost');
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', 'OP14-029'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'stage', 'OP02-070'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false); // already rested
    // One Stage and one DON!! card, 2 in all (DON!! cards are offered after the cards, in canonical order).
    g.act({ type: 'pick', choice: g.find('p1', 'stage', 'OP02-070') });
    const donPicks = g
      .legal()
      .filter((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    expect(donPicks.map((a) => (a.type === 'pick' ? a.choice : null))).toEqual([
      { from: 'costActive' },
    ]);
    g.act(donPicks[0]!);
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(g.card(g.find('p1', 'stage', 'OP02-070')).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 2 });
    expect(g.power(g.find('p1', 'characters', 'OP14-029'))).toBe(8000);
  });
});

describe('OP14-031 Nami', () => {
  it('Q16: with 5 or more DON!! rested, the end-of-turn set may be for fewer than 5', () => {
    const g = game(
      { leader: SHC_LEADER, hand: ['OP14-031'], ...donArea(4, 3) },
      { leader: PLAIN_BLUE, characters: [COST8, V.c7, COST10] },
    );
    play(g, 'OP14-031');
    none(g);
    expect(don(g, 'p1').rested).toBe(7);
    g.act({ type: 'endTurn' });
    option(g, '4');
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 3 });
  });
});

describe('OP14-040 Jinbe', () => {
  it('Q21: with 4 rested DON!! and 2 cards in hand, the [Activate: Main] can be used twice', () => {
    const g = mine('OP14-040', {
      hand: [V.c1, V.c2],
      characters: [FM3, MER3],
      costArea: { active: 1, rested: 4 },
    });
    const use = () => {
      g.act({ type: 'activate', card: g.leader('p1'), ability: 'give' });
      pick(g, [g.find('p1', 'hand', hand(g, 'p1')[0]!)]);
      for (let i = 0; i < 3 && dec(g)?.kind === 'choose'; i++) {
        const d = dec(g)!;
        if (d.options?.length) g.act({ type: 'pick', choice: { option: d.options[0]!.id } });
        else pick(g, [g.find('p1', 'characters', FM3)]);
      }
    };
    use();
    expect(g.card(g.find('p1', 'characters', FM3)).don).toBe(2);
    expect(offeredAb(g, g.leader('p1'), 'give')).toBe(true);
    use();
    expect(g.card(g.find('p1', 'characters', FM3)).don).toBe(4);
    expect(hand(g, 'p1')).toHaveLength(0);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0 });
  });
});

/** p1 (Kuroobi/Jinbe owner) attacks; the defender's top Life card is [Brook] and trashes 2 of p1's cards. */
const brookTrash = (carrier: string) => {
  const g = game(
    {
      leader: FM_LEADER,
      hand: [BLUE_, BLUE_, BLUE_, BLUE_, BLUE_, BLUE_],
      characters: [{ card: carrier, playedThisTurn: true }, V.c4],
    },
    { leader: 'OP07-097', life: ['OP09-111', V.c1, V.c1] },
  );
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c4), target: g.leader('p2') });
  passBlock(g);
  endCounter(g);
  return g;
};
const BLUE_ = 'OP02-060';

for (const [q, id, name] of [
  [24, 'OP14-045', 'Kuroobi'],
  [27, 'OP14-049', 'Jinbe'],
] as const) {
  describe(`${id} ${name}`, () => {
    it(`Q${q}: a card trashed from your hand by an opponent's [Trigger] ([Brook]) gives it [Rush]`, () => {
      const g = brookTrash(id);
      expect(canAttack(g, g.find('p1', 'characters', id), g.leader('p2'))).toBe(false);
      expectDecision(g, 'trigger', 'p2');
      g.act({ type: 'trigger', activate: true });
      expectDecision(g, 'choose', 'p1');
      pick(g, [g.find('p1', 'hand', BLUE_, 0), g.find('p1', 'hand', BLUE_, 1)]);
      expect(hand(g, 'p1')).toHaveLength(4);
      expectDecision(g, 'main', 'p1');
      expect(canAttack(g, g.find('p1', 'characters', id), g.leader('p2'))).toBe(true);
    });
  });
}

describe('OP14-048 Shiryu', () => {
  it('Q26: played as the only card in hand, its [On Play] still returns an opposing Character', () => {
    const g = mk({ hand: ['OP14-048'] }, { characters: [V.c3] });
    play(g, 'OP14-048');
    expect(hand(g, 'p1')).toHaveLength(0);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(idsOf(g, 'p2', 'characters')).toEqual([]);
    expect(hand(g, 'p2')).toContain(V.c3);
  });
});

describe('OP14-056 Wadatsumi', () => {
  it("Q30: negating Wadatsumi's own effect leaves effects it gained from other cards in place", () => {
    const g = mine(FM_LEADER, {
      hand: [BLUE_, BLUE_],
      characters: [{ card: 'OP14-056', playedThisTurn: true }, V.c1],
    });
    const me = g.find('p1', 'characters', 'OP14-056');
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'grant',
        target: me,
        keyword: 'Rush',
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p1',
      },
    }).state;
    // Printed "cannot attack" still applies, so even the granted [Rush] does not let it attack.
    expect(canAttack(g, me, g.leader('p2'))).toBe(false);
    effectTrash(g, V.c1);
    pick(g, [g.find('p1', 'hand', BLUE_)]);
    // Its own text is negated, the gained [Rush] is not: it can attack the turn it was played.
    expect(canAttack(g, me, g.leader('p2'))).toBe(true);
  });
});

describe("OP14-057 Don't Worry!! I'm Here!!", () => {
  it('Q31: Characters of the type played after the [Main] do not gain the +1000', () => {
    const g = mine(FM_LEADER, { hand: ['OP14-057', FM3], characters: [MER3] });
    play(g, 'OP14-057');
    expect(g.power(g.find('p1', 'characters', MER3))).toBe(6000);
    play(g, FM3);
    expect(g.power(g.find('p1', 'characters', FM3))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', MER3))).toBe(6000);
  });
});

describe('OP14-079 Crocodile (Leader)', () => {
  const ID = 'OP14-079';

  it('Q37: "your effects" are those of the Crocodile player: their own mill still works but their K.O. removes nothing', () => {
    // [Finger Pistol] (EB01-051, not scripted) shape: trash 2 from the top of your deck, K.O. up to 1 cost 5 or less.
    const g = game(
      { leader: ID, characters: [V.c1], deck: rep(10, V.c1) },
      { leader: PLAIN_BLUE, characters: [V.c2] },
    );
    plantOn(g, g.find('p1', 'characters', V.c1), [
      { do: { mill: { player: 'you', n: 2 } } },
      {
        do: {
          ko: {
            from: 'characters',
            owner: 'opponent',
            filter: { cost: { lte: 5 } },
            pick: { upTo: 1 },
          },
        },
      },
    ]);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p1', 'deck')).toHaveLength(8);
    expect(g.zone('p1', 'trash')).toHaveLength(2);
    expect(idsOf(g, 'p2', 'characters')).toEqual([V.c2]);
    // Control: without this Leader the same effect K.O.s it.
    const h = game(
      { leader: PLAIN_BLUE, characters: [V.c1], deck: rep(10, V.c1) },
      { leader: PLAIN_BLUE, characters: [V.c2] },
    );
    plantOn(h, h.find('p1', 'characters', V.c1), [
      { do: { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } } },
    ]);
    if (dec(h)?.kind === 'choose') pick(h, [h.find('p2', 'characters', V.c2)]);
    expect(idsOf(h, 'p2', 'characters')).toEqual([]);
  });

  it("Q38: K.O.'ing your own Character to pay: the cost-reduction effect resolves first, then its [On K.O.]", () => {
    const KO = 'EB03-047'; // Miss.Valentine(Mikita): {Baroque Works}, [On K.O.] Draw 1 card
    const g = game(
      { leader: ID, characters: [KO], hand: [] },
      { leader: PLAIN_BLUE, characters: [V.c2] },
    );
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'activate' });
    expect(idsOf(g, 'p1', 'trash')).toEqual([KO]);
    expectDecision(g, 'choose', 'p1'); // the -10 cost target comes first
    expect(hand(g, 'p1')).toHaveLength(0); // the [On K.O.] draw has not happened yet
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p2', 'characters', V.c2)).cost).toBe(0);
    if (dec(g)?.kind === 'optional') decline(g);
    expect(hand(g, 'p1')).toHaveLength(1); // the [On K.O.] draw
  });
});

describe('OP14-080 Gecko Moria (Leader)', () => {
  const ID = 'OP14-080';
  const JIGORO = 'OP06-084'; // {Thriller Bark Pirates}, [On K.O.] up to 1 Leader or Character +1000 power

  it("Q39: K.O.'ing your own Character to pay: the +1000 effect resolves first, then its [On K.O.]", () => {
    const RYUMA = 'OP14-089'; // {Thriller Bark Pirates}, [On K.O.] draw 2 cards and trash 2 cards from your hand
    const g = game(
      { leader: ID, characters: [RYUMA, V.c1] },
      { leader: PLAIN_BLUE, characters: [V.c2] },
    );
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'activate' });
    expect(idsOf(g, 'p1', 'trash')).toContain(RYUMA);
    // Ryuma's [On K.O.] (draw 2, then trash 2) runs after Moria's +1000 is already on the Leader.
    expectDecision(g, 'choose', 'p1');
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('Q40: a Character played after the [Activate: Main] does not gain the +1000', () => {
    const g = game(
      { leader: ID, characters: [JIGORO], hand: [V.c1], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'activate' });
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
    play(g, V.c1);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });
});

describe('OP14-082 Oinkchuck', () => {
  it('Q41: a {Thriller Bark Pirates} Character played after the [On K.O.] does not gain the +4 cost', () => {
    const ID = 'OP14-082';
    const TBP = 'OP06-094'; // cost 4
    const g = game(
      { leader: 'ST01-001', characters: [ID], hand: [TBP], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    koNow(g, 'p1', ID, 'p2');
    play(g, TBP);
    expect(g.card(g.find('p1', 'characters', TBP)).cost).toBe(4);
  });
});

describe('OP14-098 Crescent Cutlass', () => {
  it('Q45: a Baroque Works Character played after the [Main] does not gain the +3 cost', () => {
    const g = game(
      {
        leader: PLAIN_BLUE,
        characters: ['ST30-013'],
        hand: ['OP14-098', 'OP14-083'],
        costArea: { active: 5, rested: 0 },
      },
      { leader: PLAIN_PURPLE, characters: ['OP14-101'] }, // a cost 8 Character
    );
    play(g, 'OP14-098');
    expect(g.card(g.find('p1', 'characters', 'ST30-013')).cost).toBe(7); // 4 + 3
    play(g, 'OP14-083');
    expect(g.card(g.find('p1', 'characters', 'OP14-083')).cost).toBe(1);
  });
});

/** [Trigger] "Play up to 1 {Thriller Bark Pirates} Character with a cost of 4 or less from your trash rested." */
const TBP_TRIGGER_CARDS = [
  [42, 'OP14-082', 'Oinkchuck'],
  [43, 'OP14-089', 'Ryuma'],
  [46, 'OP14-100', 'Absalom'],
  [47, 'OP14-102', 'Kumacy'],
  [48, 'OP14-109', 'Victoria Cindry'],
  [49, 'OP14-110', 'Dr. Hogback'],
  [50, 'OP14-111', 'Perona'],
] as const;
for (const [q, id, name] of TBP_TRIGGER_CARDS) {
  describe(`${id} ${name}`, () => {
    it(`Q${q}: its [Trigger] cannot play this card itself from the trash`, () => {
      const OTHER = 'OP06-087'; // {Thriller Bark Pirates}, cost 2 (fits the cost 2 limit of Oinkchuck too)
      const g = trig(id, { leader: 'ST01-001', trash: [OTHER] });
      expectDecision(g, 'trigger', 'p1');
      g.act({ type: 'trigger', activate: true });
      // The only card offered is the one already in the trash; the triggering card is not in the trash yet.
      expectDecision(g, 'choose', 'p1');
      expect(pickable(g)).toEqual([g.find('p1', 'trash', OTHER)]);
      none(g);
      expect(idsOf(g, 'p1', 'characters')).toEqual([]);
      expect(idsOf(g, 'p1', 'trash').sort()).toEqual([id, OTHER].sort());
      // And with an empty trash nothing at all is played.
      const h = trig(id, { leader: 'ST01-001', trash: [] });
      h.act({ type: 'trigger', activate: true });
      expect(idsOf(h, 'p1', 'characters')).toEqual([]);
    });
  });
}

describe('OP14-120 Crocodile', () => {
  it('Q54: when the opponent only has a cost 10 Character, the [On Play] still draws 1 card', () => {
    const ID = 'OP14-120';
    const g = mine(
      FM_LEADER,
      { hand: [ID], costArea: { active: 8, rested: 0 } },
      { characters: ['OP14-069'] }, // cost 10
    );
    play(g, ID);
    // Cost 10 is not a target of "cost 9 or less cannot attack", but it counts for the draw.
    expect(canPick(g, g.find('p2', 'characters', 'OP14-069'))).toBe(false);
    if (dec(g)?.kind === 'choose') none(g);
    expect(hand(g, 'p1')).toHaveLength(1);
  });
});

describe('EB04-011 Scaled Neptunian', () => {
  it('Q56: [Rush: Character] attacks a rested Character the turn it is played, never an active one', () => {
    const ID = 'EB04-011';
    const g = mine(
      FM_LEADER,
      { characters: [{ card: ID, playedThisTurn: true }] },
      { characters: [V.c1, restedCard(V.c2)] },
    );
    const me = g.find('p1', 'characters', ID);
    expect(canAttack(g, me, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canAttack(g, me, g.find('p2', 'characters', V.c1))).toBe(false);
    expect(canAttack(g, me, g.leader('p2'))).toBe(false);
  });
});

describe('EB04-016 Bird Neptunian', () => {
  it("Q58: after its [Activate: Main], another Character's [End of Your Turn] cannot set a DON!! card as active", () => {
    // OP07-021 Urouge is not scripted: its [End of Your Turn] "set up to 1 DON!! active" is planted on a vanilla.
    const start = () => {
      const g = mk({
        leader: RED_LEADER,
        characters: ['EB04-016', V.c1],
        costArea: { active: 0, rested: 3 },
      });
      g.state = withAbilities(g.state, V.c1, [
        {
          id: 'u',
          kind: 'auto',
          when: ['endOfYourTurn'],
          effect: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 1 } } } }],
        } as unknown as Ability,
      ]);
      return g;
    };
    // Control: without the lock the set happens at the end of the turn.
    const c = start();
    c.act({ type: 'endTurn' });
    if (dec(c)?.kind === 'choose') option(c, '1');
    expect(don(c, 'p1')).toMatchObject({ active: 1, rested: 2 });
    const g = start();
    activateAb(g, at(g, 'p1', 'characters', 'EB04-016'), 'activate');
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
    g.act({ type: 'endTurn' });
    expectDecision(g, 'main', 'p2'); // nothing is asked: the set is blocked
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
  });
});

describe('EB04-018 Megalo', () => {
  it('Q59: played rested by an effect, its [On Play] cannot be paid (it is not active to rest)', () => {
    const ID = 'EB04-018';
    const g = mine(
      RED_LEADER,
      { hand: [ID], characters: [V.c1] },
      { characters: [restedCard(V.c5)] },
    );
    plantAndRun(g, V.c1, 'p1', [
      {
        do: { play: { what: { from: 'hand', owner: 'you', pick: { exactly: 1 } }, rested: true } },
      },
    ]);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'hand', ID)]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(dec(g)?.kind).toBe('main'); // no "you may rest this Character" question
    expect(idsOf(g, 'p2', 'characters')).toEqual([V.c5]);
  });
});

describe('OP14-041 Boa Hancock (Leader)', () => {
  it("Q61: several Characters played at once on the opponent's turn draw one card each", () => {
    const g = game(
      {
        leader: 'OP14-041',
        life: ['OP16-105'],
        trash: ['OP14-100', 'OP14-110', 'OP14-111'],
        hand: [],
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    for (let i = 0; i < 6 && dec(g)?.kind === 'choose'; i++) {
      const picks = pickable(g);
      if (picks.length) pick(g, picks.slice(0, 3));
      else none(g);
    }
    orderAll(g);
    expect(idsOf(g, 'p1', 'characters').sort()).toEqual(['OP14-100', 'OP14-110', 'OP14-111']);
    expect(hand(g, 'p1')).toHaveLength(3);
  });
});

describe('OP14-034 Monkey.D.Luffy', () => {
  it('Q19: the Character about to be K.O.d can itself be the one rested instead', () => {
    const ID = 'OP14-034';
    const g = mk({ characters: [ID, SHC_R4, V.c4] }, {}, { turn: 4, activePlayer: 'p2' });
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } });
    pick(g, [g.find('p1', 'characters', SHC_R4)]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', SHC_R4))).toBe(true);
    pick(g, [g.find('p1', 'characters', SHC_R4)]);
    expect(idsOf(g, 'p1', 'characters')).toContain(SHC_R4);
    expect(g.card(g.find('p1', 'characters', SHC_R4)).rested).toBe(true);
    expect(idsOf(g, 'p1', 'trash')).toEqual([]);
  });
});

describe('EB04-040 Flame Dragon Torch', () => {
  it('Q65: with no [Kaido] on the field, the [Main] still rests 6 DON!! and rests an opposing Character', () => {
    const g = game(
      { leader: PLAIN_BLUE, hand: ['EB04-040'], costArea: { active: 7, rested: 0 } },
      { leader: PLAIN_PURPLE, characters: [V.c7] },
    );
    play(g, 'EB04-040');
    accept(g);
    // Only the opposing Character is a candidate for the rest: no [Kaido] was asked for.
    expect(pickable(g)).toEqual([g.find('p2', 'characters', V.c7)]);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 7 }); // 1 for the Event, 6 for the cost
    expect(g.card(g.find('p2', 'characters', V.c7)).rested).toBe(true);
  });
});
