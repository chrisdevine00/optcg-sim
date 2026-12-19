/**
 * OP05-001 Sabo (Leader, Red/Black, 5000, 4 Life, Revolutionary Army).
 *
 * Card text: "[DON!! x1][Opponent's Turn][Once Per Turn] If your Character with 5000 power or more
 * would be K.O.'d, you may give that Character −1000 power during this turn instead of that
 * Character being K.O.'d."
 *
 * Q&A (QA-OP05):
 *  - a Character with base power 4000 or less that is attacked and reaches 5000 power in the Counter
 *    Step may be saved (Yes);
 *  - if I declined the effect, another Character with 5000+ power K.O.'d the same turn can still use
 *    it, because [Once Per Turn] only counts once the "instead" was resolved (Yes);
 *  - against OP01-094 Kaido's [On Play] K.O.'ing 2 of my 5000+ Characters, I can use it once and
 *    choose that both or neither are K.O.'d (both survive with −1000).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, attack, endTurn, passBlock, play } from '../helpers.ts';
import { myTurn, side, theirTurn, canCounterWith, useCounter, offered } from './kit.ts';
import { C, cardsIn, no, rested, withDon, yes } from './helpers-op05-ind-g5.ts';

/** p2's turn 4: p1 defends with Sabo (1 DON!! given unless `don` is 0). */
function sg(
  chars: PlayerSpec['characters'],
  opts: { don?: number; hand?: string[]; opp?: Partial<PlayerSpec> } = {},
) {
  const don = opts.don ?? 1;
  return theirTurn(
    side(don ? (withDon(C.sabo, don) as never) : C.sabo, C.red, {
      characters: chars,
      hand: opts.hand ?? [],
      costArea: { active: 3, rested: 0 },
    }),
    side(C.luffyLeader, C.blue, { characters: [C.c7, C.c6], ...opts.opp }),
  );
}
const hit = (g: ReturnType<typeof sg>, attackerCard: string, targetCard: string, nth = 0) => {
  attack(g, g.find('p2', 'characters', attackerCard), g.find('p1', 'characters', targetCard, nth));
  passBlock(g);
  act(g, { type: 'endCounter' });
};

