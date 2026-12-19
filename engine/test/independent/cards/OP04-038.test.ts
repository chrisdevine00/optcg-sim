/**
 * OP04-038 The Weak Do Not Have the Right to Choose How They Die!!! (Green Event, cost 5).
 * "[Main] / [Counter] Rest up to 1 of your opponent's Leader or Character cards. Then, K.O. up to
 * 1 of your opponent's rested Characters with a cost of 6 or less."
 * "[Trigger] Set up to 5 of your DON!! cards as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canCounterWith,
  choices,
  choose,
  chooseNone,
  decision,
  don,
  isRested,
  kind,
  offeredIds,
  p2AttacksLeader,
  passBlock,
  pickOption,
  playFromHand,
  pos,
  rested,
  S,
  useCounter,
} from './helpers-op04-ind-g2.ts';

const W = 'OP04-038';

describe('OP04-038 The Weak Do Not Have the Right to Choose How They Die!!!', () => {
  it('[Main]: rests an active cost-6 Character, then K.O.s it (Q&A: same Character is allowed)', () => {
    const g = pos({ hand: [W] }, { characters: [S.c6] });
    playFromHand(g, W);
    choose(g, [at(g, 'p2', 'characters', S.c6)]);
    expect(offeredIds(g)).toEqual([S.c6]);
    choose(g, [at(g, 'p2', 'characters', S.c6)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([S.c6]);
    expect(don(g, 'p1')).toEqual({ active: 5, rested: 5 });
  });

  it('the rest step also offers the opponent’s Leader (any cost)', () => {
    const g = pos({ hand: [W] }, { characters: [S.c7] });
    playFromHand(g, W);
    expect(choices(g)).toContain(g.leader('p2'));
    expect(choices(g)).toContain(at(g, 'p2', 'characters', S.c7));
  });

  it('resting the Leader rests it; the K.O. step then has no Leader target', () => {
    const g = pos({ hand: [W] }, { characters: [rested(S.c4)] });
    playFromHand(g, W);
    choose(g, [g.leader('p2')]);
    expect(isRested(g, g.leader('p2'))).toBe(true);
    expect(offeredIds(g)).toEqual([S.c4]);
  });

  it('K.O. offers only rested Characters with cost 6 or less: cost 7 rested and active cost 3 are not offered', () => {
    const g = pos({ hand: [W] }, { characters: [rested(S.c6), rested(S.c7), S.c3] });
    playFromHand(g, W);
    chooseNone(g); // rest nothing
    expect(offeredIds(g)).toEqual([S.c6]);
  });

  it('"up to 1": both steps optional; resting nothing still lets an already rested Character be K.O.’d', () => {
    const g = pos({ hand: [W] }, { characters: [rested(S.c5)] });
    playFromHand(g, W);
    chooseNone(g);
    choose(g, [at(g, 'p2', 'characters', S.c5)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('K.O.s only one of two rested Characters', () => {
    const g = pos({ hand: [W] }, { characters: [rested(S.c5), rested(S.c4)] });
    playFromHand(g, W);
    chooseNone(g);
    choose(g, [at(g, 'p2', 'characters', S.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([S.c5]);
  });

  it('cost 5: not playable with only 4 active DON!!', () => {
    const g = pos({ hand: [W], costArea: { active: 4, rested: 6 } }, {});
    const w = at(g, 'p1', 'hand', W);
    expect(g.legal().some((a) => a.type === 'playCard' && a.card === w)).toBe(false);
  });

  it('[Counter]: rests the opposing Leader and K.O.s a rested Character with cost 6 or less', () => {
    const g = pos({ hand: [W] }, { characters: [S.c3, rested(S.c6)] }, 'p2');
    p2AttacksLeader(g, S.c3);
    passBlock(g);
    expect(canCounterWith(g, at(g, 'p1', 'hand', W))).toBe(true);
    useCounter(g, at(g, 'p1', 'hand', W), g.leader('p1'));
    choose(g, [g.leader('p2')]);
    choose(g, [at(g, 'p2', 'characters', S.c6)]);
    expect(isRested(g, g.leader('p2'))).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([S.c3]);
  });

  it('[Trigger]: sets up to 5 DON!! active', () => {
    const g = pos(
      { life: [W, S.c1, S.c1], costArea: { active: 2, rested: 8 } },
      { characters: [S.c6] },
      'p2',
    );
    p2AttacksLeader(g, S.c6);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    pickOption(g, '5');
    expect(don(g, 'p1')).toEqual({ active: 7, rested: 3 });
    expect(decision(g)?.kind).toBe('main');
  });
});
