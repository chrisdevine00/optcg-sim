/**
 * Bandai's general rules Q&A (qa_rules.pdf): one test per question that the engine's own rule tests
 * do not already assert exactly. Questions that are answered by an existing rule test are cited in
 * docs/research/qa-audit/qa_rules.json instead of repeated here.
 */
import { describe, expect, it } from 'vitest';
import { project, queries, type ProjectedView } from '@optcg/engine';
import { SEALED_LEADER } from '../../src/defs.ts';
import { scenario, type TestGame } from '../fixtures/index.ts';
import type { Ability } from '../../src/testing.ts';
import {
  BLOCKER,
  BLOCKER_LAW,
  DOUBLE,
  EVENT_RED,
  give,
  KAIDO,
  LUFFY,
  noDefence,
  op,
  PUR_1,
  PUR_1B,
  RED_1,
  RED_5,
  BANISH,
  takeDamage,
  times,
  types,
} from '../support/game.ts';
import { dec, expectDecision, option, pick, play, accept, decline, V } from '../cards/helpers.ts';

const life = times(5, PUR_1);

/** A power or cost modifier for the rest of turn 3 (the default scenario turn). */
const mod = (
  g: TestGame,
  target: string,
  amount: number,
  kind: 'power' | 'cost' = 'power',
): void => {
  op(g, {
    op: 'modifier',
    mod: {
      kind,
      target,
      amount,
      controller: 'p2',
      duration: { kind: 'thisTurn', turn: 3 },
    },
  });
};
const restrict = (g: TestGame, target: string, kind: 'cannotBeRested' | 'cannotBlock'): void => {
  op(g, {
    op: 'modifier',
    mod: { kind, target, controller: 'p2', duration: { kind: 'thisTurn', turn: 3 } },
  });
};
const emit = (label: string) => ({ op: 'emit' as const, label });
const resolved = (g: TestGame, from = 0): string[] =>
  g.events
    .slice(from)
    .filter((e) => e.type === 'EffectResolved')
    .map((e) => (e as unknown as { label: string }).label);
const activateMain = (id: string, extra: Partial<Ability> = {}): Ability =>
  ({
    id,
    kind: 'activate',
    when: 'activateMain',
    effect: [emit(id)],
    ...extra,
  }) as Ability;
const offered = (g: TestGame, card: string, ability: string): boolean =>
  g.legal().some((a) => a.type === 'activate' && a.card === card && a.ability === ability);

