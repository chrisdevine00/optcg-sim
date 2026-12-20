/**
 * P-024 I'm Gonna Be King of the Pirates!! (Green Event, cost 2, {Straw Hat Crew}/{Supernovas}).
 * "[Main] Your Leader gains +1000 power during this turn for each of your Characters."
 * "[Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  choose,
  chooseNone,
  decision,
  endTurn,
  kind,
  p2Attacks,
  passBlock,
  playFromHand,
  restedDon,
  pos,
  VN,
} from './helpers-st0109-ind-g7.ts';

const E = 'P-024';

function main(chars: string[], oppChars: string[] = []) {
  const g = pos({ hand: [E], characters: chars }, { characters: oppChars });
  playFromHand(g, E);
  return g;
}

describe("P-024 I'm Gonna Be King of the Pirates!!", () => {
  it('[Main] 3 own Characters: the Leader gains +3000 (5000 -> 8000)', () => {
    const g = main([VN.c1, VN.c2, VN.c3]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('1 Character: +1000', () => {
    const g = main([VN.c1]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('no Characters: +0', () => {
    const g = main([]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("only counts your own Characters, not the opponent's", () => {
    const g = main([VN.c1], [VN.c1, VN.c2, VN.c3]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('only the Leader gains power; Characters stay at their printed power', () => {
    const g = main([VN.c2, VN.c3]);
    expect(g.power(at(g, 'p1', 'characters', VN.c2))).toBe(4000);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(5000);
  });

  it('costs 2 DON!! and the Event goes to the trash after it resolves', () => {
    const g = main([VN.c1]);
    expect(restedDon(g, 'p1')).toBe(2);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([E]);
  });

  it('the bonus lasts only this turn', () => {
    const g = main([VN.c1, VN.c2]);
    endTurn(g);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the opponent Leader is not boosted', () => {
    const g = main([VN.c1, VN.c2]);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  describe('[Trigger]', () => {
    /** p2 attacks p1's Leader; p1's top Life is P-024; p1 activates it. */
    function triggered(p1chars: string[]) {
      const g = pos(
        { characters: p1chars, life: [E, VN.mohji, VN.mohji] },
        { characters: [VN.c4] },
        'p2',
      );
      p2Attacks(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
      passBlock(g);
      if (kind(g) === 'counter') act(g, { type: 'endCounter' });
      return g;
    }

    it('revealed from Life: +1000 to the chosen Leader or Character, flat (not per Character)', () => {
      const g = triggered([VN.c2, VN.c3]);
      expect(kind(g)).toBe('trigger');
      act(g, { type: 'trigger', activate: true });
      choose(g, [g.leader('p1')]);
      expect(g.power(g.leader('p1'))).toBe(6000);
    });

    it('may target a Character instead', () => {
      const g = triggered([VN.c2]);
      act(g, { type: 'trigger', activate: true });
      choose(g, [at(g, 'p1', 'characters', VN.c2)]);
      expect(g.power(at(g, 'p1', 'characters', VN.c2))).toBe(5000);
      expect(g.power(g.leader('p1'))).toBe(5000);
    });

    it('"up to 1": may choose nothing', () => {
      const g = triggered([VN.c2]);
      act(g, { type: 'trigger', activate: true });
      chooseNone(g);
      expect(g.power(g.leader('p1'))).toBe(5000);
      void decision;
    });
  });
});
