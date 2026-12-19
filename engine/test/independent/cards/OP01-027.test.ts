/**
 * OP01-027 Round Table (Red Event, cost 4, {Beautiful Pirates}/{Supernovas}).
 * "[Main] Give up to 1 of your opponent's Characters -10000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { endTurn, isLegal } from '../helpers.ts';
import {
  at,
  choices,
  choose,
  chooseNone,
  donOf,
  kind,
  NF,
  playFromHand,
  pos,
  pw,
  SC1,
  trash,
} from './helpers-op01-ind-g2.ts';

const RT = 'OP01-027';

function main(p2chars: string[] = [SC1.c4], costArea = { active: 10, rested: 0 }) {
  const g = pos({ hand: [RT], costArea }, { characters: p2chars });
  playFromHand(g, RT);
  return g;
}

describe('OP01-027 Round Table', () => {
  it('[Main]: an opposing 6000 Character gets -10000 power (to -4000) this turn', () => {
    const g = main();
    const t = at(g, 'p2', 'characters', SC1.c4);
    choose(g, [t]);
    expect(pw(g, t)).toBe(-4000);
  });

  it('only opposing Characters are offered: not their Leader, not my own Characters', () => {
    const g = pos({ hand: [RT], characters: [NF.p3000] }, { characters: [SC1.c4, SC1.c2] });
    playFromHand(g, RT);
    expect(kind(g)).toBe('choose');
    expect(choices(g).sort()).toEqual(
      [at(g, 'p2', 'characters', SC1.c4), at(g, 'p2', 'characters', SC1.c2)].sort(),
    );
    expect(choices(g)).not.toContain(g.leader('p2'));
  });

  it('"up to 1": exactly one Character is changed even when several are on the field', () => {
    const g = main([SC1.c4, SC1.c2]);
    const [a, b] = [at(g, 'p2', 'characters', SC1.c4), at(g, 'p2', 'characters', SC1.c2)];
    choose(g, [a]);
    expect(pw(g, a)).toBe(-4000);
    expect(pw(g, b)).toBe(4000);
  });

  it('"up to 1": choosing nobody changes nothing, but the Event is still spent', () => {
    const g = main();
    chooseNone(g);
    expect(pw(g, at(g, 'p2', 'characters', SC1.c4))).toBe(6000);
    expect(trash(g, 'p1')).toEqual([RT]);
  });

  it('costs 4 DON!!: four get rested and the Event goes to the trash', () => {
    const g = main();
    choose(g, [at(g, 'p2', 'characters', SC1.c4)]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, rested: 4 });
    expect(trash(g, 'p1')).toEqual([RT]);
  });

  it('cannot be played with only 3 active DON!!', () => {
    const g = pos({ hand: [RT], costArea: { active: 3, rested: 7 } }, { characters: [SC1.c4] });
    expect(isLegal(g, { type: 'playCard', card: at(g, 'p1', 'hand', RT) })).toBe(false);
  });

  it('the -10000 lasts this turn only: the Character has its full power again on the opponent’s turn', () => {
    const g = main();
    const t = at(g, 'p2', 'characters', SC1.c4);
    choose(g, [t]);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, t)).toBe(6000);
  });

  it('a Character at 0 or less power is not removed by the effect alone (a 3000 Character stays on the field at -7000)', () => {
    const g = main([NF.p3000]);
    const t = at(g, 'p2', 'characters', NF.p3000);
    choose(g, [t]);
    expect(pw(g, t)).toBe(-7000);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([NF.p3000]);
  });

  it('with no opposing Character the Event can still be played and nothing is chosen', () => {
    const g = main([]);
    expect(kind(g)).toBe('main');
    expect(trash(g, 'p1')).toEqual([RT]);
  });
});
