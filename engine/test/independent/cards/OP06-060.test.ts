/**
 * OP06-060 Vinsmoke Ichiji (Character, Purple, cost 4, 4000, Counter +1000, types The Vinsmoke Family / GERMA 66).
 *
 * Card text: "[Activate:Main] DON!! −1 (You may return the specified number of DON!! cards from
 * your field to your DON!! deck.) You may trash this Character: If your Leader has the [GERMA 66]
 * type, play up to 1 [Vinsmoke Ichiji] with a cost of 7 from your hand or trash."
 *
 * Rules: [Activate: Main] (CR 10-2-?); DON!! −1 is a cost (needs a DON!! on the field); "You may
 * trash this Character" is an optional cost; the Leader condition is read on resolution; the card
 * is played by name and cost 7; "up to 1"; it is played for free from hand or trash.
 * Scenery: OP06-061 Vinsmoke Ichiji (Purple, cost 7, 7000), OP06-042 Reiju (GERMA 66 Leader).
 */
import { describe, expect, it } from 'vitest';
import { activate, canActivate, choiceCards, choose, chooseNone, kind } from './kit.ts';
import { charsOf, handOf, myTurn, SC, side, trashOf } from './helpers-op06-ind-g2.ts';
import { queries } from '@optcg/engine';
import type { PlayerSpec } from '@optcg/engine';

const ICHIJI = 'OP06-060';
const BIG = 'OP06-061';

function game(p1: Partial<PlayerSpec> = {}, leader: string = 'OP06-042') {
  return myTurn(
    side(leader, SC.sunny, {
      characters: [ICHIJI],
      hand: [BIG],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.c1),
  );
}

const ich = (g: ReturnType<typeof game>) => g.find('p1', 'characters', ICHIJI);

/** Activate: the trash and DON!! -1 costs are paid by activating (the engine asks nothing more). */
function run(g: ReturnType<typeof game>) {
  activate(g, ich(g));
  while (kind(g) === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
}

/**
 * Finish the resolution: pick `card` (or none) for the play and answer an "order of simultaneous
 * effects" prompt (Reiju's draw and Ichiji's play trigger together; the order is not under test).
 */
function settle(g: ReturnType<typeof game>, card: string | null, zone: 'hand' | 'trash' = 'hand') {
  for (let i = 0; i < 6; i++) {
    if (kind(g) === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
    else if (kind(g) === 'choose' && card) choose(g, [g.find('p1', zone, card)]);
    else if (kind(g) === 'choose') chooseNone(g);
    else break;
  }
}

describe('OP06-060 Vinsmoke Ichiji: [Activate:Main] DON!! -1, you may trash this Character: with a GERMA 66 Leader play a cost-7 [Vinsmoke Ichiji] from hand or trash', () => {
  it('happy path: the cost-7 Ichiji from hand replaces him', () => {
    const g = game();
    run(g);
    settle(g, BIG, 'hand');
    expect(charsOf(g)).toEqual([BIG]);
    expect(trashOf(g)).toEqual([ICHIJI]);
    // Reiju's [Your Turn] draw for the returned DON!! is the only card in hand.
    expect(handOf(g)).toEqual([SC.sunny]);
  });

  it('DON!! -1: one DON!! goes back to the DON!! deck', () => {
    const g = game();
    const before = queries.don(g.state, 'p1');
    run(g);
    settle(g, BIG, 'hand');
    const after = queries.don(g.state, 'p1');
    expect(after.deck).toBe(before.deck + 1);
    expect(after.active + after.rested).toBe(before.active + before.rested - 1);
  });

  it('can play the cost-7 Ichiji from the trash instead', () => {
    const g = game({ hand: [], trash: [BIG] });
    run(g);
    settle(g, BIG, 'trash');
    expect(charsOf(g)).toEqual([BIG]);
    expect(trashOf(g)).toEqual([ICHIJI]);
  });

  it('both hand and trash are offered when both hold one', () => {
    const g = game({ hand: [BIG], trash: [BIG] });
    run(g);
    expect(choiceCards(g)).toEqual([BIG, BIG]);
    choose(g, [g.find('p1', 'trash', BIG)]);
    expect(handOf(g)).toEqual([BIG]);
    expect(charsOf(g)).toEqual([BIG]);
  });

  it('the played Ichiji costs no DON!! (only the DON!! -1 is paid)', () => {
    const g = game();
    const before = queries.don(g.state, 'p1');
    run(g);
    settle(g, BIG, 'hand');
    expect(queries.don(g.state, 'p1').rested).toBe(before.rested);
  });

  it('the Leader must have the GERMA 66 type: otherwise nothing is played', () => {
    const g = game({}, SC.luffy);
    run(g);
    expect(charsOf(g)).not.toContain(BIG);
    expect(handOf(g)).toEqual([BIG]);
  });

  it('only a cost-7 [Vinsmoke Ichiji]: the cost-4 Ichiji itself is not a candidate', () => {
    const g = game({ hand: [BIG, ICHIJI] });
    run(g);
    expect(choiceCards(g)).toEqual([BIG]);
    chooseNone(g);
  });

  it('a Character with another name or cost is not a candidate', () => {
    const g = game({ hand: [SC.c7] });
    run(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(charsOf(g)).not.toContain(SC.c7);
  });

  it('"up to 1": choosing no card to play leaves the cost paid (Ichiji trashed) and plays nothing', () => {
    const g = game();
    run(g);
    chooseNone(g);
    expect(trashOf(g)).toEqual([ICHIJI]);
    expect(charsOf(g)).toEqual([]);
    expect(handOf(g)).toEqual([BIG, SC.sunny].sort());
  });

  it('needs a DON!! on the field for DON!! -1: with none, it cannot be activated', () => {
    const g = game({ costArea: { active: 0, rested: 0 } });
    expect(canActivate(g, ich(g))).toBe(false);
  });
});
