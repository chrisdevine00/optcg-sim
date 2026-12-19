/** EB01-051 Finger Pistol. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, none, pick, play, trash, V } from './helpers.ts';
import { canPick, cardsIn, costMod, mk, RED_LEADER } from './helpers-eb01g2.ts';
import { damageWith } from './triggers.ts';

const ID = 'EB01-051';
const deck = [V.c1, V.c2, V.c3, V.c4];

describe('EB01-051 Finger Pistol', () => {
  it('[Main] trash 2 cards from the top of the deck: K.O.s a Character with cost 5 or less', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], deck }, { characters: [V.c5, V.c6] });
    play(g, ID);
    accept(g);
    expect(trash(g, 'p1').sort()).toEqual([ID, V.c1, V.c2].sort());
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c3, V.c4]);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c6]);
  });

  it('reads the current cost', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], deck }, { characters: [V.c5, V.c6] });
    costMod(g, g.find('p2', 'characters', V.c5), 1);
    costMod(g, g.find('p2', 'characters', V.c6), -1);
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
  });

  it('the mill is optional: declining trashes nothing and K.O.s nothing', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], deck }, { characters: [V.c5] });
    play(g, ID);
    decline(g);
    expect(g.zone('p1', 'deck')).toHaveLength(4);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c5]);
    expectDecision(g, 'main', 'p1');
  });

  it('QA-EB01 Q19: with 1 or fewer cards in the deck the cost cannot be paid', () => {
    for (const d of [[V.c1], []]) {
      const g = mk({ leader: RED_LEADER, hand: [ID], deck: d }, { characters: [V.c5] });
      play(g, ID);
      if (g.legal().some((a) => a.type === 'optional')) {
        expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
        decline(g);
      }
      expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c5]);
      expect(g.zone('p1', 'deck')).toHaveLength(d.length);
    }
  });

  it('"up to 1": the K.O. may be left (the 2 cards stay trashed)', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID], deck }, { characters: [V.c5] });
    play(g, ID);
    accept(g);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c5]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it("[Trigger] activates this card's [Main]: the mill is asked and the K.O. works from Life", () => {
    const g = damageWith(ID, { deck });
    g.act({ type: 'trigger', activate: true });
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
    expect(trash(g, 'p1').sort()).toEqual([ID, V.c1, V.c2].sort());
    // p2's only Character is the 9000 attacker (cost 7): not a target, so the effect ends
    expectDecision(g, 'main', 'p2');
  });
});
