/**
 * ST37-002 Usopp (Red Character, cost 2, 1000, Counter +1000, {Alabasta}/{Straw Hat Crew}).
 * "[Blocker] [On K.O.] K.O. up to 1 of your opponent's Characters with 2000 power or less."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  at,
  atMain,
  blockWith,
  chars,
  choose,
  chooseNone,
  endBattle,
  kind,
  LD,
  offered,
  PW,
  pos,
  VN,
} from './helpers-st37-38.ts';
import { act } from './helpers-st37-38.ts';

const U = 'ST37-002';

/** p2's 3000 power Character attacks p1's Leader; p1 blocks with Usopp (1000) which is K.O.'d. */
function usoppBlocksAndDies(p2chars: string[]) {
  const g = pos({ characters: [U] }, { characters: [VN.c1, ...p2chars] }, 'p2');
  act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
  blockWith(g, at(g, 'p1', 'characters', U));
  return g;
}

describe('ST37-002 Usopp', () => {
  it('[Blocker] redirects the attack to Usopp, the Leader takes no damage', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', U)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('[On K.O.] in battle: offers Characters with 2000 power or less, not 3000', () => {
    const g = usoppBlocksAndDies([PW.p2000, PW.p1000]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    // The 3000 attacker (VN.c1) is not a legal target; the 2000 and 1000 ones are.
    expect(offered(g)).toEqual([PW.p1000, PW.p2000].sort());
  });

  it('K.O.s the chosen target (a 2000 power Character, the boundary)', () => {
    const g = usoppBlocksAndDies([PW.p2000, PW.p1000]);
    choose(g, [at(g, 'p2', 'characters', PW.p2000)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c1, PW.p1000].sort());
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([PW.p2000]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = usoppBlocksAndDies([PW.p2000]);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('no Character with 2000 or less: nothing is asked', () => {
    const g = usoppBlocksAndDies([VN.c2]);
    expect(atMain(g, 'p2')).toBe(true);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it("[On K.O.] also fires when Usopp is K.O.'d by an opponent's effect", () => {
    const g = pos(
      { characters: [U] },
      { leader: LD.kaido, hand: ['OP09-077'], characters: [PW.p2000, VN.c3] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', U));
    expect(chars(g, 'p1')).toEqual([]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([PW.p2000]);
    choose(g, [at(g, 'p2', 'characters', PW.p2000)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('survives a block that does not K.O. it: no [On K.O.]', () => {
    // A 1000 power attacker ties with the 1000 power Usopp: attacker power >= defender power K.O.s, so use a 0 power attacker.
    const g = pos({ characters: [U] }, { characters: [PW.p0, PW.p2000] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', PW.p0), target: g.leader('p1') });
    blockWith(g, at(g, 'p1', 'characters', U));
    expect(chars(g, 'p1')).toEqual([U]);
    expect(atMain(g, 'p2')).toBe(true);
    void endBattle;
  });
});
