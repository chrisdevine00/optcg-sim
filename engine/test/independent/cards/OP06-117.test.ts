/**
 * OP06-117 The Ark Maxim (Yellow Stage, cost 1, {Sky Island}).
 * Text: "[Activate: Main] [Once Per Turn] You may rest this card and 1 of your [Enel] cards: K.O. all of your opponent's
 * Characters with a cost of 2 or less."
 * Enel cards used: OP05-098 Enel (Leader, name [Enel]) and OP10-025 Enel (Character, cost 5, name [Enel]).
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import { C, LD, mine, zone, drive, abilities } from './helpers-op06-ind-g4.ts';

const ARK = 'OP06-117';

function use(g: ReturnType<typeof mine>, s: Parameters<typeof drive>[2] = {}) {
  const stage = g.find('p1', 'stage', ARK);
  const [ability] = abilities(g, stage);
  act(g, { type: 'activate', card: stage, ability: ability! });
  drive(g, 'p1', s);
}

describe("OP06-117 The Ark Maxim: rest it and an [Enel] to K.O. all the opponent's Characters with cost 2 or less", () => {
  it('with an Enel Character: K.O.s every cost-0..2 opposing Character, keeps cost 3+', () => {
    const g = mine(
      { stage: ARK, characters: [C.enelChar] },
      { characters: [C.c1, C.c2, C.c3, C.c1] },
    );
    use(g);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c3]);
    expect(zone(g, 'p2', 'trash')).toHaveLength(3);
  });

  it('both the Stage and the Enel Character end up rested', () => {
    const g = mine({ stage: ARK, characters: [C.enelChar] }, { characters: [C.c1] });
    use(g);
    expect(g.card(g.find('p1', 'stage', ARK)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', C.enelChar)).rested).toBe(true);
  });

  it('an Enel Leader can be the other rested card', () => {
    const g = mine({ stage: ARK }, { characters: [C.c1, C.c2] }, LD.enel);
    use(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(zone(g, 'p2', 'characters')).toEqual([]);
  });

  it("our own cheap Characters are not K.O.'d", () => {
    const g = mine({ stage: ARK, characters: [C.enelChar, C.c1] }, { characters: [C.c1] });
    use(g);
    expect(zone(g, 'p1', 'characters').sort()).toEqual([C.c1, C.enelChar].sort());
    expect(zone(g, 'p2', 'characters')).toEqual([]);
  });

  it("without any [Enel] the cost cannot be paid: nothing is K.O.'d", () => {
    const g = mine({ stage: ARK, characters: [C.holly] }, { characters: [C.c1] });
    const stage = g.find('p1', 'stage', ARK);
    if (abilities(g, stage).length) use(g);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c1]);
    expect(g.card(stage).rested).toBe(false);
  });

  it('a rested [Enel] cannot pay (it must be rested by the cost)', () => {
    const g = mine(
      { stage: ARK, characters: [{ card: C.enelChar, rested: true }] },
      { characters: [C.c1] },
    );
    const stage = g.find('p1', 'stage', ARK);
    if (abilities(g, stage).length) use(g);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c1]);
  });

  it('a rested Stage cannot be activated', () => {
    const g = mine(
      { stage: { card: ARK, rested: true }, characters: [C.enelChar] },
      { characters: [C.c1] },
    );
    expect(abilities(g, g.find('p1', 'stage', ARK))).toEqual([]);
  });

  it('[Once Per Turn]: after one use it cannot be activated again that turn', () => {
    const g = mine({ stage: ARK, characters: [C.enelChar, C.enelChar] }, { characters: [C.c1] });
    use(g);
    expect(abilities(g, g.find('p1', 'stage', ARK))).toEqual([]);
  });

  it('works with no opposing Characters: the cost is paid and nothing else happens', () => {
    const g = mine({ stage: ARK, characters: [C.enelChar] }, {});
    use(g);
    expect(g.card(g.find('p1', 'stage', ARK)).rested).toBe(true);
    expect(zone(g, 'p2', 'characters')).toEqual([]);
  });
});