describe('Basic Rules: power, cost and DON!!', () => {
  it('Q3: a Character reduced to 0 power or less by an effect stays on the field', () => {
    const g = scenario({ p1: { leader: LUFFY, characters: [RED_5] }, p2: { leader: KAIDO } });
    const c = g.find('p1', 'characters', RED_5);
    mod(g, c, -6000);
    expect(g.power(c)).toBe(0);
    mod(g, c, -3000);
    expect(g.power(c)).toBe(-3000);
    expect(g.card(c).zone).toBe('characters');
  });

  it('Q4: a DON!! card given to a Character cannot be moved to another card; giving takes DON!! from the cost area', () => {
    const g = scenario({
      p1: {
        leader: LUFFY,
        characters: [
          { card: RED_5, don: 1 },
          { card: RED_1, don: 0 },
        ],
        costArea: { active: 1, rested: 0 },
      },
      p2: { leader: KAIDO },
    });
    const a = g.find('p1', 'characters', RED_5);
    const b = g.find('p1', 'characters', RED_1);
    // The only DON!! action there is takes a DON!! from the cost area.
    g.act({ type: 'giveDon', target: b });
    expect(g.card(a).don).toBe(1);
    expect(g.card(b).don).toBe(1);
    // With the cost area empty, DON!! already given cannot be given again.
    expect(g.legal().some((x) => x.type === 'giveDon')).toBe(false);
  });

  it('Q7: -10000 power on a 6000 power Character makes it -4000 power', () => {
    const g = scenario({ p1: { leader: LUFFY, characters: [RED_5] }, p2: { leader: KAIDO } });
    const c = g.find('p1', 'characters', RED_5);
    expect(g.power(c)).toBe(6000);
    mod(g, c, -10000);
    expect(g.power(c)).toBe(-4000);
  });

  it('Q8: 1 DON!! given to a Character at -4000 power makes it -3000 power', () => {
    const g = scenario({
      p1: {
        leader: LUFFY,
        characters: [{ card: RED_5, don: 0 }],
        costArea: { active: 1, rested: 0 },
      },
      p2: { leader: KAIDO },
    });
    const c = g.find('p1', 'characters', RED_5);
    mod(g, c, -10000);
    g.act({ type: 'giveDon', target: c });
    expect(g.power(c)).toBe(-3000);
  });

  it('Q10: a Character that had a negative cost returns to hand and is played at its printed cost', () => {
    const g = scenario({
      p1: { leader: LUFFY, characters: [V.c3], costArea: { active: 2, rested: 0 } },
      p2: { leader: KAIDO },
    });
    const c = g.find('p1', 'characters', V.c3);
    mod(g, c, -6, 'cost');
    expect(g.card(c).cost).toBe(0); // treated as 0, not -3
    op(g, { op: 'bounce', card: c, by: 'p2' });
    const inHand = g.find('p1', 'hand', V.c3);
    expect(g.card(inHand).cost).toBe(3);
    // Not playable for free: it needs its 3 DON!!, and p1 has 2.
    expect(g.isLegal({ type: 'playCard', card: inHand, player: 'p1' })).toBe(false);
  });

  it('Q17: a [DON!! x1] effect still applies when the card has more than 1 DON!! given', () => {
    const g = scenario({
      p1: { leader: LUFFY, characters: [{ card: 'OP18-051', don: 2 }] },
      p2: { leader: KAIDO },
    });
    // 3000 base + 2 DON!! (+2000) + 1000 from its [DON!! x1] effect.
    expect(g.power(g.find('p1', 'characters', 'OP18-051'))).toBe(6000);
  });

  it('Q18: a [DON!! -1] cost may return a DON!! card that is given to a Leader or Character', () => {
    const g = scenario({
      p1: {
        leader: LUFFY,
        characters: [{ card: PUR_1, don: 1 }],
        costArea: { active: 1, rested: 0 },
      },
      p2: { leader: KAIDO },
    });
    give(g, PUR_1, [
      activateMain('a', { cost: [{ donMinus: 1 }], effect: [emit('paid')] } as Partial<Ability>),
    ]);
    const c = g.find('p1', 'characters', PUR_1);
    expect(offered(g, c, 'a')).toBe(true);
    g.act({ type: 'activate', card: c, ability: 'a' });
    expectDecision(g, 'choose');
    const classes = g
      .legal()
      .flatMap((x) => (x.type === 'pick' && typeof x.choice === 'object' ? [x.choice] : []));
    expect(classes).toContainEqual({ from: 'given', card: c });
    expect(classes).toContainEqual({ from: 'costActive' });
    g.act({ type: 'pick', choice: { from: 'given', card: c } });
    expect(g.card(c).don).toBe(0);
    expect(resolved(g)).toContain('paid');
  });

  it('Q50: effects that set DON!! active or rested only reach the cost area, never given DON!!', () => {
    const g = scenario({
      p1: {
        leader: LUFFY,
        characters: [{ card: PUR_1, don: 1 }],
        costArea: { active: 1, rested: 2 },
      },
      p2: { leader: KAIDO },
    });
    give(g, PUR_1, [
      activateMain('set', {
        effect: [
          {
            do: {
              setActive: {
                from: ['donCostArea', 'donGiven', 'donDeck'],
                owner: 'you',
                pick: { any: true },
              },
            },
          },
        ],
      } as Partial<Ability>),
    ]);
    const c = g.find('p1', 'characters', PUR_1);
    g.act({ type: 'activate', card: c, ability: 'set' });
    while (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    const don = queries.don(g.state, 'p1');
    expect(don.rested).toBe(0);
    expect(don.active).toBe(3);
    expect(g.card(c).don).toBe(1); // still given: neither set active nor rested
  });

  it('Q59: "You may rest 1 of your DON!! cards:" is an optional cost of resting 1 active cost-area DON!!', () => {
    const g = scenario({
      p1: { leader: LUFFY, characters: [PUR_1], costArea: { active: 2, rested: 0 } },
      p2: { leader: KAIDO },
    });
    give(g, PUR_1, [
      activateMain('r', { cost: [{ restDon: 1 }], effect: [emit('paid')] } as Partial<Ability>),
    ]);
    const c = g.find('p1', 'characters', PUR_1);
    g.act({ type: 'activate', card: c, ability: 'r' });
    const don = queries.don(g.state, 'p1');
    expect([don.active, don.rested]).toEqual([1, 1]);
    expect(resolved(g)).toContain('paid');
    // With no active DON!! the cost cannot be paid, so the effect cannot be used.
    const h = scenario({
      p1: { leader: LUFFY, characters: [PUR_1], costArea: { active: 0, rested: 2 } },
      p2: { leader: KAIDO },
    });
    give(h, PUR_1, [activateMain('r', { cost: [{ restDon: 1 }] } as Partial<Ability>)]);
    expect(offered(h, h.find('p1', 'characters', PUR_1), 'r')).toBe(false);
  });
});

describe('Basic Rules: effects with no target', () => {
  it('Q40: an effect that names a target can still be activated when there is no target; nothing happens', () => {
    const g = scenario({ p1: { leader: LUFFY, characters: [PUR_1] }, p2: { leader: KAIDO } });
    give(g, PUR_1, [
      activateMain('ko', {
        oncePerTurn: true,
        effect: [
          { do: { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } } },
          emit('after-ko'),
        ],
      } as Partial<Ability>),
    ]);
    const c = g.find('p1', 'characters', PUR_1);
    expect(offered(g, c, 'ko')).toBe(true);
    g.act({ type: 'activate', card: c, ability: 'ko' });
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expectDecision(g, 'main', 'p1');
    expect(resolved(g)).toContain('after-ko'); // the effect resolved, doing nothing
    expect(g.zone('p2', 'trash')).toHaveLength(0);
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
    expect(offered(g, c, 'ko')).toBe(false); // and it was used up for the turn
  });
});

