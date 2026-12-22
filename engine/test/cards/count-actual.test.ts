/**
 * "For every Character K.O.'d" (OP-06.19 OP06-095 Shadows Asgard) and "for every returned
 * Character" (P.8 P-059 The World's Continuation), owner's rulings 2026-12-21: count only the
 * Characters actually K.O.'d or returned. One saved by protection or a replacement adds nothing.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import { accept, dec, expectDecision, hand, passBlock, pick, play, V } from './helpers.ts';
import { CERBERUS, mk, names, TBP_L } from './helpers-op06g4.ts';
import { attacked, char, field, offered } from './helpers-st37.ts';
import { errorsOf } from './m6b-w1/probe.ts';

const KO_ABLE = 'OP06-089'; // Taralan: {Thriller Bark Pirates}, cost 2

describe('OP06-095 Shadows Asgard: only Characters actually K.O.d count', () => {
  it('a chosen Character that cannot be K.O.d adds nothing', () => {
    const g = mk({ leader: TBP_L, hand: ['OP06-095'], characters: [CERBERUS, KO_ABLE] });
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cannotBeKOd',
        target: g.find('p1', 'characters', CERBERUS),
        amount: 0,
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p1',
      },
    }).state;
    const leader = g.leader('p1');
    const base = g.power(leader)!;
    play(g, 'OP06-095');
    pick(g, [g.find('p1', 'characters', CERBERUS), g.find('p1', 'characters', KO_ABLE)]);
    expect(names(g, 'p1', 'characters')).toEqual([CERBERUS]);
    // +1000, then +1000 for the one K.O.d (not +2000).
    expect(g.power(leader)).toBe(base + 1000 + 1000);
  });
});

/** "If this Character would be removed from the field, you may trash 1 card from your hand instead." */
const stay = {
  id: 'stay',
  kind: 'replacement',
  replaces: {
    leaveField: { from: 'characters', owner: 'you', filter: { isSelf: true } },
    cause: 'any',
  },
  optional: true,
  instead: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
} as unknown as Ability;

describe("P-059 The World's Continuation: only Characters actually returned count", () => {
  it('a chosen Character whose return is replaced adds nothing; the bonus is chosen after', () => {
    const g = attacked({
      leader: 'OP06-001',
      characters: [V.c1, V.c2, V.c3],
      hand: ['P-059', V.c4],
      costArea: { active: 5, rested: 0 },
    });
    g.state = withAbilities(g.state, V.c2, [stay]);
    if (dec(g)?.kind === 'block') passBlock(g);
    expectDecision(g, 'counter', 'p1');
    g.act({ type: 'activate', card: g.find('p1', 'hand', 'P-059'), ability: 'counter' });
    pick(g, [char(g, 'p1', V.c1), char(g, 'p1', V.c2)]);
    // V.c2's replacement: trash V.c4 from the hand instead; V.c2 stays.
    expect(dec(g)).toMatchObject({ kind: 'optional', player: 'p1' });
    accept(g);
    if (dec(g)?.kind === 'choose' && offered(g).includes(V.c4))
      pick(g, [g.find('p1', 'hand', V.c4)]);
    expect(field(g, 'p1')).toEqual([V.c2, V.c3]);
    expect(hand(g, 'p1')).toContain(V.c1);
    // The recipient is chosen among what is on the field now: V.c2 stayed, so it may get it.
    expect(offered(g)).toEqual(['OP06-001', V.c2, V.c3].sort());
    pick(g, [g.leader('p1')]);
    // One returned: +2000 (not +4000).
    expect(g.power(g.leader('p1'))).toBe(5000 + 2000);
  });
});

describe('{ didCount } validates only after a labelled ko or move', () => {
  const ab = (label: string, read: string) => ({
    id: 'a',
    kind: 'activate',
    when: 'main',
    effect: [
      { do: { ko: { from: 'characters', owner: 'you', pick: { upTo: 1 } } }, label },
      {
        do: {
          power: {
            target: { from: 'leader', owner: 'you' },
            amount: { mul: [{ didCount: read }, 1000] },
            duration: 'thisTurn',
          },
        },
      },
    ],
  });

  it('accepts the label of an earlier ko; refuses an unknown label', () => {
    expect(errorsOf(ab('k', 'k'))).toEqual([]);
    expect(errorsOf(ab('k', 'other'))).not.toEqual([]);
  });
});
