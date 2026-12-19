/** OP07-113 Roronoa Zoro. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { canPick, ids, triggerWith, VEGAPUNK_LEADER } from './helpers-op07g4.ts';

const ID = 'OP07-113';
const fire = (p1: object = {}, p2chars: unknown[] = [V.c4, V.c6]) => {
  const g = triggerWith(ID, p1, { characters: p2chars as string[] });
  g.act({ type: 'trigger', activate: true });
  return g;
};

describe('OP07-113 Roronoa Zoro', () => {
  it("[Trigger]: with an {Egghead} Leader, rests up to 1 of the opponent's Leader or Character cards", () => {
    const g = fire({ leader: VEGAPUNK_LEADER });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(false);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });

  it("the opponent's Leader may be rested instead", () => {
    const g = fire({ leader: VEGAPUNK_LEADER });
    pick(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).rested).toBe(true);
  });

  it('"up to 1": may rest nothing', () => {
    const g = fire({ leader: VEGAPUNK_LEADER });
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });

  it('with a Leader that is not {Egghead} nothing is rested and the card is trashed', () => {
    const g = fire({});
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('[Trigger] declined: the card goes to the hand', () => {
    const g = triggerWith(ID, { leader: VEGAPUNK_LEADER });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([ID]);
  });
});
