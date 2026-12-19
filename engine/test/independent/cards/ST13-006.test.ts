/**
 * ST13-006 Curly.Dadan (cost 5, 4000, Counter +1000).
 * "[Blocker] [On Play] Play up to 1 each of [Sabo], [Portgas.D.Ace], and [Monkey.D.Luffy] with a
 * cost of 2 from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  kind,
  activeDon,
  at,
  atMain,
  chars,
  hand,
  pos,
  playFromHand,
  theyAttack,
  VN,
} from './helpers-st37-38.ts';
import { blockWith } from './helpers-st37-38.ts';
import { ACE2, ACE4, LUFFY2, LUFFY4, SABO2, SABO4, pickWanted } from './helpers-st10-14-ind-g3.ts';
import { queries } from '@optcg/engine';

const D = 'ST13-006';
const SAI = 'OP01-012'; // cost 2 vanilla, not one of the three names

describe('ST13-006 Curly.Dadan', () => {
  it('plays one Sabo, one Portgas.D.Ace and one Monkey.D.Luffy with cost 2 from hand', () => {
    const g = pos({ hand: [D, SABO2, ACE2, LUFFY2] });
    playFromHand(g, D);
    pickWanted(g, [SABO2, ACE2, LUFFY2]);
    expect(chars(g).sort()).toEqual([D, SABO2, ACE2, LUFFY2].sort());
    expect(hand(g)).toEqual([]);
  });

  it("the played cards cost nothing: only Dadan's 5 DON!! are spent", () => {
    const g = pos({ hand: [D, SABO2, ACE2, LUFFY2] });
    playFromHand(g, D);
    pickWanted(g, [SABO2, ACE2, LUFFY2]);
    expect(activeDon(g, 'p1')).toBe(5);
  });

  it('"up to": may play only some, or none', () => {
    const g = pos({ hand: [D, SABO2, ACE2, LUFFY2] });
    playFromHand(g, D);
    pickWanted(g, [ACE2]);
    expect(chars(g).sort()).toEqual([D, ACE2].sort());
    expect(hand(g).sort()).toEqual([SABO2, LUFFY2].sort());
    const g2 = pos({ hand: [D, SABO2, ACE2, LUFFY2] });
    playFromHand(g2, D);
    pickWanted(g2, []);
    expect(chars(g2)).toEqual([D]);
    expect(hand(g2)).toHaveLength(3);
  });

  it('only cards with cost 2: a Sabo, Ace and Luffy of cost 4 are not offered or played', () => {
    const g = pos({ hand: [D, SABO4, ACE4, LUFFY4] });
    playFromHand(g, D);
    const seen = pickWanted(g, [SABO4, ACE4, LUFFY4]);
    expect(seen.flat()).toEqual([]);
    expect(chars(g)).toEqual([D]);
    expect(hand(g).sort()).toEqual([SABO4, ACE4, LUFFY4].sort());
  });

  it('only the three names: a different cost-2 Character is not played', () => {
    const g = pos({ hand: [D, SAI, SABO2] });
    playFromHand(g, D);
    const seen = pickWanted(g, [SAI, SABO2]);
    expect(seen.flat()).not.toContain(SAI);
    expect(chars(g).sort()).toEqual([D, SABO2].sort());
    expect(hand(g)).toEqual([SAI]);
  });

  it('"up to 1 each": two Sabo with cost 2 in hand, only one is played', () => {
    const g = pos({ hand: [D, SABO2, SABO2] });
    playFromHand(g, D);
    pickWanted(g, [SABO2, SABO2]);
    expect(chars(g).filter((c) => c === SABO2)).toHaveLength(1);
    expect(hand(g)).toEqual([SABO2]);
  });

  it('plays only from hand: matching cards in the trash or deck stay there', () => {
    const g = pos({ hand: [D], trash: [SABO2], deck: [ACE2, LUFFY2, VN.gordon] });
    playFromHand(g, D);
    const seen = pickWanted(g, [SABO2, ACE2, LUFFY2]);
    expect(seen.flat()).toEqual([]);
    expect(chars(g)).toEqual([D]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([SABO2]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('played Characters arrive active (not rested)', () => {
    const g = pos({ hand: [D, ACE2] });
    playFromHand(g, D);
    pickWanted(g, [ACE2]);
    const ace = at(g, 'p1', 'characters', ACE2);
    expect(queries.card(g.state, ace).rested).toBe(false);
  });

  it('[Blocker]: Dadan can block an attack on the Leader and takes the hit', () => {
    const g = pos({ characters: [D] }, { characters: [VN.c1] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', D)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', D));
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(chars(g, 'p1')).toEqual([D]); // 4000 power vs a 3000 attacker: Dadan survives
  });

  it('Character area limit of 5: with 4 other Characters, playing a Sabo asks which Character to trash', () => {
    const g = pos({ hand: [D, SABO2], characters: [VN.c1, VN.c2, VN.c3, VN.c4] });
    playFromHand(g, D);
    pickWanted(g, [SABO2]);
    // Dadan is the 5th Character; the played Sabo would be the 6th, so one must go.
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
      const p = g.legal().find((a) => a.type === 'pick');
      if (p) g.act(p);
      else act(g, { type: 'done' });
    }
    expect(chars(g)).toHaveLength(5);
    expect(chars(g)).toContain(SABO2);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });
});