describe('Basic Rules: types and names', () => {
  it('Q11: a type including "Baroque Works" also matches "Former Baroque Works"', () => {
    // OP18-048 [On Play]: play a Character with a type including "Baroque Works", cost 5 or less.
    const FORMER = 'OP01-083'; // {Former Baroque Works}, cost 2
    const g = scenario({
      p1: {
        leader: LUFFY,
        hand: ['OP18-048', FORMER, V.c3],
        costArea: { active: 6, rested: 0 },
      },
      p2: { leader: KAIDO },
    });
    play(g, 'OP18-048');
    const offeredIds = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offeredIds).toEqual([g.find('p1', 'hand', FORMER)]);
    pick(g, [g.find('p1', 'hand', FORMER)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(FORMER);
  });
});

describe('Basic Rules: battle', () => {
  it('Q15: a Character at -2000 power wins against a Leader or Character at -2000 power', () => {
    // Against a Character: the target is K.O.'d.
    const g = scenario({
      p1: { leader: LUFFY, characters: [RED_1] },
      p2: { leader: KAIDO, characters: [{ card: PUR_1, rested: true }] },
    });
    const a = g.find('p1', 'characters', RED_1);
    const t = g.find('p2', 'characters', PUR_1);
    mod(g, a, -5000);
    mod(g, t, -5000);
    expect([g.power(a), g.power(t)]).toEqual([-2000, -2000]);
    g.act({ type: 'attack', attacker: a, target: t });
    noDefence(g);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([PUR_1]);
    // Against a Leader: it wins and deals 1 damage.
    const h = scenario({
      p1: { leader: LUFFY, characters: [RED_1] },
      p2: { leader: KAIDO, life },
    });
    const a2 = h.find('p1', 'characters', RED_1);
    mod(h, a2, -5000);
    mod(h, h.leader('p2'), -7000);
    expect([h.power(a2), h.power(h.leader('p2'))]).toEqual([-2000, -2000]);
    h.act({ type: 'attack', attacker: a2, target: h.leader('p2') });
    noDefence(h);
    expect(h.life('p2')).toBe(4);
  });
});

describe('Keywords: Counter and Event timing', () => {
  it('Q22: an Event with [Counter] cannot be played in the Main Phase, only in the Counter Step', () => {
    const g = scenario({
      p1: { leader: LUFFY },
      p2: { leader: KAIDO, hand: [EVENT_RED], costArea: { active: 2, rested: 0 }, life },
    });
    give(g, EVENT_RED, [
      { id: 'c', kind: 'activate', when: 'counter', effect: [emit('countered')] } as Ability,
    ]);
    // Main Phase of p2: not playable.
    const h = scenario({
      turn: 4,
      activePlayer: 'p2',
      p1: { leader: LUFFY },
      p2: { leader: KAIDO, hand: [EVENT_RED], costArea: { active: 2, rested: 0 }, life },
    });
    give(h, EVENT_RED, [
      { id: 'c', kind: 'activate', when: 'counter', effect: [emit('countered')] } as Ability,
    ]);
    const inMain = h.find('p2', 'hand', EVENT_RED);
    expect(h.legal().some((a) => a.type === 'playCard' && a.card === inMain)).toBe(false);
    expect(offered(h, inMain, 'c')).toBe(false);
    // In the Counter Step of an attack on p2 it can be activated.
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    g.act({ type: 'block', blocker: null });
    expect(offered(g, g.find('p2', 'hand', EVENT_RED), 'c')).toBe(true);
  });

  it("Q24: [On K.O.] activates when its own Character is K.O.'d, not when it K.O.s another", () => {
    const g = scenario({
      p1: { leader: LUFFY, characters: [RED_5] },
      p2: { leader: KAIDO, characters: [{ card: PUR_1, rested: true }] },
    });
    give(g, RED_5, [{ id: 'k', kind: 'auto', when: ['onKO'], effect: [emit('attacker-ko')] }]);
    give(g, PUR_1, [{ id: 'k', kind: 'auto', when: ['onKO'], effect: [emit('target-ko')] }]);
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', RED_5),
      target: g.find('p2', 'characters', PUR_1),
    });
    noDefence(g);
    expect(resolved(g)).toEqual(['target-ko']);
  });

  it('Q25: Characters with the same name each activate their own [Once Per Turn] effect in a turn', () => {
    const g = scenario({
      p1: { leader: LUFFY, characters: [PUR_1, PUR_1] },
      p2: { leader: KAIDO },
    });
    give(g, PUR_1, [activateMain('o', { oncePerTurn: true } as Partial<Ability>)]);
    const first = g.find('p1', 'characters', PUR_1, 0);
    const second = g.find('p1', 'characters', PUR_1, 1);
    g.act({ type: 'activate', card: first, ability: 'o' });
    expect(offered(g, first, 'o')).toBe(false);
    expect(offered(g, second, 'o')).toBe(true);
    g.act({ type: 'activate', card: second, ability: 'o' });
    expect(resolved(g)).toEqual(['o', 'o']);
  });

  it('Q26: an [On Play] without a cost always activates; with a cost, the cost may be declined and the card is still played', () => {
    const g = scenario({
      p1: { leader: LUFFY, hand: [PUR_1], costArea: { active: 3, rested: 0 } },
      p2: { leader: KAIDO },
    });
    give(g, PUR_1, [{ id: 'op', kind: 'auto', when: ['onPlay'], effect: [emit('on-play')] }]);
    play(g, PUR_1);
    expect(resolved(g)).toEqual(['on-play']); // no question asked
    const h = scenario({
      p1: { leader: LUFFY, hand: [PUR_1], costArea: { active: 3, rested: 0 } },
      p2: { leader: KAIDO },
    });
    give(h, PUR_1, [
      {
        id: 'op',
        kind: 'auto',
        when: ['onPlay'],
        cost: [{ restDon: 1 }],
        effect: [emit('on-play')],
      },
    ]);
    play(h, PUR_1);
    decline(h);
    expect(h.zone('p1', 'characters').map((c) => c.card)).toEqual([PUR_1]);
    expect(resolved(h)).toEqual([]);
    const i = scenario({
      p1: { leader: LUFFY, hand: [PUR_1], costArea: { active: 3, rested: 0 } },
      p2: { leader: KAIDO },
    });
    give(i, PUR_1, [
      {
        id: 'op',
        kind: 'auto',
        when: ['onPlay'],
        cost: [{ restDon: 1 }],
        effect: [emit('on-play')],
      },
    ]);
    play(i, PUR_1);
    accept(i);
    expect(resolved(i)).toEqual(['on-play']);
  });

  it('Q27: [When Attacking] activates when its own card attacks, not when another card attacks', () => {
    const g = scenario({
      p1: { leader: LUFFY, characters: [RED_5, RED_1] },
      p2: { leader: KAIDO, life },
    });
    give(g, RED_5, [{ id: 'w', kind: 'auto', when: ['whenAttacking'], effect: [emit('red5')] }]);
    give(g, RED_1, [{ id: 'w', kind: 'auto', when: ['whenAttacking'], effect: [emit('red1')] }]);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', RED_5), target: g.leader('p2') });
    expect(resolved(g)).toEqual(['red5']);
  });

  it("Q54: [On Your Opponent's Attack] activates even when the attack targets a different card", () => {
    const g = scenario({
      p1: { leader: LUFFY },
      p2: { leader: KAIDO, characters: [PUR_1, { card: PUR_1B, rested: true }], life },
    });
    give(g, PUR_1, [
      { id: 'o', kind: 'auto', when: ['onOpponentAttack'], effect: [emit('opp-attack')] },
    ]);
    // The attack is on the rested PUR_1B, not on the Character with the effect.
    g.act({
      type: 'attack',
      attacker: g.leader('p1'),
      target: g.find('p2', 'characters', PUR_1B),
    });
    expect(resolved(g)).toEqual(['opp-attack']);
  });
});

