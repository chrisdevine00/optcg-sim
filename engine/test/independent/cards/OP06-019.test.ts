/**
 * OP06-019 Blue Dragon Seal Water Stream (Red Event, cost 3, {FILM}/{Straw Hat Crew}).
 * "[Main] K.O. up to 1 of your opponent's Characters with 5000 power or less."
 * "[Trigger] K.O. up to 1 of your opponent's Characters with 4000 power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activeDon,
  at,
  attack,
  chars,
  choose,
  chooseNone,
  kind,
  NF,
  offered,
  passBlock,
  playFromHand,
  pos,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const STREAM = 'OP06-019';

function main(p2chars: string[]) {
  return pos({ hand: [STREAM], characters: [NF.p3000] }, { characters: p2chars });
}

function triggered(p2chars: string[]) {
  const g = pos(
    { life: [STREAM, NF.mohji, NF.mohji] },
    { characters: p2chars.length ? p2chars : [NF.p10000] },
    'p2',
  );
  attack(g, g.zone('p2', 'characters')[0]!.instance, g.leader('p1'));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  act(g, { type: 'trigger', activate: true });
  return g;
}

describe('OP06-019 Blue Dragon Seal Water Stream', () => {
  it('[Main]: K.O.s an opposing Character with 5000 power (the boundary)', () => {
    const g = main([NF.p5000, NF.p4000]);
    playFromHand(g, STREAM);
    choose(g, [at(g, 'p2', 'characters', NF.p5000)]);
    expect(chars(g, 'p2')).toEqual([NF.p4000]);
    expect(trash(g, 'p2')).toEqual([NF.p5000]);
  });

  it('[Main]: a Character with 6000 power is not offered', () => {
    const g = main([NF.p6000, NF.p5000, NF.p3000]);
    playFromHand(g, STREAM);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([NF.p3000, NF.p5000].sort());
  });

  it('[Main]: only the opponent\'s Characters, not my own', () => {
    const g = main([NF.p5000]);
    playFromHand(g, STREAM);
    expect(offered(g)).toEqual([NF.p5000]);
  });

  it('[Main] "up to 1": may K.O. nothing', () => {
    const g = main([NF.p5000]);
    playFromHand(g, STREAM);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([NF.p5000]);
    expect(trash(g)).toEqual([STREAM]);
  });

  it('[Main] "up to 1": only one of several qualifying Characters is K.O.\'d', () => {
    const g = main([NF.p5000, NF.p4000, NF.p3000]);
    playFromHand(g, STREAM);
    choose(g, [at(g, 'p2', 'characters', NF.p4000)]);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(kind(g)).toBe('main');
  });

  it('costs 3 and the Event goes to the trash', () => {
    const g = main([NF.p5000]);
    playFromHand(g, STREAM);
    run(g, { prefer: [at(g, 'p2', 'characters', NF.p5000)] });
    expect(activeDon(g, 'p1')).toBe(7);
    expect(trash(g)).toEqual([STREAM]);
  });

  it('[Main]: with only 6000+ Characters opposite, nothing can be K.O.\'d', () => {
    const g = main([NF.p6000]);
    playFromHand(g, STREAM);
    run(g);
    expect(chars(g, 'p2')).toEqual([NF.p6000]);
  });

  it('[Trigger]: K.O.s 4000 power or less: a 4000 Character yes, a 5000 Character not offered', () => {
    const g = triggered([NF.p10000, NF.p5000, NF.p4000]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([NF.p4000]);
    run(g, { who: 'p1', prefer: [NF.p4000] });
    expect(trash(g, 'p2')).toEqual([NF.p4000]);
    expect(chars(g, 'p2').sort()).toEqual([NF.p10000, NF.p5000].sort());
  });

  it('[Trigger] is a different threshold from [Main]: the 5000 Character that [Main] could K.O. is safe from it', () => {
    const g = triggered([NF.p5000, NF.p10000]);
    run(g, { who: 'p1' });
    expect(trash(g, 'p2')).toEqual([]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });
});
