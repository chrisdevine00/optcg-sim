/**
 * EB01-061 Mr.2.Bon.Kurei(Bentham) (Character, Purple, cost 4, 1000, Counter +1000, {Special}, {Former Baroque Works}).
 * "[On Play] Add up to 1 DON!! card from your DON!! deck and set it as active.
 *  [When Attacking] Select up to 1 of your opponent's Characters. This Character's base power
 *  becomes the same as the selected Character's power during this turn."
 * Q&A (EB01-061): attacking with 1 DON!! given and selecting a 5000 power Character: its power
 * becomes 6000 (base 5000 + 1000 for the DON!!).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  choose,
  chooseNone,
  D,
  game,
  LD,
  offeredCards,
  play,
  takeMost,
  VN,
} from './helpers-eb01-ind-g2.ts';

const B = 'EB01-061';

function attacker(p2: string[], don = 0) {
  const g = game(
    LD.luffy,
    { characters: [{ card: B, don }], costArea: { active: 10 - don, rested: 0 } },
    { characters: p2 },
  );
  const id = g.find('p1', 'characters', B);
  attack(g, id, g.leader('p2'));
  return { g, id };
}

describe('EB01-061 Mr.2.Bon.Kurei(Bentham)', () => {
  it('[On Play]: adds 1 DON!! from the DON!! deck, active', () => {
    const g = game(LD.luffy, { hand: [B], costArea: { active: 6, rested: 0 } });
    play(g, g.find('p1', 'hand', B));
    takeMost(g);
    // 6 active, cost 4 rested 4 → 2 active / 4 rested, +1 active
    expect(D(g, 'p1')).toMatchObject({ active: 3, rested: 4, deck: 3 });
  });

  it('[On Play]: with an empty DON!! deck nothing is added', () => {
    const g = game(LD.luffy, { hand: [B], costArea: { active: 10, rested: 0 } });
    play(g, g.find('p1', 'hand', B));
    takeMost(g);
    expect(D(g, 'p1')).toMatchObject({ active: 6, rested: 4, deck: 0 });
  });

  it("[When Attacking]: base power becomes the selected Character's power (1000 → 7000)", () => {
    const { g, id } = attacker([VN.c5]);
    choose(g, [g.find('p2', 'characters', VN.c5)]);
    expect(g.power(id)).toBe(7000);
  });

  it('Q&A: with 1 DON!! given and a 5000 power Character selected the power becomes 6000', () => {
    const { g, id } = attacker([VN.c3], 1);
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    expect(g.power(id)).toBe(6000);
  });

  it('it is a base power change, so DON!! given still adds on top (2 DON!!, selected 4000 → 6000)', () => {
    const { g, id } = attacker([VN.c2], 2);
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(g.power(id)).toBe(6000);
  });

  it('can lower the power: selecting a 3000 Character when attacking with extra power given', () => {
    const { g, id } = attacker([VN.c1], 1);
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(g.power(id)).toBe(4000);
  });

  it('"up to 1": selecting nobody leaves the power unchanged (1000)', () => {
    const { g, id } = attacker([VN.c5]);
    chooseNone(g);
    expect(g.power(id)).toBe(1000);
  });

  it("only the opponent's Characters can be selected (not your own)", () => {
    const g = game(LD.luffy, { characters: [{ card: B }, VN.c6] }, { characters: [VN.c4] });
    attack(g, g.find('p1', 'characters', B), g.leader('p2'));
    expect(offeredCards(g)).toEqual([VN.c4]);
  });

  it('the power change lasts only this turn', () => {
    const { g, id } = attacker([VN.c5]);
    choose(g, [g.find('p2', 'characters', VN.c5)]);
    expect(g.power(id)).toBe(7000);
    // finish the battle, then the turn
    for (let i = 0; i < 6; i++) {
      const k = g.legal()[0]?.type;
      if (k === 'endTurn' || k === undefined) break;
      if (g.legal().some((a) => a.type === 'block')) act(g, { type: 'block', blocker: null });
      else if (g.legal().some((a) => a.type === 'endCounter')) act(g, { type: 'endCounter' });
      else if (g.legal().some((a) => a.type === 'trigger'))
        act(g, { type: 'trigger', activate: false });
      else break;
    }
    act(g, { type: 'endTurn' });
    expect(g.power(id)).toBe(1000);
  });
});
