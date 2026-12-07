/** Official Q&A (EB-03) rulings that are not already asserted by the card's own test. */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import {
  accept,
  BLUE,
  dec,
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
import { canHit, finishBattle, mk, SWORD_LEADER } from '../cards/helpers-w4sb.ts';
import { canPick, VIVI_L } from '../cards/helpers-eb03g1.ts';
import { shrinkLeader } from '../cards/helpers-op15g1.ts';
import { activate, ALABASTA_LEADER } from '../cards/helpers-w7c1.ts';
import { WITH_WHEN_ATTACKING } from '../cards/helpers-w6c1.ts';

describe('EB03-004 Carina', () => {
  it('Q2: a base power of 6000 or more gained from another effect counts, so Carina loses its +4000', () => {
    // Stand-in for [Shuraiya] ("base power becomes the same as your opponent's Leader", unscripted).
    const g = game(
      { leader: VIVI_L, characters: ['EB03-004', V.c2] },
      { leader: 'OP02-001', characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    const carina = g.find('p1', 'characters', 'EB03-004');
    expect(g.power(carina)).toBe(6000); // 2000 + 4000: no Character with 6000 base power
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'basePower',
        target: g.find('p1', 'characters', V.c2),
        amount: 6000,
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p1',
      },
    }).state;
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(6000);
    expect(g.power(carina)).toBe(2000);
  });
});

describe('EB03-006 Nami', () => {
  it('Q3: a Leader that is active with 0 power or less can still be given -5000 to draw', () => {
    const g = game(
      { leader: ALABASTA_LEADER, hand: ['EB03-006'], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    shrinkLeader(g, 'p1', g.power(g.leader('p1'))!);
    expect(g.power(g.leader('p1'))).toBe(0);
    play(g, 'EB03-006');
    accept(g);
    expect(g.power(g.leader('p1'))).toBe(-5000);
    expect(hand(g, 'p1')).toEqual([BLUE]);
  });
});

describe('EB03-008 Hibari', () => {
  it('Q4: with [Koby] as Leader, Hibari can choose herself and attack an active Character', () => {
    const g = mk({ hand: ['EB03-008'], leader: SWORD_LEADER }, { characters: [V.c1] });
    play(g, 'EB03-008');
    pick(g, [g.find('p1', 'characters', 'EB03-008')]);
    const me = g.find('p1', 'characters', 'EB03-008');
    expect(canHit(g, me, g.find('p2', 'characters', V.c1))).toBe(true);
  });
});

describe('EB03-021 Alvida', () => {
  it('Q8: a Character whose printed cost is 4+ but is now 3 or less cannot be placed', () => {
    const g = mk({ hand: ['EB03-021', V.c1], characters: [] }, { characters: [V.c4, V.c2] });
    const four = g.find('p2', 'characters', V.c4);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cost',
        target: four,
        amount: -1,
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p1',
      },
    }).state;
    expect(g.card(four).cost).toBe(3);
    play(g, 'EB03-021');
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g); // the first pick (4000 base power or less)
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, four)).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true); // control: base cost 2
  });
});

describe('EB03-051 Charlotte Smoothie', () => {
  it('Q16: with a face-up Life card and no cost 2 or less opposing Character, all Life still turns face-down', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['EB03-051'],
        life: [{ card: BLUE, faceUp: true }, BLUE],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c3] },
    );
    play(g, 'EB03-051');
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.zone('p1', 'life').map((c) => c.faceUp)).toEqual([false, false]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});

describe('EB03-055 Nico Robin', () => {
  /** p2 attacks p1's rested Robin and wins; `prep` runs first (turn 4). [On K.O.] next. */
  const koed = (
    opts: {
      oppLife?: string[];
      oppLeader?: string;
      oppHand?: string[];
      oppChars?: string[];
      keyword?: string;
    } = {},
  ) => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [{ card: 'EB03-055', rested: true }],
        life: [V.c1, V.c2, V.c3],
      },
      {
        leader: opts.oppLeader ?? PLAIN_BLUE,
        characters: [V.c7, ...(opts.oppChars ?? [])],
        life: opts.oppLife ?? [V.c4, V.c5, V.c6],
        ...(opts.oppHand ? { hand: opts.oppHand } : {}),
      },
      { turn: 4, activePlayer: 'p2' },
    );
    if (opts.keyword)
      g.state = applyOp(g.state, {
        op: 'modifier',
        mod: {
          kind: 'grant',
          keyword: opts.keyword,
          target: g.find('p1', 'characters', 'EB03-055'),
          duration: { kind: 'thisTurn', turn: 4 },
          controller: 'p1',
        },
      }).state;
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', 'EB03-055'),
    });
    finishBattle(g);
    return g;
  };

  it('Q17: the opponent cannot answer the [On K.O.] damage with [Blocker] or [Counter]', () => {
    const g = koed({ oppHand: [V.c1], oppChars: [] });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    // No block or counter step: the damage resolves straight to p2's Life (a [Trigger] check at most).
    expect(['block', 'counter']).not.toContain(dec(g)?.kind);
    if (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.life('p2')).toBe(2);
  });

  it('Q18: a [Trigger] on the Life card added to the hand by this damage can be activated', () => {
    const g = koed({ oppLife: ['EB02-055', V.c5, V.c6], oppLeader: 'OP11-021' });
    accept(g);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p2', 'characters').map((c) => c.card)).toContain('EB02-055');
  });

  it('Q19: [Banish] does not trash the Life card taken by this damage: it goes to the hand', () => {
    const g = koed({ keyword: 'Banish' });
    accept(g);
    if (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.life('p2')).toBe(2);
    expect(hand(g, 'p2')).toEqual([V.c4]);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('Q20: [Double Attack] does not make this effect deal 2 damage', () => {
    const g = koed({ keyword: 'Double Attack' });
    accept(g);
    if (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.life('p2')).toBe(2);
  });

  it('Q21: this damage wins the game when the opponent has 0 Life cards', () => {
    const g = koed({ oppLife: [] });
    accept(g);
    expect(queries.result(g.state)).toMatchObject({ winner: 'p1' });
  });
});

describe('EB03-001 Nefeltari Vivi', () => {
  // The engine reads "[When Attacking] effect" from the printed text (eval.ts printsTiming), so a
  // negated Character still counts as having one (the filter ignores the negate modifier).
  it.fails(
    'Q23: a Character whose [When Attacking] effect is negated counts as having none',
    () => {
      const g = game(
        {
          leader: 'EB03-001',
          characters: [WITH_WHEN_ATTACKING, V.c2],
          costArea: { active: 3, rested: 0 },
        },
        { leader: PLAIN_BLUE, characters: [V.c3] },
      );
      g.state = applyOp(g.state, {
        op: 'modifier',
        mod: {
          kind: 'negate',
          target: g.find('p1', 'characters', WITH_WHEN_ATTACKING),
          duration: { kind: 'thisTurn', turn: 3 },
          controller: 'p2',
        },
      }).state;
      activate(g, g.leader('p1'), 'activate');
      none(g); // the -2000 target
      expect(canPick(g, g.find('p1', 'characters', WITH_WHEN_ATTACKING))).toBe(true);
    },
  );
});