describe('OP05-001 Sabo: [Opponent’s Turn] a 5000+ Character that would be K.O.’d is given −1000 instead', () => {
  it('happy path: a rested Marco (5000) attacked by 9000 is offered the save; yes: Marco stays at 4000', () => {
    const g = sg([rested(C.c3)]);
    hit(g, C.c7, C.c3);
    expect(offered(g, 'p1')).toBe(true);
    yes(g);
    const marco = g.find('p1', 'characters', C.c3);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([C.c3]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([]);
    expect(g.power(marco)).toBe(4000);
  });

  it('"you may": declining lets the Character be K.O.’d as normal', () => {
    const g = sg([rested(C.c3)]);
    hit(g, C.c7, C.c3);
    expect(offered(g, 'p1')).toBe(true);
    no(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([C.c3]);
  });

  it('[DON!! x1]: with no DON!! given to the Sabo Leader the effect is off and the Character is K.O.’d', () => {
    const g = sg([rested(C.c3)], { don: 0 });
    hit(g, C.c7, C.c3);
    expect(offered(g, 'p1')).toBe(false);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([C.c3]);
  });

  it('"5000 power or more": a 4000-power Character (Sai) is not covered and is K.O.’d', () => {
    const g = sg([rested(C.c2)]);
    hit(g, C.c7, C.c2);
    expect(offered(g, 'p1')).toBe(false);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([C.c2]);
  });

  it('a 6000-power Character (Hajrudin) is covered and ends at 5000', () => {
    const g = sg([rested(C.c4)]);
    hit(g, C.c7, C.c4);
    yes(g);
    expect(g.power(g.find('p1', 'characters', C.c4))).toBe(5000);
  });

  it('Q&A: a 4000 base-power Character that reaches 5000 with a Counter and would be K.O.’d can be saved (Yes)', () => {
    const g = sg([rested(C.c2)], { hand: [C.c1], opp: { characters: [C.c4] } });
    const attacker = g.find('p2', 'characters', C.c4); // 6000
    attack(g, attacker, g.find('p1', 'characters', C.c2));
    passBlock(g);
    const counter = g.find('p1', 'hand', C.c1); // Komachiyo, Counter +1000
    expect(canCounterWith(g, counter)).toBe(true);
    useCounter(g, counter, g.find('p1', 'characters', C.c2));
    act(g, { type: 'endCounter' });
    expect(offered(g, 'p1')).toBe(true);
    yes(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([C.c2]);
  });

  it('[Once Per Turn]: after one save, a second 5000+ Character K.O.’d in the same turn is not offered it', () => {
    const g = sg([rested(C.c3), rested(C.c3)]);
    hit(g, C.c7, C.c3, 0);
    yes(g);
    hit(g, C.c6, C.c3, 1);
    expect(offered(g, 'p1')).toBe(false);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([C.c3]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([C.c3]);
  });

  it('Q&A: if I declined, another 5000+ Character K.O.’d later the same turn can still use it', () => {
    const g = sg([rested(C.c3), rested(C.c3)]);
    hit(g, C.c7, C.c3, 0);
    expect(offered(g, 'p1')).toBe(true);
    no(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([C.c3]);
    hit(g, C.c6, C.c3, 0);
    expect(offered(g, 'p1')).toBe(true);
    yes(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([C.c3]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([C.c3]);
  });

  it('the −1000 lasts only the turn it was given: back at 5000 in my next turn', () => {
    const g = sg([rested(C.c3)]);
    hit(g, C.c7, C.c3);
    yes(g);
    const marco = g.find('p1', 'characters', C.c3);
    expect(g.power(marco)).toBe(4000);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
  });

  it('the limit resets the next time it is the opponent’s turn', () => {
    const g = sg([rested(C.c3), rested(C.c3)]);
    hit(g, C.c7, C.c3, 0);
    yes(g);
    endTurn(g); // p1's turn 5: the DON!! on the Leader returned in my Refresh Phase; give one again
    act(g, { type: 'giveDon', target: g.leader('p1') });
    attack(g, g.find('p1', 'characters', C.c3, 1), g.leader('p2'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    while (g.decider === 'p2' && g.legal().some((a) => a.type === 'trigger'))
      act(g, { type: 'trigger', activate: false });
    endTurn(g); // p2's turn 6
    const rest = g.zone('p1', 'characters').filter((c) => c.rested);
    expect(rest.length).toBeGreaterThan(0);
    attack(g, g.find('p2', 'characters', C.c7), rest[0]!.instance);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(offered(g, 'p1')).toBe(true);
  });

  it('[Opponent’s Turn]: on my own turn a Character of mine K.O.’d by the opponent’s [Trigger] gets no save', () => {
    // OP12-104 Sentomaru: [Trigger] K.O. up to 1 of your opponent's Characters with a cost of 4 or less.
    const g = myTurn(
      side(withDon(C.sabo, 1) as never, C.red, { characters: [C.c3] }),
      side(C.luffyLeader, C.blue, { life: ['OP12-104', C.blue, C.blue, C.blue] }),
    );
    attack(g, g.leader('p1'), g.leader('p2'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(g.decider).toBe('p2');
    act(g, { type: 'trigger', activate: true });
    while (g.decider === 'p2' && g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    if (g.decider === 'p2' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
    expect(offered(g, 'p1')).toBe(false);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([C.c3]);
  });
});

describe('OP05-001 Sabo: Q&A, one effect K.O.s two 5000+ Characters at once (the Q&A’s OP01-094 Kaido case, with OP06-040 Shark Arrows)', () => {
  /** p2 plays [Main] K.O. up to 2 of the opponent's rested Characters with cost 3 or less; both Marcos are the targets. */
  function sharkArrows() {
    const g = theirTurn(
      side(withDon(C.sabo, 1) as never, C.red, { characters: [rested(C.c3), rested(C.c3)] }),
      side(C.kaidoLeader, C.blue, { hand: ['OP06-040'], costArea: { active: 10, rested: 0 } }),
    );
    play(g, g.find('p2', 'hand', 'OP06-040'));
    while (g.decider === 'p2' && g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    if (g.decider === 'p2' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
    return g;
  }

  it('using the effect once saves both Characters (each −1000); neither is K.O.’d', () => {
    const g = sharkArrows();
    expect(offered(g, 'p1')).toBe(true);
    yes(g);
    while (g.decider === 'p1' && g.legal().some((a) => a.type === 'optional' && a.accept)) yes(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([C.c3, C.c3]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([]);
    for (const m of g.zone('p1', 'characters')) expect(g.power(m.instance)).toBe(4000);
  });

  it('declining lets both be K.O.’d', () => {
    const g = sharkArrows();
    expect(offered(g, 'p1')).toBe(true);
    no(g);
    while (g.decider === 'p1' && g.legal().some((a) => a.type === 'optional')) no(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([C.c3, C.c3]);
  });

  it('a K.O. by an opposing effect (not battle) is covered too: one Marco, saved at 4000', () => {
    const g = theirTurn(
      side(withDon(C.sabo, 1) as never, C.red, { characters: [rested(C.c3)] }),
      side(C.kaidoLeader, C.blue, { hand: ['OP06-040'], costArea: { active: 10, rested: 0 } }),
    );
    play(g, g.find('p2', 'hand', 'OP06-040'));
    while (g.decider === 'p2' && g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    if (g.decider === 'p2' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
    expect(offered(g, 'p1')).toBe(true);
    yes(g);
    expect(g.power(g.find('p1', 'characters', C.c3))).toBe(4000);
  });
});
