/**
 * OP06-027 Gyro (Green Character, cost 1, 2000, Counter +1000, {Gyro Pirates}).
 * "[On K.O.] Rest up to 1 of your opponent's Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  chars,
  choose,
  chooseNone,
  endBattle,
  kind,
  LEADER,
  lightning,
  NF,
  offered,
  pos,
  restedOf,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const GYRO = 'OP06-027';
/** OP07-006 Sterry: Red, cost 1, 1000, vanilla for this purpose. */
const WEAK = 'OP07-006';

/** p2 Characters: Komachiyo cost 1, Marco cost 3, Hajrudin cost 4; the attacker is Thatch (cost 6, 8000). */
const P2 = [NF.p8000, NF.p3000, NF.p5000, NF.p6000];

function koInBattle(p2chars: string[] = P2) {
  const g = pos(
    { characters: [{ card: GYRO, rested: true }, NF.p3000] },
    { characters: p2chars },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', NF.p8000), at(g, 'p1', 'characters', GYRO));
  endBattle(g);
  return g;
}

describe('OP06-027 Gyro', () => {
  it('[On K.O.] in battle: the owner chooses an opposing Character with cost 3 or less and rests it', () => {
    const g = koInBattle();
    expect(trash(g)).toEqual([GYRO]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p2', 'characters', NF.p5000)]);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p5000))).toBe(true);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p3000))).toBe(false);
  });

  it('only cost 3 or less is offered: cost 4 and cost 6 are not, nor is my own Character', () => {
    const g = koInBattle();
    expect(offered(g)).toEqual([NF.p3000, NF.p5000].sort());
  });

  it('"up to 1": may choose nothing', () => {
    const g = koInBattle();
    chooseNone(g);
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(1);
  });

  it('"up to 1": only one Character is rested', () => {
    const g = koInBattle();
    choose(g, [at(g, 'p2', 'characters', NF.p3000)]);
    // The attacker is rested by attacking; exactly one more is rested.
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(2);
  });

  it("also triggers when K.O.'d by an opposing effect (Gum-Gum Lightning)", () => {
    const g = pos(
      { characters: [GYRO] },
      { leader: LEADER.kaido, hand: ['OP09-077'], characters: [NF.p3000, NF.p6000] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', GYRO));
    expect(trash(g)).toEqual([GYRO]);
    expect(offered(g)).toEqual([NF.p3000]);
    choose(g, [at(g, 'p2', 'characters', NF.p3000)]);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p3000))).toBe(true);
  });

  it('no opposing Character with cost 3 or less: nothing to choose', () => {
    const g = koInBattle([NF.p8000, NF.p6000]);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([]);
    run(g);
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(1);
  });

  it("not K.O.'d, no effect: a 1000 power attacker cannot K.O. a 2000 power Gyro", () => {
    const g = pos(
      { characters: [{ card: GYRO, rested: true }] },
      { characters: [WEAK, NF.p3000] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', WEAK), at(g, 'p1', 'characters', GYRO));
    endBattle(g);
    expect(chars(g)).toEqual([GYRO]);
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(1);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p3000))).toBe(false);
  });

  it('a Character with cost exactly 3 is the boundary and is rested', () => {
    const g = koInBattle([NF.p8000, NF.p5000]);
    choose(g, [at(g, 'p2', 'characters', NF.p5000)]);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p5000))).toBe(true);
  });

  it('an already rested cost 3 Character does not stop me resting an active one', () => {
    const g = koInBattle([
      NF.p8000,
      { card: NF.p3000, rested: true } as unknown as string,
      NF.p5000,
    ]);
    run(g, { prefer: [NF.p5000] });
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p5000))).toBe(true);
  });
});
