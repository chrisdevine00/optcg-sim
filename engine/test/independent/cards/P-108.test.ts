/**
 * P-108 Monkey.D.Luffy (Green Character, cost 3, 2000, Counter +1000, {Supernovas}/{Straw Hat Crew}).
 * "[Blocker] [On K.O.] Set up to 2 of your DON!! cards as active."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  at,
  atMain,
  blockWith,
  chars,
  endBattle,
  kind,
  LD,
  optionChoices,
  pos,
  VN,
  activeDon,
  restedDon,
} from './helpers-st37-38.ts';

const L = 'P-108';

function koBattle(rested: number) {
  const g = pos(
    { characters: [{ card: L, rested: true }], costArea: { active: 10 - rested, rested } },
    { characters: [VN.c3] },
    'p2',
  );
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', VN.c3),
    target: at(g, 'p1', 'characters', L),
  });
  endBattle(g);
  return g;
}

const answer = (g: ReturnType<typeof pos>, n: number) =>
  act(g, { type: 'pick', choice: { option: String(n) } });

describe('P-108 Luffy', () => {
  it("[Blocker]: blocks and is K.O.'d by a 3000 attacker (2000 power)", () => {
    const g = pos({ characters: [L] }, { characters: [VN.c3] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c3), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', L)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', L));
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('[On K.O.] with 5 rested DON!!: sets 2 active (the maximum offered is 2)', () => {
    const g = koBattle(5);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(optionChoices(g).sort()).toEqual(['0', '1', '2']);
    answer(g, 2);
    expect(activeDon(g, 'p1')).toBe(7);
    expect(restedDon(g, 'p1')).toBe(3);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('"up to 2": setting only 1 is allowed', () => {
    const g = koBattle(5);
    answer(g, 1);
    expect(activeDon(g, 'p1')).toBe(6);
    expect(restedDon(g, 'p1')).toBe(4);
  });

  it('"up to 2": setting none is allowed', () => {
    const g = koBattle(5);
    answer(g, 0);
    expect(activeDon(g, 'p1')).toBe(5);
    expect(restedDon(g, 'p1')).toBe(5);
  });

  it('only 1 rested DON!!: at most 1 is offered', () => {
    const g = koBattle(1);
    expect(optionChoices(g).sort()).toEqual(['0', '1']);
    answer(g, 1);
    expect(activeDon(g, 'p1')).toBe(10);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('no rested DON!!: nothing happens', () => {
    const g = koBattle(0);
    expect(atMain(g, 'p2')).toBe(true);
    expect(activeDon(g, 'p1')).toBe(10);
  });

  it("K.O.'d by an opponent's effect: also fires", () => {
    const g = pos(
      { characters: [L], costArea: { active: 6, rested: 4 } },
      { leader: LD.kaido, hand: ['OP09-077'] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', L));
    expect(kind(g)).toBe('choose');
    answer(g, 2);
    expect(activeDon(g, 'p1')).toBe(8);
  });
});
