/**
 * OP04-103 Kouzuki Hiyori (Yellow Character, cost 2, 0 power, Counter +2000, {Land of Wano}/
 * {Kouzuki Clan}, <Wisdom>).
 * "[On Play] Up to 1 of your [Land of Wano] type Leader or Character cards gains +1000 power during
 * this turn."  "[Trigger] Play this card."
 * No official Q&A names this card. Scenery: Yamato ST09-001 (Leader, {Land of Wano}, 5000),
 * Momonosuke ST09-006 (4000) and Luffy ST09-011 (5000) ({Land of Wano}), Marco OP01-023 (5000, not Wano).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  choices,
  choose,
  chooseNone,
  endTurnFor,
  fireTrigger,
  hand,
  kind,
  LD,
  mine,
  skipTrigger,
  triggerHit,
  V,
} from './helpers-op04-ind-g5.ts';

const HIYORI = 'OP04-103';

function setup(p1chars: string[], leader: string = LD.wano) {
  const g = mine({ hand: [HIYORI], characters: p1chars }, {}, leader);
  play(g, g.find('p1', 'hand', HIYORI));
  return g;
}

describe('OP04-103 Kouzuki Hiyori: [On Play] +1000 to a {Land of Wano} Leader or Character; [Trigger] play this card', () => {
  it('offers a {Land of Wano} Leader and Characters, including Hiyori herself, not other types', () => {
    const g = setup([V.wano2, V.c3]);
    expect(kind(g)).toBe('choose');
    const want = [
      g.leader('p1'),
      g.find('p1', 'characters', V.wano2),
      g.find('p1', 'characters', HIYORI),
    ];
    expect(choices(g).sort()).toEqual(want.sort());
  });

  it('+1000 to the {Land of Wano} Leader during this turn', () => {
    const g = setup([V.wano2]);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', V.wano2))).toBe(4000);
  });

  it('+1000 to a {Land of Wano} Character', () => {
    const g = setup([V.wano3, V.wano2]);
    choose(g, [g.find('p1', 'characters', V.wano3)]);
    expect(g.power(g.find('p1', 'characters', V.wano3))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', V.wano2))).toBe(4000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Hiyori can target herself (0 → 1000)', () => {
    const g = setup([V.c3]);
    choose(g, [g.find('p1', 'characters', HIYORI)]);
    expect(g.power(g.find('p1', 'characters', HIYORI))).toBe(1000);
  });

  it('a non-Wano Leader and Characters are not targets; with none eligible Hiyori is still the target', () => {
    const g = setup([V.c3], LD.luffy);
    expect(choices(g)).toEqual([g.find('p1', 'characters', HIYORI)]);
    expect(choices(g)).not.toContain(g.leader('p1')); // ST01-001 Luffy is not {Land of Wano}
  });

  it('"up to 1": may choose nobody, no power changes', () => {
    const g = setup([V.wano3]);
    chooseNone(g);
    expect(g.power(g.find('p1', 'characters', V.wano3))).toBe(5000);
    expect(kind(g)).toBe('main');
  });

  it('the opponent’s cards are never targets', () => {
    const g = mine({ hand: [HIYORI] }, { characters: [V.wano3] }, LD.wano, LD.wano);
    play(g, g.find('p1', 'hand', HIYORI));
    const opp = [g.leader('p2'), g.find('p2', 'characters', V.wano3)];
    for (const o of opp) expect(choices(g)).not.toContain(o);
  });

  it('"during this turn": the bonus is gone on my next turn', () => {
    const g = setup([V.wano3]);
    const t = g.find('p1', 'characters', V.wano3);
    choose(g, [t]);
    expect(g.power(t)).toBe(6000);
    endTurnFor(g);
    endTurnFor(g);
    expect(g.decider).toBe('p1');
    expect(g.power(t)).toBe(5000);
  });

  it('[Trigger] play this card: Hiyori enters and her [On Play] then offers the same targets', () => {
    const g = triggerHit({ life: [HIYORI, V.gordon], characters: [V.wano3] }, {}, LD.wano);
    fireTrigger(g);
    expect(chars(g).sort()).toEqual([HIYORI, V.wano3].sort());
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'characters', V.wano3)]);
    expect(g.power(g.find('p1', 'characters', V.wano3))).toBe(6000);
  });

  it('[Trigger] declined: Hiyori goes to hand', () => {
    const g = triggerHit({ life: [HIYORI, V.gordon] });
    skipTrigger(g);
    expect(hand(g)).toEqual([HIYORI]);
    expect(chars(g)).toEqual([]);
  });
});
