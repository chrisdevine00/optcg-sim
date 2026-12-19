/**
 * OP06-111 Braham (Yellow Character, cost 3, 4000, Counter +1000, Ranged, {Sky Island}/{Shandian Warrior}).
 * Text: "[Activate: Main] [Once Per Turn] You may place 1 Stage with a cost of 1 at the bottom of the owner's
 * deck: Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 * "[Trigger] If you have 2 or less Life cards, play this card."
 * Official Q&A: Q52 the opponent's Stage with a cost of 1 may be the one placed at the bottom of their deck.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  C,
  drive,
  endTurn,
  hitAndTrigger,
  mine,
  n,
  offeredIds,
  STG,
  theirs,
  zone,
} from './helpers-op06-ind-g5.ts';

const BRA = 'OP06-111';
const D1 = ['OP01-010', 'OP01-012', 'OP01-023']; // our deck, top first
const D2 = ['OP02-007', 'OP02-020', 'EB02-004']; // their deck, top first

function use(g: ReturnType<typeof mine>, s: Parameters<typeof drive>[2] = {}) {
  const b = g.find('p1', 'characters', BRA);
  act(g, { type: 'activate', card: b, ability: abilities(g, b)[0]! });
  drive(g, 'p1', s);
}
const rested = (g: ReturnType<typeof mine>, card: string) =>
  g.card(g.find('p2', 'characters', card)).rested;

describe('OP06-111 Braham: place a cost-1 Stage at the bottom of its owner deck to rest a cost-4 or less Character', () => {
  it('our own cost-1 Stage goes to the bottom of our deck and the opposing cost-4 Character is rested', () => {
    const g = mine(
      { characters: [BRA], stage: STG.one, deck: D1 },
      { characters: [C.c4], deck: D2 },
    );
    use(g, { picks: [[g.find('p2', 'characters', C.c4)]] });
    expect(zone(g, 'p1', 'stage')).toEqual([]);
    expect(zone(g, 'p1', 'deck')).toEqual([...D1, STG.one]);
    expect(rested(g, C.c4)).toBe(true);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c4]);
  });

  it("Q52: the opponent's cost-1 Stage goes to the bottom of THEIR deck", () => {
    const g = mine(
      { characters: [BRA], deck: D1 },
      { characters: [C.c1], stage: STG.oneB, deck: D2 },
    );
    use(g, { picks: [[g.find('p2', 'characters', C.c1)]] });
    expect(zone(g, 'p2', 'stage')).toEqual([]);
    expect(zone(g, 'p2', 'deck')).toEqual([...D2, STG.oneB]);
    expect(zone(g, 'p1', 'deck')).toEqual(D1);
    expect(rested(g, C.c1)).toBe(true);
  });

  it('a Stage with a cost of 2 is not a valid cost: the ability is not offered', () => {
    const g = mine({ characters: [BRA], stage: STG.two }, { characters: [C.c2] });
    expect(abilities(g, g.find('p1', 'characters', BRA))).toEqual([]);
  });

  it('with no Stage at all the ability is not offered', () => {
    const g = mine({ characters: [BRA] }, { characters: [C.c2] });
    expect(abilities(g, g.find('p1', 'characters', BRA))).toEqual([]);
  });

  it('only opposing Characters with a cost of 4 or less are offered (not cost 5, not our own)', () => {
    const g = mine({ characters: [BRA, C.c1], stage: STG.one }, { characters: [C.c1, C.c4, C.c5] });
    const b = g.find('p1', 'characters', BRA);
    act(g, { type: 'activate', card: b, ability: abilities(g, b)[0]! });
    expect(offeredIds(g)).toEqual([C.c1, C.c4].sort());
    expect(g.legal().some((a) => a.type === 'done')).toBe(true);
  });

  it('a cost-5 Character is never rested even when it is the only opposing Character', () => {
    const g = mine({ characters: [BRA], stage: STG.one }, { characters: [C.c5] });
    use(g);
    expect(rested(g, C.c5)).toBe(false);
  });

  it('"up to 1": the Stage cost is paid but nothing is rested if no target is chosen', () => {
    const g = mine({ characters: [BRA], stage: STG.one, deck: D1 }, { characters: [C.c4] });
    use(g, { picks: [[]] });
    expect(zone(g, 'p1', 'deck')).toEqual([...D1, STG.one]);
    expect(rested(g, C.c4)).toBe(false);
  });

  it('rests only one Character even if several qualify', () => {
    const g = mine({ characters: [BRA], stage: STG.one }, { characters: [C.c3, C.c4] });
    use(g, { picks: [[g.find('p2', 'characters', C.c3)]] });
    expect(rested(g, C.c3)).toBe(true);
    expect(rested(g, C.c4)).toBe(false);
  });

  it('[Once Per Turn]: after one use a second Stage does not allow a second activation', () => {
    const g = mine(
      { characters: [BRA], stage: STG.one },
      { characters: [C.c1, C.c2], stage: STG.oneB },
    );
    use(g, { cost: [g.find('p1', 'stage', STG.one)], picks: [[g.find('p2', 'characters', C.c1)]] });
    expect(abilities(g, g.find('p1', 'characters', BRA))).toEqual([]);
    expect(zone(g, 'p2', 'stage')).toEqual([STG.oneB]);
  });

  it('[Once Per Turn] resets: the next turn it can be used again', () => {
    const g = mine(
      { characters: [BRA], stage: STG.one, deck: D1 },
      { characters: [C.c1, C.c2], stage: STG.oneB, deck: D2 },
    );
    use(g, { cost: [g.find('p1', 'stage', STG.one)], picks: [[g.find('p2', 'characters', C.c1)]] });
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(abilities(g, g.find('p1', 'characters', BRA))).toHaveLength(1);
  });

  it('[Trigger]: with 2 or less Life left, the card is played', () => {
    const g = theirs({ hand: [], life: [BRA, C.c1] }, { characters: [C.c4] });
    hitAndTrigger(g, g.find('p2', 'characters', C.c4), g.leader('p1'), true);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toEqual([BRA]);
  });

  it('[Trigger]: with 3 Life left after the hit it is not played', () => {
    const g = theirs({ hand: [], life: [BRA, C.c1, C.c2, C.c3] }, { characters: [C.c4] });
    hitAndTrigger(g, g.find('p2', 'characters', C.c4), g.leader('p1'), true);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toEqual([]);
    expect(n(g, 'p1', 'life')).toBe(3);
  });
});
