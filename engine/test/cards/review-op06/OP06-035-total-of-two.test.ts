/**
 * Review m6b-OP-06, disagreement OP06-035 Hody Jones (DISAGREEMENTS-OP-06-g2): the engine does offer
 * the opponent's Characters and their DON!! in one pick of up to 2. The independent tests' `play`
 * helper (engine/test/independent/helpers.ts `payFromActive`) answers any choice holding a
 * `{ from: 'costActive' }` candidate as if it were the play cost, so it rested the opponent's DON!!
 * for the player. Played without that helper, a Character and a DON!! can be rested together.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { myTurn, restedOf, SC, side } from '../../independent/cards/helpers-op06-ind-g2.ts';

function start() {
  const g = myTurn(
    side(SC.luffy, SC.sunny, {
      hand: ['OP06-035'],
      costArea: { active: 7, rested: 0 },
      life: [SC.c1, SC.c2, SC.c3, SC.c4],
    }),
    side(SC.croc, SC.c1, {
      characters: [SC.c4, SC.c5, SC.c2],
      costArea: { active: 3, rested: 0 },
    }),
  );
  // The 7 cost is paid from 7 active DON!! without a choice; no helper answers anything.
  g.act({ type: 'playCard', card: g.find('p1', 'hand', 'OP06-035') });
  return g;
}

const donPick = (g: ReturnType<typeof start>) =>
  g
    .legal()
    .find(
      (a) =>
        a.type === 'pick' &&
        typeof a.choice === 'object' &&
        a.choice !== null &&
        'from' in a.choice &&
        a.choice.from === 'costActive',
    );

describe('review m6b-OP-06: OP06-035 "a total of 2" over Characters and DON!!', () => {
  it('the choice offers the Characters and the DON!! class', () => {
    const g = start();
    const d = queries.decision(g.state)!;
    expect(d.kind).toBe('choose');
    expect(d.player).toBe('p1');
    expect(d.max).toBe(2);
    expect(donPick(g)).toBeDefined();
  });

  it('1 Character and 1 DON!!', () => {
    const g = start();
    g.act({ type: 'pick', choice: g.find('p2', 'characters', SC.c5) });
    g.act(donPick(g)!);
    expect(restedOf(g, 'p2', SC.c5)).toBe(true);
    expect(queries.don(g.state, 'p2').rested).toBe(1);
    expect(g.life('p1')).toBe(3);
  });

  it('2 Characters with the opponent holding active DON!!', () => {
    const g = start();
    g.act({ type: 'pick', choice: g.find('p2', 'characters', SC.c4) });
    g.act({ type: 'pick', choice: g.find('p2', 'characters', SC.c5) });
    expect(restedOf(g, 'p2', SC.c4)).toBe(true);
    expect(restedOf(g, 'p2', SC.c5)).toBe(true);
    expect(queries.don(g.state, 'p2').rested).toBe(0);
  });
});
