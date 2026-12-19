/** OP03-024 Gin. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, EB_LEADER, mk, opp, RED_LEADER } from './helpers-op03g2.ts';

const ID = 'OP03-024';
const rested = (g: ReturnType<typeof mk>, card: string) => g.card(opp(g, card)).rested;

describe('OP03-024 Gin', () => {
  it('[On Play] with an {East Blue} Leader: rests up to 2 opponent Characters with a cost of 4 or less', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID] }, { characters: [V.c4, V.c1, V.c5] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c5))).toBe(false); // cost 5
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [opp(g, V.c4), opp(g, V.c1)]);
    expect(rested(g, V.c4)).toBe(true);
    expect(rested(g, V.c1)).toBe(true);
    expect(rested(g, V.c5)).toBe(false);
  });

  it('"up to 2": may rest only one, or none', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID] }, { characters: [V.c4, V.c1] });
    play(g, ID);
    pick(g, [opp(g, V.c4)]);
    expect(rested(g, V.c4)).toBe(true);
    expect(rested(g, V.c1)).toBe(false);
    const h = mk({ leader: EB_LEADER, hand: [ID] }, { characters: [V.c4] });
    play(h, ID);
    none(h);
    expect(rested(h, V.c4)).toBe(false);
  });

  it('with a Leader that is not {East Blue} nothing happens', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(rested(g, V.c4)).toBe(false);
  });

  it('the cost limit is read now: a cost 4 Character is eligible, a cost 5 one is not, an already rested one may be chosen', () => {
    const g = mk(
      { leader: EB_LEADER, hand: [ID] },
      { characters: [{ card: V.c3, rested: true }, V.c5] },
    );
    play(g, ID);
    expect(canPick(g, opp(g, V.c3))).toBe(true);
    expect(canPick(g, opp(g, V.c5))).toBe(false);
  });
});
