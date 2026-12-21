/**
 * P-086 Trafalgar Law (Leader, Purple/Red, 5000, 4 Life, {Heart Pirates}).
 * "[Activate:Main] [Once Per Turn] DON!!-3, You may place 1 of your Characters with 3000 power or
 * more at the bottom of your deck: Play up to 1 "Heart Pirates" type Character card with a cost of
 * 4 or less from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  canActivate,
  chars,
  choose,
  chooseNone,
  decision,
  deck,
  donOnField,
  hand,
  kind,
  offered,
  pos,
  SC2,
  times,
  VN,
} from './helpers-prest-ind-g1.ts';

const L = 'P-086';
const P2000 = 'OP01-077'; // 2000 power
const DECK = times(5, VN.gordon);

/** Pay the "place 1 Character" cost with `card`, unless the engine already did (a single candidate). */
function payChar(g: ReturnType<typeof pos>, card: string) {
  if (decision(g)?.purpose === 'cost') choose(g, [at(g, 'p1', 'characters', card)]);
}

function game(o: { chars?: string[]; hand?: string[]; don?: number } = {}) {
  return pos({
    leader: L,
    characters: o.chars ?? [VN.c3],
    hand: o.hand ?? [SC2.heart4],
    deck: [...DECK],
    costArea: { active: o.don ?? 10, rested: 0 },
  });
}

describe('P-086 Trafalgar Law', () => {
  it('pays DON!! -3 and a 3000+ Character (to the deck bottom), then plays the Heart Pirates Character', () => {
    const g = game();
    activate(g, g.leader('p1'));
    expect(kind(g)).toBe('choose');
    payChar(g, VN.c3);
    choose(g, [g.find('p1', 'hand', SC2.heart4)]);
    expect(chars(g, 'p1')).toEqual([SC2.heart4]);
    expect(hand(g)).toEqual([]);
    expect(donOnField(g, 'p1')).toBe(7);
  });

  it('the placed Character goes to the BOTTOM of my deck', () => {
    const g = game();
    activate(g, g.leader('p1'));
    payChar(g, VN.c3);
    choose(g, [g.find('p1', 'hand', SC2.heart4)]);
    const d = deck(g);
    expect(d).toHaveLength(6);
    expect(d[5]).toBe(VN.c3);
    expect(d[0]).toBe(VN.gordon);
  });

  it('3000 power is enough for the cost (boundary); 2000 power is not offered', () => {
    const g = game({ chars: [VN.c1, P2000, VN.c3] });
    activate(g, g.leader('p1'));
    expect(offered(g)).toEqual([VN.c1, VN.c3].sort());
  });

  it('a lone 3000 power Character can pay the cost', () => {
    const g = game({ chars: [VN.c1] });
    activate(g, g.leader('p1'));
    payChar(g, VN.c1);
    choose(g, [g.find('p1', 'hand', SC2.heart4)]);
    expect(chars(g, 'p1')).toEqual([SC2.heart4]);
    expect(deck(g)[deck(g).length - 1]).toBe(VN.c1);
  });

  it('only "Heart Pirates" Characters with cost 4 or less are offered from the hand', () => {
    const g = game({ hand: [SC2.heart3, SC2.heart4, SC2.heart5, VN.c2] });
    activate(g, g.leader('p1'));
    payChar(g, VN.c3);
    expect(offered(g)).toEqual([SC2.heart3, SC2.heart4].sort());
  });

  it('"up to 1": may play nothing, but the cost was paid', () => {
    const g = game();
    activate(g, g.leader('p1'));
    payChar(g, VN.c3);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g)).toEqual([SC2.heart4]);
    expect(deck(g)[deck(g).length - 1]).toBe(VN.c3);
    expect(donOnField(g, 'p1')).toBe(7);
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = game({ chars: [VN.c3, VN.c4], hand: [SC2.heart4, SC2.heart3] });
    activate(g, g.leader('p1'));
    payChar(g, VN.c3);
    choose(g, [g.find('p1', 'hand', SC2.heart4)]);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('fewer than 3 DON!! on my field: DON!! -3 cannot be paid, no activation', () => {
    const g = game({ don: 2 });
    const l = g.leader('p1');
    if (abilities(g, l).length) {
      expect(g.legal().some((a) => a.type === 'activate' && a.card === l)).toBe(false);
    }
    expect(chars(g, 'p1')).toEqual([VN.c3]);
  });

  it('no Character with 3000 power or more: the placing cost cannot be paid', () => {
    const g = game({ chars: [P2000] });
    const l = g.leader('p1');
    if (g.legal().some((a) => a.type === 'activate' && a.card === l)) {
      activate(g, l);
    }
    expect(chars(g, 'p1')).toEqual([P2000]);
    expect(hand(g)).toEqual([SC2.heart4]);
  });

  it('exactly 3 DON!! is enough', () => {
    const g = game({ don: 3 });
    activate(g, g.leader('p1'));
    payChar(g, VN.c3);
    choose(g, [g.find('p1', 'hand', SC2.heart4)]);
    expect(chars(g, 'p1')).toEqual([SC2.heart4]);
    expect(donOnField(g, 'p1')).toBe(0);
  });
});
