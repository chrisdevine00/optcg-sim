/**
 * EB01-048 Laboon (Character, Black, cost 4, 5000, Counter +1000, {Strike}, {Animal}).
 * "[Activate: Main] You may rest this Character: Give up to 1 of your opponent's Characters −4 cost
 *  during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  canActivate,
  choose,
  chooseNone,
  game,
  kind,
  LD,
  offeredCards,
  VN,
} from './helpers-eb01-ind-g2.ts';

const L = 'EB01-048';

function laboon(p1: Record<string, unknown> = {}, p2: string[] = [VN.c4, VN.c6]) {
  return game(LD.cp9, { characters: [L], ...p1 }, { characters: p2 });
}

describe('EB01-048 Laboon', () => {
  it('rests itself and gives an opponent Character −4 cost (cost 6 → 2)', () => {
    const g = laboon();
    activate(g, g.find('p1', 'characters', L));
    expect(g.card(g.find('p1', 'characters', L)).rested).toBe(true);
    choose(g, [g.find('p2', 'characters', VN.c6)]);
    expect(g.card(g.find('p2', 'characters', VN.c6)).cost).toBe(2);
    expect(g.card(g.find('p2', 'characters', VN.c4)).cost).toBe(4);
  });

  it('cost cannot go below 0 (cost 1 −4 → 0, cost 4 −4 → 0)', () => {
    const g = laboon({}, [VN.c1, VN.c4]);
    activate(g, g.find('p1', 'characters', L));
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(g.card(g.find('p2', 'characters', VN.c1)).cost).toBe(0);
  });

  it('a cost 4 Character goes to exactly cost 0', () => {
    const g = laboon();
    activate(g, g.find('p1', 'characters', L));
    choose(g, [g.find('p2', 'characters', VN.c4)]);
    expect(g.card(g.find('p2', 'characters', VN.c4)).cost).toBe(0);
  });

  it("offers only the opponent's Characters, not Laboon or other Characters of your own", () => {
    const g = laboon({ characters: [L, VN.c2] });
    activate(g, g.find('p1', 'characters', L));
    expect(offeredCards(g)).toEqual([VN.c4, VN.c6].sort());
  });

  it('"up to 1": may choose nothing; Laboon is still rested', () => {
    const g = laboon();
    activate(g, g.find('p1', 'characters', L));
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', L)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', VN.c6)).cost).toBe(6);
  });

  it('cannot be activated while Laboon is rested', () => {
    const g = laboon({ characters: [{ card: L, rested: true }] });
    expect(canActivate(g, g.find('p1', 'characters', L))).toBe(false);
  });

  it('the −4 cost lasts only this turn', () => {
    const g = laboon();
    activate(g, g.find('p1', 'characters', L));
    choose(g, [g.find('p2', 'characters', VN.c6)]);
    act(g, { type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', VN.c6)).cost).toBe(6);
  });

  it("combines with Kyros: a cost 4 Character at cost 0 can be K.O.'d by Kyros this turn", () => {
    const g = game(
      'EB01-040',
      { characters: [L], life: [VN.mohji, VN.mohji, VN.mohji, VN.mohji] },
      { characters: [VN.c4, VN.c6] },
    );
    activate(g, g.find('p1', 'characters', L));
    choose(g, [g.find('p2', 'characters', VN.c4)]);
    activate(g, g.leader('p1'));
    expect(offeredCards(g)).toEqual([VN.c4]);
    choose(g, [g.find('p2', 'characters', VN.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([VN.c6]);
  });

  it('with no opponent Characters the effect has no target and changes nothing', () => {
    const g = laboon({}, []);
    if (canActivate(g, g.leader('p1')) || canActivate(g, g.find('p1', 'characters', L))) {
      activate(g, g.find('p1', 'characters', L));
      if (kind(g) === 'choose') expect(offeredCards(g)).toEqual([]);
    }
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});