describe('Keyword Effects: [Blocker], [Banish], [Double Attack]', () => {
  const mk = () =>
    scenario({
      p1: { leader: LUFFY, characters: [RED_5] },
      p2: {
        leader: KAIDO,
        hand: [PUR_1, PUR_1],
        characters: [BLOCKER, BLOCKER_LAW],
        life,
      },
    });

  it('Q28: only 1 [Blocker] can be activated in a battle, even when several are available', () => {
    const g = mk();
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', RED_5), target: g.leader('p2') });
    expect(g.legal().filter((a) => a.type === 'block' && a.blocker)).toHaveLength(2);
    g.act({ type: 'block', blocker: g.find('p2', 'characters', BLOCKER) });
    expect(g.legal().some((a) => a.type === 'block')).toBe(false);
    expect(g.card(g.find('p2', 'characters', BLOCKER_LAW)).rested).toBe(false);
  });

  it('Q30: a Counter can raise the power of the Character that has just activated [Blocker]', () => {
    const g = mk();
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', RED_5), target: g.leader('p2') });
    const b = g.find('p2', 'characters', BLOCKER);
    g.act({ type: 'block', blocker: b });
    g.act({ type: 'counter', card: g.find('p2', 'hand', PUR_1, 0), target: b });
    g.act({ type: 'counter', card: g.find('p2', 'hand', PUR_1, 0), target: b });
    expect(g.power(b)).toBe(7000);
    g.act({ type: 'endCounter' });
    takeDamage(g);
    expect(g.card(b).zone).toBe('characters'); // 7000 beats the 6000 attacker
  });

  it('Q33: a [Banish] hit always trashes the Life card; it is not added to hand and no [Trigger] runs', () => {
    const g = scenario({
      p1: { leader: KAIDO, characters: [BANISH] },
      p2: { leader: LUFFY, life: [RED_1, RED_1, RED_1], hand: [] },
    });
    give(g, RED_1, [{ id: 't', kind: 'trigger', effect: [emit('trigger')] }]);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', BANISH), target: g.leader('p2') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expect(dec(g)?.kind).not.toBe('trigger');
    expect(g.zone('p2', 'trash')).toHaveLength(1);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
    expect(g.life('p2')).toBe(2);
    expect(resolved(g)).not.toContain('trigger');
  });

  it('Q51: with [Double Attack], a [Trigger] from the first Life card resolves before the second damage', () => {
    const g = scenario({
      p1: { leader: 'OP13-001', characters: [DOUBLE] },
      p2: { leader: KAIDO, life: [PUR_1B, PUR_1, PUR_1] },
    });
    give(g, PUR_1B, [{ id: 't', kind: 'trigger', effect: [emit('first-trigger')] }]);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', DOUBLE), target: g.leader('p2') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expect(dec(g)).toMatchObject({ kind: 'trigger', player: 'p2' });
    // The second damage has not been dealt yet: 2 Life cards remain after the first point.
    g.act({ type: 'trigger', activate: true });
    expect(resolved(g)).toContain('first-trigger');
    expect(g.life('p2')).toBe(2);
    takeDamage(g);
    expect(g.life('p2')).toBe(1);
  });
});

