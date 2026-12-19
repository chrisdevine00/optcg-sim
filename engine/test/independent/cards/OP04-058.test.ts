/**
 * OP04-058 Crocodile (Leader, Purple/Yellow, 5000, 4 Life, {Baroque Works}/{Seven Warlords}).
 * "[Opponent's Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!!
 * deck by your effect, add up to 1 DON!! card from your DON!! deck and set it as active."
 * Q&A (QA-OP04): with this Leader, a [Trigger] "DON!! -2: Play this card" (OP04-064) returns 2, the
 * Leader's effect adds 1 first, so the played Character's [On Play] can reach 6 DON!! and draw.
 * Scenery: OP07-076 Slow-Slow Beam Sword (Purple Event, cost 2, [Counter] DON!! -1: +2000 power
 * during this battle, then rest up to 1 opposing Character), OP06-074 Zephyr (Purple, cost 7,
 * [On Play] DON!! -1: negate...), ST03-001 Crocodile (no effect on its own, the baseline).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  attack,
  decision,
  don,
  endTurn,
  hand,
  kind,
  myTurn,
  passBlock,
  payDon,
  pickOpt,
  play,
  SC,
  side,
  theirTurn,
  times,
  useCounter,
  optionLabels,
  count,
  canActivate,
  chooseNone,
} from './helpers-op04-ind-g1.ts';
import type { TestGame } from '../../fixtures/index.ts';

const CROC = 'OP04-058';
const BEAM = 'OP07-076';
const ZEPHYR = 'OP06-074';
const SUNDAY = 'OP04-064';

/** p2 attacks p1's Leader, p1 passes the Block Step and is in the Counter Step. */
function counterStep(leader: string, p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(leader, SC.c1, { hand: [BEAM, BEAM], costArea: { active: 8, rested: 0 }, ...p1 }),
    side(SC.luffy, SC.mohji, { characters: [SC.c3] }),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}

/** Use one Beam as a Counter (cost: return 1 active DON!!); say `add` to the Leader's question. */
function beam(g: TestGame, add: '1' | '0' = '1', nth = 0): void {
  useCounter(g, g.find('p1', 'hand', BEAM, 0), g.leader('p1'));
  payDon(g, 1, 'costActive');
  for (let i = 0; i < 8 && kind(g) === 'choose'; i++) {
    if (/how many/i.test(decision(g)?.prompt ?? '')) pickOpt(g, add);
    else act(g, { type: 'done' });
  }
  void nth;
}

describe('OP04-058 Crocodile: [Opponent’s Turn][Once Per Turn] a DON!! returned by my effect adds 1 active DON!!', () => {
  it('baseline without the Leader effect: the Counter leaves 7 DON!! on the field and 3 in the DON!! deck', () => {
    const g = counterStep('ST03-001');
    beam(g);
    expect(don(g, 'p1')).toMatchObject({ deck: 3, active: 5, rested: 2 });
  });

  it('happy path: DON!! -1 on the opponent’s turn adds 1 active DON!! (6 active, deck 2)', () => {
    const g = counterStep(CROC);
    beam(g);
    expect(don(g, 'p1')).toMatchObject({ deck: 2, active: 6, rested: 2 });
    expect(kind(g)).toBe('counter');
  });

  it('the added DON!! is set active, not rested', () => {
    const g = counterStep(CROC);
    beam(g);
    expect(don(g, 'p1').rested).toBe(2); // only the 2 DON!! that paid the Event's cost
  });

  it('"up to 1": adding 0 leaves the DON!! deck alone', () => {
    const g = counterStep(CROC);
    beam(g, '0');
    expect(don(g, 'p1')).toMatchObject({ deck: 3, active: 5, rested: 2 });
  });

  it('[Once Per Turn]: a second DON!! return in the same opponent’s turn adds nothing more', () => {
    const g = counterStep(CROC);
    beam(g);
    useCounter(g, g.find('p1', 'hand', BEAM), g.leader('p1'));
    payDon(g, 1, 'costActive');
    for (let i = 0; i < 8 && kind(g) === 'choose'; i++) {
      expect(/how many/i.test(decision(g)?.prompt ?? '')).toBe(false); // no second question
      act(g, { type: 'done' });
    }
    // 8 DON!! at start: 1st Counter -1 +1 = 8 on field; 2nd Counter -1 = 7 on field; deck 3.
    expect(don(g, 'p1')).toMatchObject({ deck: 3 });
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(7);
  });

  it('[Opponent’s Turn]: on my own turn a DON!! returned by my effect adds nothing', () => {
    const g = myTurn(
      side(CROC, SC.c1, { hand: [ZEPHYR], costArea: { active: 10, rested: 0 } }),
      side(SC.luffy, SC.mohji),
    );
    play(g, g.find('p1', 'hand', ZEPHYR));
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    payDon(g, 1, 'costActive');
    for (let i = 0; i < 8 && kind(g) === 'choose'; i++) act(g, { type: 'done' });
    // 10 DON!! - 7 rested for the cost; 1 returned by Zephyr's cost; nothing added back.
    const d = don(g, 'p1');
    expect(d.active + d.rested + d.given).toBe(9);
    expect(d.deck).toBe(1);
  });

  it('a DON!! returned as a cost still counts as "returned by your effect" (Q&A: Ms. All Sunday [Trigger])', () => {
    // p1: Crocodile with 6 DON!! on the field, Ms. All Sunday on top of Life. p2 hits the Leader.
    const g = theirTurn(
      side(CROC, SC.c1, {
        life: [SUNDAY, SC.c1, SC.c1],
        deck: times(8, SC.c1),
        costArea: { active: 6, rested: 0 },
      }),
      side(SC.luffy, SC.mohji),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    // the damage takes the top Life card: a [Trigger] decision
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    payDon(g, 2, 'costActive');
    for (let i = 0; i < 12; i++) {
      const d = decision(g);
      if (!d || d.player !== 'p1') break;
      if (
        d.kind === 'choose' &&
        /how many/i.test(d.prompt ?? '') &&
        /Crocodile/.test(d.prompt ?? '')
      ) {
        pickOpt(g, '1');
      } else if (d.kind === 'order') {
        const pick = g.legal().find((a) => a.type === 'order');
        g.act(pick!);
      } else if (d.kind === 'optional') act(g, { type: 'optional', accept: true });
      else if (d.kind === 'choose') {
        const p = g.legal().find((a) => a.type === 'pick');
        if (p) g.act(p);
        else act(g, { type: 'done' });
      } else break;
    }
    // Ms. All Sunday is on the field and, having reached 6 DON!! on the field, drew 1 card.
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([SUNDAY]);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('a rested Leader still has the effect (it is a continuous trigger, not an attack)', () => {
    const g = counterStep(CROC, { leader: { card: CROC, rested: true } as never });
    beam(g);
    expect(don(g, 'p1').active).toBe(6);
  });
});
void [endTurn, optionLabels, count, canActivate, chooseNone];
