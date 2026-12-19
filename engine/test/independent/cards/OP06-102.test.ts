/**
 * OP06-102 Kamakiri (Yellow Character, cost 3, 4000, Counter +1000, Slash, {Sky Island}/{Shandian Warrior}).
 * Text: "[Activate: Main] [Once Per Turn] You may place 1 Stage with a cost of 1 at the bottom of the owner's
 * deck: K.O. up to 1 of your opponent's Characters with a cost of 2 or less."
 * "[Trigger] If you have 2 or less Life cards, play this card."
 * Official Q&A: Q48 the opponent's Stage with a cost of 1 may be the one placed at the bottom of their deck.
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

const KAM = 'OP06-102';
const D1 = ['OP01-010', 'OP01-012', 'OP01-023']; // our deck, top first
const D2 = ['OP02-007', 'OP02-020', 'EB02-004']; // their deck, top first

function use(g: ReturnType<typeof mine>, s: Parameters<typeof drive>[2] = {}) {
  const k = g.find('p1', 'characters', KAM);
  act(g, { type: 'activate', card: k, ability: abilities(g, k)[0]! });
  drive(g, 'p1', s);
}

describe('OP06-102 Kamakiri: place a cost-1 Stage at the bottom of its owner deck to K.O. a cost-2 Character', () => {
  it('our own cost-1 Stage goes to the bottom of our deck and the opposing cost-2 Character is K.O.d', () => {
    const g = mine(
      { characters: [KAM], stage: STG.one, deck: D1 },
      { characters: [C.c2], deck: D2 },
    );
    use(g, { picks: [[g.find('p2', 'characters', C.c2)]] });
    expect(zone(g, 'p1', 'stage')).toEqual([]);
    expect(zone(g, 'p1', 'deck')).toEqual([...D1, STG.one]);
    expect(zone(g, 'p2', 'characters')).toEqual([]);
    expect(zone(g, 'p2', 'trash')).toEqual([C.c2]);
  });

  it("Q48: the opponent's cost-1 Stage goes to the bottom of THEIR deck", () => {
    const g = mine(
      { characters: [KAM], deck: D1 },
      { characters: [C.c1], stage: STG.oneB, deck: D2 },
    );
    use(g, { picks: [[g.find('p2', 'characters', C.c1)]] });
    expect(zone(g, 'p2', 'stage')).toEqual([]);
    expect(zone(g, 'p2', 'deck')).toEqual([...D2, STG.oneB]);
    expect(zone(g, 'p1', 'deck')).toEqual(D1);
    expect(zone(g, 'p2', 'characters')).toEqual([]);
  });

  it('a Stage with a cost of 2 is not a valid cost: the ability is not offered', () => {
    const g = mine({ characters: [KAM], stage: STG.two }, { characters: [C.c2] });
    expect(abilities(g, g.find('p1', 'characters', KAM))).toEqual([]);
  });

  it('with no Stage at all the ability is not offered', () => {
    const g = mine({ characters: [KAM] }, { characters: [C.c2] });
    expect(abilities(g, g.find('p1', 'characters', KAM))).toEqual([]);
  });

  it('only opposing Characters with a cost of 2 or less are offered (not cost 3, not our own)', () => {
    const g = mine({ characters: [KAM, C.c1], stage: STG.one }, { characters: [C.c1, C.c2, C.c3] });
    const k = g.find('p1', 'characters', KAM);
    act(g, { type: 'activate', card: k, ability: abilities(g, k)[0]! });
    expect(offeredIds(g)).toEqual([C.c1, C.c2].sort());
    expect(g.legal().some((a) => a.type === 'done')).toBe(true);
  });

  it('"up to 1": the Stage cost is paid but nobody is K.O.d if no target is chosen', () => {
    const g = mine({ characters: [KAM], stage: STG.one, deck: D1 }, { characters: [C.c2] });
    use(g, { picks: [[]] });
    expect(zone(g, 'p1', 'deck')).toEqual([...D1, STG.one]);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c2]);
  });

  it('K.O.s only one Character even if several qualify', () => {
    const g = mine({ characters: [KAM], stage: STG.one }, { characters: [C.c1, C.c2] });
    use(g, { picks: [[g.find('p2', 'characters', C.c1)]] });
    expect(zone(g, 'p2', 'characters')).toEqual([C.c2]);
  });

  it('[Once Per Turn]: after one use a second Stage does not allow a second activation', () => {
    const g = mine(
      { characters: [KAM], stage: STG.one },
      { characters: [C.c1, C.c2], stage: STG.oneB },
    );
    use(g, { cost: [g.find('p1', 'stage', STG.one)], picks: [[g.find('p2', 'characters', C.c1)]] });
    expect(abilities(g, g.find('p1', 'characters', KAM))).toEqual([]);
    expect(zone(g, 'p2', 'stage')).toEqual([STG.oneB]);
  });

  it('[Once Per Turn] resets: the next turn it can be used again', () => {
    const g = mine(
      { characters: [KAM], stage: STG.one, deck: D1 },
      { characters: [C.c1, C.c2], stage: STG.oneB, deck: D2 },
    );
    use(g, { cost: [g.find('p1', 'stage', STG.one)], picks: [[g.find('p2', 'characters', C.c1)]] });
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(abilities(g, g.find('p1', 'characters', KAM))).toHaveLength(1);
  });

  it('[Trigger]: with 2 or less Life left, the card is played', () => {
    const g = theirs({ hand: [], life: [KAM, C.c1] }, { characters: [C.c4] });
    hitAndTrigger(g, g.find('p2', 'characters', C.c4), g.leader('p1'), true);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toEqual([KAM]);
  });

  it('[Trigger]: with 3 Life left after the hit it is not played', () => {
    const g = theirs({ hand: [], life: [KAM, C.c1, C.c2, C.c3] }, { characters: [C.c4] });
    hitAndTrigger(g, g.find('p2', 'characters', C.c4), g.leader('p1'), true);
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toEqual([]);
    expect(n(g, 'p1', 'life')).toBe(3);
  });
});
