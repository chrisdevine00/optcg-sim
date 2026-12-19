/**
 * OP04-024 Sugar (Green Character, cost 2, 0 power, Counter +1000, <Special>, {Donquixote Pirates}).
 * "[Opponent's Turn] [Once Per Turn] When your opponent plays a Character, if your Leader has the
 * [Donquixote Pirates] type, rest up to 1 of your opponent's Characters. Then, rest this Character.
 * [On Play] Rest up to 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  choose,
  chooseNone,
  DPL,
  isRested,
  kind,
  offeredIds,
  playFromHand,
  pos,
  S,
} from './helpers-op04-ind-g2.ts';
import { decision } from '../helpers.ts';

const SG = 'OP04-024';
const STAGE = 'OP05-021';

/** p2's turn: p2 plays `card` from hand; p1 has Sugar. */
function oppPlays(p1Leader: string, p2: object, card: string) {
  const g = pos({ leader: p1Leader, characters: [SG] }, { hand: [card], ...p2 }, 'p2');
  playFromHand(g, card);
  return g;
}

describe('OP04-024 Sugar', () => {
  it('[On Play] rests up to 1 opposing Character with cost 4 or less (cost 5 not offered)', () => {
    const g = pos({ hand: [SG] }, { characters: [S.c4, S.c5] });
    playFromHand(g, SG);
    expect(kind(g)).toBe('choose');
    expect(offeredIds(g)).toEqual([S.c4]);
    choose(g, [at(g, 'p2', 'characters', S.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(true);
    expect(isRested(g, at(g, 'p2', 'characters', S.c5))).toBe(false);
  });

  it('[On Play] works even when the Leader is not {Donquixote Pirates} (official Q&A)', () => {
    const g = pos({ leader: DPL.notDp, hand: [SG] }, { characters: [S.c4] });
    playFromHand(g, SG);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', S.c4)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(true);
  });

  it('[On Play] "up to 1": may rest nothing', () => {
    const g = pos({ hand: [SG] }, { characters: [S.c4] });
    playFromHand(g, SG);
    chooseNone(g);
    expect(isRested(g, at(g, 'p2', 'characters', S.c4))).toBe(false);
  });

  it('[Opponent’s Turn]: with a {Donquixote Pirates} Leader, rests an opposing Character (any cost), then rests itself', () => {
    const g = oppPlays(DPL.dp, { characters: [S.c7] }, S.c3);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offeredIds(g)).toEqual([S.c3, S.c7].sort());
    choose(g, [at(g, 'p2', 'characters', S.c7)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c7))).toBe(true);
    expect(isRested(g, at(g, 'p1', 'characters', SG))).toBe(true);
  });

  it('[Opponent’s Turn]: may rest the Character that was just played', () => {
    const g = oppPlays(DPL.dp, {}, S.c3);
    choose(g, [at(g, 'p2', 'characters', S.c3)]);
    expect(isRested(g, at(g, 'p2', 'characters', S.c3))).toBe(true);
    expect(isRested(g, at(g, 'p1', 'characters', SG))).toBe(true);
  });

  it('[Opponent’s Turn]: without a {Donquixote Pirates} Leader nothing happens and Sugar stays active', () => {
    const g = oppPlays(DPL.notDp, { characters: [S.c7] }, S.c3);
    expect(decision(g)?.kind).toBe('main');
    expect(g.decider).toBe('p2');
    expect(isRested(g, at(g, 'p1', 'characters', SG))).toBe(false);
    expect(isRested(g, at(g, 'p2', 'characters', S.c7))).toBe(false);
  });

  it('[Once Per Turn]: a second Character played in the same turn does not trigger it again (Q&A: cannot skip the first)', () => {
    const g = pos({ leader: DPL.dp, characters: [SG] }, { hand: [S.c1, S.c2] }, 'p2');
    playFromHand(g, S.c1);
    expect(kind(g)).toBe('choose');
    chooseNone(g); // the first play uses the effect up even if nothing was chosen
    playFromHand(g, S.c2);
    expect(decision(g)?.kind).toBe('main');
    expect(g.decider).toBe('p2');
  });

  it('does not trigger when playing a Stage (only Characters)', () => {
    const g = oppPlays(DPL.dp, {}, STAGE);
    expect(decision(g)?.kind).toBe('main');
    expect(g.decider).toBe('p2');
    expect(isRested(g, at(g, 'p1', 'characters', SG))).toBe(false);
  });

  it('does not trigger on p1’s own turn when p1 plays another Character', () => {
    const g = pos({ leader: DPL.dp, characters: [SG], hand: [S.c1] }, {});
    playFromHand(g, S.c1);
    expect(decision(g)?.kind).toBe('main');
    expect(isRested(g, at(g, 'p1', 'characters', SG))).toBe(false);
  });

  it('Q&A (OP03-013 Marco shape): if the opponent\u2019s [On Play] K.O.s Sugar (EB01-049 T-Bone, cost 2 or less), Sugar\u2019s [Opponent\u2019s Turn] cannot be used', () => {
    const g = pos(
      { leader: DPL.dp, characters: [SG] },
      { hand: ['EB01-049'], characters: [S.c1] },
      'p2',
    );
    playFromHand(g, 'EB01-049');
    // T-Bone's [On Play] (turn player) resolves first: K.O. up to 1 Character with cost 2 or less -> Sugar.
    expect(g.decider).toBe('p2');
    choose(g, [at(g, 'p1', 'characters', SG)]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    // Sugar is gone: p1 is not asked to rest anything.
    expect(decision(g)?.kind).toBe('main');
    expect(g.decider).toBe('p2');
    expect(isRested(g, at(g, 'p2', 'characters', S.c1))).toBe(false);
  });
});
