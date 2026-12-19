/**
 * Review m6b-OP-02 probes (docs/reviews/m6b-OP-02.md): the six open items and the wave against the
 * paths it touches. Each test states the reading the review settled on; none changes a script.
 */
import { describe, expect, it } from 'vitest';
import { SCRIPTED_ID_LIST } from '../../../../cards/effects/registry.ts';
import {
  dec,
  expectDecision,
  game,
  hand,
  KAIDO,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  times,
  V,
} from '../helpers.ts';
import { count, myTurn, outcomes, side, VAN } from '../../independent/cards/kit.ts';

describe('review OP-02: the [On Play] DON!! −X costs are offered whenever they can be paid', () => {
  // The blind tester's "never offered" came from a registry that did not list the group 4 scripts
  // yet (DISAGREEMENTS-OP-02-g4.md): with the registry current, the cost is asked every time.
  const CARDS = ['OP02-076', 'OP02-078', 'OP02-079', 'OP02-085', 'OP02-120'];

  it('all five are in the registry', () => {
    for (const id of CARDS) expect(SCRIPTED_ID_LIST).toContain(id);
  });

  for (const leader of [PLAIN_PURPLE, KAIDO, 'OP02-071'])
    for (const id of CARDS)
      it(`${id} with Leader ${leader}: asked, and "yes" is legal, with no target and no [SMILE] in hand`, () => {
        const g = game(
          { leader, hand: [id], costArea: { active: 10, rested: 0 } },
          { leader: PLAIN_BLUE, characters: [V.c5] },
        );
        play(g, id);
        expectDecision(g, 'optional', 'p1');
        expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(true);
        expect(g.isLegal({ type: 'optional', accept: false, player: 'p1' })).toBe(true);
      });

  it('with every DON!! rested by the play itself, rested DON!! still pay it', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: ['OP02-076'], costArea: { active: 4, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c1] },
    );
    play(g, 'OP02-076');
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(true);
  });
});

describe('review OP-02: OP02-065 Mr.3 with the OP02-049 Ivankov Leader (QA-OP02 Q32, Q47)', () => {
  const start = () =>
    myTurn(
      side('OP02-049', VAN.mohji, {
        hand: [VAN.sai],
        characters: [{ card: 'OP02-065', rested: true }],
      }),
      side('ST01-001', VAN.sunny),
    );

  it('from a 1-card hand the reachable hand sizes are exactly 0, 1 and 2 (never 3)', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    const out = outcomes(g, 'p1', (x) => String(count(x, 'p1', 'hand')));
    // 2: Mr.3 first trashes the last card, then Ivankov draws 2. 0: Ivankov first sees 1 card and
    // draws nothing, then Mr.3 trashes. 1: Mr.3 declined. 3 would mean Ivankov ignored its "if".
    expect([...out].sort()).toEqual(['0', '1', '2']);
  });

  it('the turn player is asked to order the two [End of Your Turn] effects', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    expect(g.legal().filter((a) => a.type === 'order').length).toBe(2);
  });
});

describe('review OP-02: G1 donGiven, one event per DON!! card on every path', () => {
  it('three Main Phase attaches to the Leader give three −1 cost (Garp, [Your Turn])', () => {
    const g = game(
      { leader: 'OP02-002', costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c4] },
    );
    const target = g.find('p2', 'characters', V.c4);
    for (let i = 0; i < 3; i++) {
      g.act({ type: 'giveDon', target: g.leader('p1') });
      expectDecision(g, 'choose', 'p1');
      g.act({ type: 'pick', choice: target });
      if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    }
    expect(g.card(target).cost).toBe(1);
  });

  it("the opponent's attach to its own cards does not fire your Garp", () => {
    const g = game(
      { leader: PLAIN_BLUE, costArea: { active: 3, rested: 0 } },
      { leader: 'OP02-002', characters: [V.c4] },
    );
    g.act({ type: 'giveDon', target: g.leader('p1') });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });
});

describe('review OP-02: G2 endOfThisBattle runs once and only for its own battle', () => {
  it('Mr.2 goes to the deck bottom at the end of its battle; a later attack the same turn is unaffected', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [{ card: 'OP02-064', don: 1 }, V.c3],
        hand: [V.c1],
        deck: times(10, V.c1),
      },
      { leader: PLAIN_BLUE, characters: [{ card: V.c2, rested: true }] },
    );
    const mr2 = g.find('p1', 'characters', 'OP02-064');
    g.act({ type: 'attack', attacker: mr2, target: g.leader('p2') });
    g.act({ type: 'optional', accept: true });
    while (dec(g)?.kind === 'choose' && dec(g)!.player === 'p1') {
      const a = g.legal().find((x) => x.type === 'pick');
      if (a) g.act(a);
      else g.act({ type: 'done' });
    }
    while (dec(g)?.kind !== 'main') {
      const d = dec(g)!;
      if (d.kind === 'block') g.act({ type: 'block', blocker: null });
      else if (d.kind === 'counter') g.act({ type: 'endCounter' });
      else if (d.kind === 'trigger') g.act({ type: 'trigger', activate: false });
      else g.act(g.legal().find((x) => x.type !== 'concede')!);
    }
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c3]);
    const deck = g.zone('p1', 'deck');
    expect(deck[deck.length - 1]!.card).toBe('OP02-064');
    const n = deck.length;
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', V.c3),
      target: g.leader('p2'),
    });
    while (dec(g)?.kind !== 'main') {
      const d = dec(g)!;
      if (d.kind === 'block') g.act({ type: 'block', blocker: null });
      else if (d.kind === 'counter') g.act({ type: 'endCounter' });
      else if (d.kind === 'trigger') g.act({ type: 'trigger', activate: false });
      else g.act(g.legal().find((x) => x.type !== 'concede')!);
    }
    expect(g.zone('p1', 'deck')).toHaveLength(n);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c3]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
