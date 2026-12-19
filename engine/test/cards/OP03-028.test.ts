/** OP03-028 Jango. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, EB, EB_LEADER, mk, mode, opp, RED_LEADER } from './helpers-op03g2.ts';

const ID = 'OP03-028';
/** [Roronoa Zoro] OP17-035: a vanilla {East Blue} Character with a cost of 7. */
const EB7 = 'OP17-035';
const rested = (card: string) => ({ card, rested: true });
const MODE_SET = 0;
const MODE_REST = 1;

describe('OP03-028 Jango', () => {
  it('[On Play] mode 1: sets up to 1 {East Blue} Character with a cost of 6 or less as active', () => {
    const g = mk(
      { leader: EB_LEADER, hand: [ID], characters: [rested(EB.c6), rested(EB7), rested(V.c3)] },
      {},
    );
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    mode(g, MODE_SET);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', EB7))).toBe(false); // cost 7
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // QA-OP03 Q12: not {East Blue}
    expect(canPick(g, g.find('p1', 'characters', EB.c6))).toBe(true);
    pick(g, [g.find('p1', 'characters', EB.c6)]);
    expect(g.card(g.find('p1', 'characters', EB.c6)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', EB7)).rested).toBe(true);
  });

  it('mode 1: an {East Blue} Leader may be set active too (a Leader has no cost)', () => {
    const g = mk({ leader: rested(EB_LEADER), hand: [ID] });
    play(g, ID);
    mode(g, MODE_SET);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('mode 1: a Leader that is not {East Blue} is not offered; "up to 1" may pick nobody', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], characters: [rested(EB.c1)] });
    play(g, ID);
    mode(g, MODE_SET);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    none(g);
    expect(g.card(g.find('p1', 'characters', EB.c1)).rested).toBe(true);
  });

  it('mode 2: rests this Character and up to 1 opponent Character (QA-OP03 Q13: Jango must be rested)', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID] }, { characters: [V.c4, V.c1] });
    play(g, ID);
    mode(g, MODE_REST);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [opp(g, V.c4)]);
    expect(g.card(opp(g, V.c4)).rested).toBe(true);
    expect(g.card(opp(g, V.c1)).rested).toBe(false);
  });

  it('mode 2: Jango is rested even when the opponent pick is declined or there is no target', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    mode(g, MODE_REST);
    none(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.card(opp(g, V.c4)).rested).toBe(false);
    const h = mk({ leader: EB_LEADER, hand: [ID] });
    play(h, ID);
    mode(h, MODE_REST);
    expect(dec(h)?.kind).toBe('main');
    expect(h.card(h.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('mode 1 can set Jango himself active (he is an {East Blue} Character with a cost of 5)', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID] });
    play(g, ID);
    mode(g, MODE_SET);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
  });
});
