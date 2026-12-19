/** OP02-100 Jango. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { endCounter, game, passBlock, PLAIN_BLUE, V } from './helpers.ts';
import { RED, rested } from './helpers-op02g5.ts';

const ID = 'OP02-100';
const FULLBODY = 'OP02-111';

/** p2's V.c7 (9000) attacks p1's rested Jango. */
const battle = (p1: string[], p2: string[] = []) => {
  const g = game(
    { leader: RED, characters: [rested(ID), ...p1.map((card) => ({ card }))] },
    { leader: PLAIN_BLUE, characters: [V.c7, ...p2] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c7),
    target: g.find('p1', 'characters', ID),
  });
  passBlock(g);
  endCounter(g);
  return g;
};
const alive = (g: ReturnType<typeof battle>) => g.zone('p1', 'characters').some((c) => c.card === ID);

describe('OP02-100 Jango', () => {
  it('with [Fullbody] it is not K.O.d in battle', () => {
    expect(alive(battle([FULLBODY]))).toBe(true);
  });

  it('without [Fullbody] it is K.O.d in battle', () => {
    expect(alive(battle([V.c3]))).toBe(false);
  });

  it('a [Fullbody] on the opponent side does not count', () => {
    expect(alive(battle([], [FULLBODY]))).toBe(false);
  });

  it('the protection is from battle only: an effect still K.O.s it', () => {
    const g = game(
      { leader: RED, characters: [ID, FULLBODY] },
      { leader: PLAIN_BLUE },
    );
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', ID), by: 'p2' }).state;
    expect(alive(g as never)).toBe(false);
  });

  it('is read live: once [Fullbody] has left, it can be K.O.d in battle', () => {
    const g = game(
      { leader: RED, characters: [rested(ID), FULLBODY] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = applyOp(g.state, {
      op: 'bounce',
      card: g.find('p1', 'characters', FULLBODY),
      by: 'p2',
    }).state;
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', ID),
    });
    passBlock(g);
    endCounter(g);
    expect(alive(g as never)).toBe(false);
  });
});
