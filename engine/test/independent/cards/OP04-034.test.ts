/**
 * OP04-034 Lao.G (Green Character, cost 4, 5000, Counter +1000, <Strike>, {Donquixote Pirates}).
 * "[End of Your Turn] If you have 3 or more active DON!! cards, K.O. up to 1 of your opponent's
 * rested Characters with a cost of 3 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  choose,
  chooseNone,
  decision,
  kind,
  offeredIds,
  orderFirst,
  pickOption,
  pos,
  rested,
  S,
  settleEndPhase,
} from './helpers-op04-ind-g2.ts';

const L = 'OP04-034';

/** p1 ends the turn with Lao.G, `active` active DON!! (the rest rested) and these p2 Characters. */
function eot(
  active: number,
  p2chars: (string | { card: string; rested?: boolean })[],
  extra: object = {},
) {
  const g = pos(
    { characters: [L], costArea: { active, rested: 10 - active }, ...extra },
    { characters: p2chars },
  );
  act(g, { type: 'endTurn' });
  return g;
}

describe('OP04-034 Lao.G', () => {
  it('with 3 active DON!! (boundary): K.O.s a rested opposing Character with cost 3 or less', () => {
    const g = eot(3, [rested(S.c3)]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p2', 'characters', S.c3)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([S.c3]);
  });

  it('with 2 active DON!!: nothing is K.O.’d and nothing is asked', () => {
    const g = eot(2, [rested(S.c3)]);
    expect(decision(g)?.kind).toBe('main');
    expect(g.decider).toBe('p2');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('only ACTIVE DON!! count: 2 active + 8 rested is not enough', () => {
    const g = eot(2, [rested(S.c1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('DON!! given to a Character do not count as active', () => {
    const g = pos(
      { characters: [L, { card: S.c3, don: 3 }], costArea: { active: 2, rested: 5 } },
      { characters: [rested(S.c1)] },
    );
    act(g, { type: 'endTurn' });
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('offers only rested Characters with cost 3 or less (cost 4 and active ones are not offered)', () => {
    const g = eot(5, [rested(S.c1), rested(S.c3), rested(S.c4), S.c2]);
    expect(offeredIds(g)).toEqual([S.c1, S.c3].sort());
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = eot(5, [rested(S.c3)]);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('K.O.s only one of two eligible Characters', () => {
    const g = eot(5, [rested(S.c3), rested(S.c2)]);
    choose(g, [at(g, 'p2', 'characters', S.c2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([S.c3]);
  });

  it('only active opposing Characters: nothing to K.O.', () => {
    const g = eot(5, [S.c1]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('Q&A: DON!! set active by another [End of Your Turn] (OP04-029 Dellinger) count if it resolves first', () => {
    const g = pos(
      { characters: [L, 'OP04-029'], costArea: { active: 2, rested: 8 } },
      { characters: [rested(S.c3)] },
    );
    act(g, { type: 'endTurn' });
    expect(decision(g)?.kind).toBe('order');
    orderFirst(g, 'Dellinger');
    pickOption(g, '1');
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', S.c3)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    void settleEndPhase;
  });

  it('Q&A order: Lao.G resolved first sees only 2 active DON!! and K.O.s nothing', () => {
    const g = pos(
      { characters: [L, 'OP04-029'], costArea: { active: 2, rested: 8 } },
      { characters: [rested(S.c3)] },
    );
    act(g, { type: 'endTurn' });
    orderFirst(g, 'Lao.G');
    settleEndPhase(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
