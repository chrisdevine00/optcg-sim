/**
 * EB01-057 Shirahoshi (Character, Yellow, cost 2, 0 power, Counter +1000, {Wisdom}, {Merfolk}).
 * "When this Character is K.O.'d by your opponent's effect, add up to 1 card from the top of your
 *  deck to the top of your Life cards.
 *  [Blocker]"
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  chars,
  chooseNone,
  deckCount,
  finishBattle,
  gameTheirs,
  kind,
  koByEffect,
  LD,
  life,
  P2_REMOVER,
  trash,
  VN,
} from './helpers-eb01-ind-g2.ts';

const S = 'EB01-057';

/** p1 has Shirahoshi, 3 Life and a deck; p2 K.O.s her with OP09-077 (6000 power or less). */
function koedByEffect(p1: Record<string, unknown> = {}) {
  const g = gameTheirs(
    LD.yamato,
    {
      characters: [S],
      life: [VN.mohji, VN.mohji, VN.mohji],
      deck: [VN.c3, VN.c4, VN.c5, VN.c6],
      ...p1,
    },
    { hand: [...P2_REMOVER.hand] },
    P2_REMOVER.leader,
  );
  koByEffect(g, g.find('p1', 'characters', S));
  return g;
}

/** Add the card if the engine asks for it as an "up to 1" pick. */
function takeIt(g: ReturnType<typeof koedByEffect>) {
  for (let i = 0; i < 4 && kind(g) !== 'main'; i++) {
    const d = g.legal();
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    else if (kind(g) === 'choose') {
      const pick = d.find((a) => a.type === 'pick');
      if (pick) g.act(pick);
      else act(g, { type: 'done' });
    } else break;
  }
}

describe('EB01-057 Shirahoshi', () => {
  it('[Blocker]: can block an attack on the Leader', () => {
    const g = gameTheirs(LD.yamato, { characters: [S] }, { characters: [VN.c3] });
    attack(g, g.find('p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', S)]);
  });

  it("K.O.'d by an opponent's effect: the top deck card is added to the top of the Life", () => {
    const g = koedByEffect();
    takeIt(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([S]);
    const l = g.zone('p1', 'life');
    expect(l).toHaveLength(4);
    expect(l[0]!.card).toBe(VN.c3);
    expect(deckCount(g)).toBe(3);
  });

  it('the added Life card is face-down', () => {
    const g = koedByEffect();
    takeIt(g);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
  });

  it('"up to 1": may add nothing', () => {
    const g = koedByEffect();
    for (let i = 0; i < 3 && kind(g) !== 'main'; i++) {
      if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
      else if (kind(g) === 'choose') chooseNone(g);
    }
    expect(life(g)).toHaveLength(3);
    expect(deckCount(g)).toBe(4);
  });

  it("K.O.'d in battle (not by an effect): nothing is added to the Life", () => {
    const g = gameTheirs(
      LD.yamato,
      {
        characters: [{ card: S, rested: true }],
        life: [VN.mohji, VN.mohji, VN.mohji],
        deck: [VN.c3, VN.c4],
      },
      { characters: [VN.c1] },
    );
    attack(g, g.find('p2', 'characters', VN.c1), g.find('p1', 'characters', S));
    finishBattle(g);
    expect(chars(g)).toEqual([]);
    expect(life(g)).toHaveLength(3);
    expect(deckCount(g)).toBe(2);
  });

  it("it is her own K.O. that counts: another of your Characters being K.O.'d by the effect adds nothing", () => {
    const g = gameTheirs(
      LD.yamato,
      { characters: [S, VN.c2], life: [VN.mohji, VN.mohji, VN.mohji], deck: [VN.c3, VN.c4] },
      { hand: [...P2_REMOVER.hand] },
      P2_REMOVER.leader,
    );
    koByEffect(g, g.find('p1', 'characters', VN.c2));
    expect(chars(g)).toEqual([S]);
    expect(life(g)).toHaveLength(3);
    expect(deckCount(g)).toBe(2);
  });

  it('with an empty deck there is nothing to add', () => {
    const g = koedByEffect({ deck: [] });
    takeIt(g);
    expect(life(g)).toHaveLength(3);
  });

  it("can be K.O.'d and still be a 0 power Character: 0 power on the field", () => {
    const g = gameTheirs(LD.yamato, { characters: [S] }, {});
    expect(g.power(g.find('p1', 'characters', S))).toBe(0);
  });

  it('works while she is rested too', () => {
    const g = koedByEffect({ characters: [{ card: S, rested: true }] });
    takeIt(g);
    expect(life(g)).toHaveLength(4);
    expect(trash(g)).toEqual([S]);
  });
});