describe('Basic Rules: [Trigger] and Life', () => {
  it('Q42: activating an Event\'s [Trigger] instead of adding it to hand is not "activating an Event"', () => {
    const watcher = (g: TestGame) =>
      give(g, PUR_1, [
        {
          id: 'w',
          kind: 'auto',
          when: [{ event: 'eventActivated', by: 'you' }],
          effect: [emit('event-activated')],
        } as Ability,
      ]);
    const abilities = [
      { id: 'main', kind: 'activate', when: 'main', effect: [] } as Ability,
      { id: 'trigger', kind: 'trigger', effect: [] } as Ability,
    ];
    // Control: playing the Event from hand does fire the watcher.
    const c = scenario({
      p1: {
        leader: LUFFY,
        characters: [PUR_1],
        hand: [EVENT_RED],
        costArea: { active: 2, rested: 0 },
      },
      p2: { leader: KAIDO },
    });
    watcher(c);
    give(c, EVENT_RED, abilities);
    play(c, EVENT_RED);
    expect(resolved(c)).toContain('event-activated');
    // Through a [Trigger]: it does not.
    const g = scenario({
      p1: { leader: LUFFY },
      p2: { leader: KAIDO, characters: [PUR_1], life: [EVENT_RED, PUR_1] },
    });
    watcher(g);
    give(g, EVENT_RED, abilities);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p2', 'trash').map((c) => c.card)).toContain(EVENT_RED); // the [Trigger] was used
    expect(resolved(g)).not.toContain('event-activated');
  });

  it('Q43: "1 card from the top of your Life cards" is the very top card, and "bottom" the very last one', () => {
    const g = scenario({
      p1: { leader: LUFFY },
      p2: { leader: KAIDO, life: [V.c1, V.c2, V.c3] },
    });
    const [top, , bottom] = g.zone('p2', 'life');
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    noDefence(g);
    expect(g.card(top!.instance).zone).toBe('hand');
    expect(g.zone('p2', 'life').at(-1)!.instance).toBe(bottom!.instance);
    expect(g.zone('p2', 'life').map((c) => c.card)).toEqual([V.c2, V.c3]);
  });

  it('Q44: a card placed at the bottom of an empty Life area goes into it, face-down', () => {
    const g = scenario({
      p1: { leader: LUFFY, characters: [PUR_1], hand: [V.c3] },
      p2: { leader: KAIDO },
    });
    give(g, PUR_1, [
      activateMain('l', {
        effect: [
          {
            do: {
              move: {
                what: { from: 'hand', owner: 'you', pick: { upTo: 1 } },
                to: { zone: 'life', position: 'bottom' },
              },
            },
          },
        ],
      } as Partial<Ability>),
    ]);
    g.act({ type: 'activate', card: g.find('p1', 'characters', PUR_1), ability: 'l' });
    pick(g, [g.find('p1', 'hand', V.c3)]);
    const l = g.zone('p1', 'life');
    expect(l.map((c) => c.card)).toEqual([V.c3]);
    expect(l[0]!.faceUp).toBeFalsy();
  });

  it('Q45: a card added to Life from the deck is hidden from both players', () => {
    const g = scenario({
      p1: { leader: LUFFY, characters: [PUR_1], deck: [V.c4, V.c1, V.c1], life: [V.c2] },
      p2: { leader: KAIDO },
    });
    give(g, PUR_1, [
      activateMain('l', {
        effect: [
          {
            do: {
              move: {
                what: { from: 'deckTop', owner: 'you', pick: { exactly: 1 } },
                to: { zone: 'life', position: 'top' },
              },
            },
          },
        ],
      } as Partial<Ability>),
    ]);
    g.act({ type: 'activate', card: g.find('p1', 'characters', PUR_1), ability: 'l' });
    while (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(g.life('p1')).toBe(2);
    const top = g.zone('p1', 'life')[0]!.instance;
    expect(g.card(top).card).toBe(V.c4);
    for (const who of ['p1', 'p2'] as const) {
      const view = project(g.state, who) as unknown as ProjectedView;
      const lifeCards = (view.zones as Record<string, Record<string, { card: string | null }[]>>)
        .p1!.life!;
      expect(lifeCards).toHaveLength(2);
      expect(lifeCards.every((c) => c.card === null)).toBe(true);
      expect(Object.values(view.known)).not.toContain(V.c4);
    }
  });

  it('Q46: the [Trigger] of a face-up Life card can be activated', () => {
    const g = scenario({
      p1: { leader: LUFFY },
      p2: { leader: KAIDO, life: [{ card: PUR_1B, faceUp: true }, PUR_1] },
    });
    give(g, PUR_1B, [{ id: 't', kind: 'trigger', effect: [emit('face-up-trigger')] }]);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expectDecision(g, 'trigger', 'p2');
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p2' })).toBe(true);
    g.act({ type: 'trigger', activate: true });
    expect(resolved(g)).toContain('face-up-trigger');
  });
});

describe('Advanced Rules: looking at Life (EB02-053 Myskina Olga)', () => {
  const OLGA = 'EB02-053';
  const mk = () =>
    scenario({
      p1: {
        leader: LUFFY,
        hand: [OLGA],
        costArea: { active: 3, rested: 0 },
        life: [V.c3, V.c1, V.c2],
      },
      p2: { leader: KAIDO, life: [V.c6, V.c4, V.c5] },
    });
  const lifeOf = (g: TestGame, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);

  it("Q48: after looking at your own Life card the placement choice is top or bottom of your Life, never your opponent's", () => {
    const g = mk();
    play(g, OLGA);
    option(g, 'you');
    const d = expectDecision(g, 'choose');
    expect(d.options!.map((o) => o.id).sort()).toEqual(['bottom', 'top']);
    option(g, 'bottom');
    expect(lifeOf(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
    expect(lifeOf(g, 'p2')).toEqual([V.c6, V.c4, V.c5]);
  });

  it("Q49: after looking at your opponent's Life card it goes back to the top or bottom of their Life, never yours", () => {
    const g = mk();
    play(g, OLGA);
    option(g, 'opponent');
    const d = expectDecision(g, 'choose');
    expect(d.options!.map((o) => o.id).sort()).toEqual(['bottom', 'top']);
    option(g, 'bottom');
    expect(lifeOf(g, 'p2')).toEqual([V.c4, V.c5, V.c6]);
    expect(lifeOf(g, 'p1')).toEqual([V.c3, V.c1, V.c2]);
  });
});

describe('Advanced Rules: Top Knot (OP03-074) [Trigger] "Activate this card\'s [Main] effect."', () => {
  // [Main] DON!! -1: place up to 1 of your opponent's Characters with a cost of 4 or less at the
  // bottom of the owner's deck. [Trigger] Activate this card's [Main] effect.
  const TOP_KNOT = 'OP03-074';
  const abilities = [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: { cost: { lte: 4 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    } as Ability,
    {
      id: 'trigger',
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    } as Ability,
  ];
  const hit = (active: number) => {
    const g = scenario({
      turn: 4,
      activePlayer: 'p2',
      p1: {
        leader: LUFFY,
        life: [TOP_KNOT, PUR_1],
        costArea: { active, rested: 0 },
      },
      p2: { leader: KAIDO, characters: [V.c3] },
    });
    give(g, TOP_KNOT, abilities);
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    g.act({ type: 'trigger', activate: true });
    return g;
  };

  it('Q52: the [Main] effect cannot be used without paying its DON!! -1 cost', () => {
    // No DON!! to return: nothing happens.
    const none = hit(0);
    expect(none.zone('p2', 'characters')).toHaveLength(1);
    // With a DON!! available the cost is asked; declining it means the effect does not happen.
    const declined = hit(1);
    expectDecision(declined, 'optional', 'p1');
    declined.act({ type: 'optional', accept: false });
    expect(declined.zone('p2', 'characters')).toHaveLength(1);
    // Paying it returns a DON!! and the effect happens.
    const paid = hit(1);
    expectDecision(paid, 'optional', 'p1');
    paid.act({ type: 'optional', accept: true });
    while (dec(paid)?.kind === 'choose') paid.act(paid.legal().find((x) => x.type === 'pick')!);
    expect(paid.zone('p2', 'characters')).toHaveLength(0);
    expect(paid.zone('p2', 'deck').at(-1)?.card).toBe(V.c3);
    expect(queries.don(paid.state, 'p1').active).toBe(0);
  });
});

describe('Advanced Rules: a Leader treated as having every name, type and attribute', () => {
  it("Q55: it cannot K.O. in battle a Character that cannot be K.O.'d by <Slash> attribute cards", () => {
    const run = (leader: string) => {
      const g = scenario({
        p1: { leader: { card: leader, don: 2 } },
        p2: {
          leader: 'OP03-021', // a <Slash> Leader, so OP12-036's protection is on
          characters: [{ card: 'OP12-036', rested: true }],
        },
      });
      const zoro = g.find('p2', 'characters', 'OP12-036');
      g.act({ type: 'attack', attacker: g.leader('p1'), target: zoro });
      g.act({ type: 'block', blocker: null });
      g.act({ type: 'endCounter' });
      return { g, types: types(g.events) };
    };
    // Control: a Leader without the <Slash> attribute (7000 vs 6000) K.O.s it.
    const control = run(KAIDO);
    expect(control.g.zone('p2', 'characters')).toHaveLength(0);
    const event = run(SEALED_LEADER);
    expect(event.g.zone('p2', 'characters')).toHaveLength(1);
    expect(event.types).toContain('KOPrevented');
  });

  it('Q57: it satisfies "a type including \\"XX\\"" (a Leader with a type including "Baroque Works")', () => {
    const g = scenario({
      p1: { leader: SEALED_LEADER, hand: ['OP18-047'], costArea: { active: 2, rested: 0 } },
      p2: { leader: KAIDO },
    });
    // OP18-047 [On Play]: your Leader with the {Cross Guild} type or a type including "Baroque Works"
    // gains [Unblockable].
    play(g, 'OP18-047');
    expect(g.card(g.leader('p1')).keywords).toContain('Unblockable');
  });

  it('Q58: with such a Leader, [Kung Fu Jugon] gains [Blocker] from "a [Kung Fu Jugon] other than this Character"', () => {
    const JUGON = 'OP04-005';
    const blockerIf = (leader: string) => {
      const g = scenario({
        p1: { leader, characters: [JUGON] },
        p2: { leader: KAIDO },
      });
      give(g, JUGON, [
        {
          id: 'jugon',
          kind: 'permanent',
          conditions: [
            {
              exists: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { all: [{ name: 'Kung Fu Jugon' }, { isSelf: false }] },
              },
            },
          ],
          apply: [
            {
              grant: {
                target: { from: 'self', owner: 'you' },
                keyword: 'Blocker',
                duration: 'thisTurn',
              },
            },
          ],
        } as unknown as Ability,
      ]);
      return g.card(g.find('p1', 'characters', JUGON)).keywords.includes('Blocker');
    };
    expect(blockerIf(KAIDO)).toBe(false);
    expect(blockerIf(SEALED_LEADER)).toBe(true);
  });
});

describe('Advanced Rules: "cannot be rested"', () => {
  it('Q60: a Character that cannot be rested cannot attack', () => {
    const g = scenario({ p1: { leader: LUFFY, characters: [RED_5] }, p2: { leader: KAIDO, life } });
    const c = g.find('p1', 'characters', RED_5);
    expect(g.isLegal({ type: 'attack', attacker: c, target: g.leader('p2'), player: 'p1' })).toBe(
      true,
    );
    restrict(g, c, 'cannotBeRested');
    expect(g.isLegal({ type: 'attack', attacker: c, target: g.leader('p2'), player: 'p1' })).toBe(
      false,
    );
  });

  it('Q61: a Character that cannot be rested cannot activate an effect whose cost is resting it', () => {
    const g = scenario({ p1: { leader: LUFFY, characters: [PUR_1] }, p2: { leader: KAIDO } });
    give(g, PUR_1, [activateMain('r', { cost: [{ restSelf: true }] } as Partial<Ability>)]);
    const c = g.find('p1', 'characters', PUR_1);
    expect(offered(g, c, 'r')).toBe(true);
    restrict(g, c, 'cannotBeRested');
    expect(offered(g, c, 'r')).toBe(false);
  });

  it('Q62: a Character that cannot be rested cannot activate [Blocker]', () => {
    const g = scenario({
      p1: { leader: LUFFY, characters: [RED_5] },
      p2: { leader: KAIDO, characters: [BLOCKER], life },
    });
    restrict(g, g.find('p2', 'characters', BLOCKER), 'cannotBeRested');
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', RED_5), target: g.leader('p2') });
    expect(g.legal().filter((a) => a.type === 'block' && a.blocker)).toEqual([]);
  });

  it("Q63: a Character that cannot be rested is not rested by the effects of either player's other cards", () => {
    // Control: without the restriction the same effect rests the Character.
    const free = scenario({
      p1: { leader: LUFFY, characters: [PUR_1, V.c3] },
      p2: { leader: KAIDO },
    });
    give(free, PUR_1, [
      activateMain('mine', {
        effect: [
          {
            do: {
              rest: {
                from: 'characters',
                owner: 'you',
                filter: { cost: { gte: 3 } },
                pick: { upTo: 1 },
              },
            },
          },
        ],
      } as Partial<Ability>),
    ]);
    free.act({ type: 'activate', card: free.find('p1', 'characters', PUR_1), ability: 'mine' });
    pick(free, [free.find('p1', 'characters', V.c3)]);
    expect(free.card(free.find('p1', 'characters', V.c3)).rested).toBe(true);
    const g = scenario({
      p1: { leader: LUFFY, characters: [PUR_1, V.c3] },
      p2: { leader: KAIDO, characters: [V.c2] },
    });
    const prot = g.find('p1', 'characters', V.c3);
    restrict(g, prot, 'cannotBeRested');
    // p1's own effect, aimed at its protected Character.
    give(g, PUR_1, [
      activateMain('mine', {
        effect: [
          {
            do: {
              rest: {
                from: 'characters',
                owner: 'you',
                filter: { cost: { gte: 3 } },
                pick: { upTo: 1 },
              },
            },
          },
        ],
      } as Partial<Ability>),
    ]);
    g.act({ type: 'activate', card: g.find('p1', 'characters', PUR_1), ability: 'mine' });
    if (dec(g)?.kind === 'choose') {
      if (g.legal().some((a) => a.type === 'pick' && a.choice === prot)) pick(g, [prot]);
      else g.act({ type: 'done' });
    }
    expect(g.card(prot).rested).toBe(false);
    // the opponent's effect on it: p2 takes the turn.
    const h = scenario({
      turn: 4,
      activePlayer: 'p2',
      p1: { leader: LUFFY, characters: [V.c3] },
      p2: { leader: KAIDO, characters: [PUR_1] },
    });
    const prot2 = h.find('p1', 'characters', V.c3);
    op(h, {
      op: 'modifier',
      mod: {
        kind: 'cannotBeRested',
        target: prot2,
        controller: 'p1',
        duration: { kind: 'thisTurn', turn: 4 },
      },
    });
    give(h, PUR_1, [
      activateMain('theirs', {
        effect: [{ do: { rest: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } } }],
      } as Partial<Ability>),
    ]);
    h.act({ type: 'activate', card: h.find('p2', 'characters', PUR_1), ability: 'theirs' });
    if (dec(h)?.kind === 'choose') {
      if (h.legal().some((a) => a.type === 'pick' && a.choice === prot2)) pick(h, [prot2]);
      else h.act({ type: 'done' });
    }
    expect(h.card(prot2).rested).toBe(false);
  });
});
