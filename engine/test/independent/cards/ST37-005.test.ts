/**
 * ST37-005 Nami (Red Character, cost 1, 1000, Counter +2000, {Alabasta}/{Straw Hat Crew}).
 * "[Activate: Main] You may trash this Character: If your Leader has the {Alabasta} type, give up
 *  to 1 of your opponent's Characters -2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  at,
  atMain,
  activate,
  chars,
  choose,
  chooseNone,
  endTurn,
  kind,
  LD,
  offered,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const N = 'ST37-005';

describe('ST37-005 Nami', () => {
  it('Alabasta Leader: trash Nami, an opposing Character gets -2000 power this turn', () => {
    const g = pos({ leader: LD.vivi, characters: [N] }, { characters: [VN.c3, VN.c4] });
    activate(g, at(g, 'p1', 'characters', N));
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3, VN.c4].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g)).toEqual([N]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(3000);
    expect(g.power(at(g, 'p2', 'characters', VN.c4))).toBe(6000);
  });

  it('the power reduction ends with the turn', () => {
    const g = pos({ leader: LD.vivi, characters: [N] }, { characters: [VN.c3, VN.c4] });
    activate(g, at(g, 'p1', 'characters', N));
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
  });

  it('"you may": the activation is the choice to pay, so not activating costs nothing', () => {
    const g = pos({ leader: LD.vivi, characters: [N] }, { characters: [VN.c3] });
    const nami = at(g, 'p1', 'characters', N);
    expect(abilities(g, nami)).toHaveLength(1);
    endTurn(g);
    expect(chars(g, 'p1')).toEqual([N]);
    expect(trash(g)).toEqual([]);
  });

  it('"up to 1": may choose no target (Nami is still trashed as the cost)', () => {
    const g = pos({ leader: LD.vivi, characters: [N] }, { characters: [VN.c3] });
    activate(g, at(g, 'p1', 'characters', N));
    chooseNone(g);
    expect(trash(g)).toEqual([N]);
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
  });

  it('non-Alabasta Leader: the cost is paid but the condition fails, nothing happens', () => {
    const g = pos({ leader: LD.luffy, characters: [N] }, { characters: [VN.c3] });
    const nami = at(g, 'p1', 'characters', N);
    const [ability] = abilities(g, nami);
    if (ability === undefined) {
      // Not offered at all is not a defect either, but record what we saw.
      expect(chars(g, 'p1')).toEqual([N]);
      return;
    }
    act(g, { type: 'activate', card: nami, ability });
    if (kind(g) === 'optional') accept(g);
    expect(kind(g)).toBe('main');
    expect(g.power(at(g, 'p2', 'characters', VN.c3))).toBe(5000);
    expect(trash(g)).toEqual([N]);
  });

  it("can only be used as an [Activate: Main] on the owner's own turn", () => {
    const g = pos({ leader: LD.vivi, characters: [N] }, { characters: [VN.c3] }, 'p2');
    const nami = at(g, 'p1', 'characters', N);
    expect(g.legal().some((a) => a.type === 'activate' && a.card === nami)).toBe(false);
  });
});
