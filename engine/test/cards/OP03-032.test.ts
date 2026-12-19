/** OP03-032 Buggy. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { endCounter, game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'OP03-032';
/** [Solitaire]: <Slash>, 5000 power, vanilla. */
const SLASH_5 = 'OP02-077';
/** OP03-021 Kuro Leader: <Slash>, 5000 power, nothing that matters here. */
const SLASH_LEADER = 'OP03-021';

/** The opponent's turn: their `attacker` attacks p1's rested Buggy (5000). */
const battle = (attacker: 'leader' | string, leader = PLAIN_BLUE) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, rested: true }] },
    { leader, characters: attacker === 'leader' ? [] : [attacker] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: attacker === 'leader' ? g.leader('p2') : g.find('p2', 'characters', attacker),
    target: g.find('p1', 'characters', ID),
  });
  g.act({ type: 'block', blocker: null });
  endCounter(g);
  return g;
};
const koed = (g: ReturnType<typeof battle>) => g.zone('p1', 'characters').length === 0;

describe('OP03-032 Buggy: cannot be K.O.\'d in battle by "Slash" attribute cards', () => {
  it('a <Slash> Character that wins the battle does not K.O. it', () => {
    const g = battle(SLASH_5); // Solitaire, <Slash>, 5000: ties Buggy and would K.O. it
    expect(koed(g)).toBe(false);
    expect(g.eventsOfType('KOPrevented').length).toBeGreaterThan(0);
  });

  it('a <Slash> Leader does not K.O. it either', () => {
    expect(koed(battle('leader', SLASH_LEADER))).toBe(false);
  });

  it('a <Ranged> Character (6000) K.O.s it', () => {
    expect(koed(battle(V.c4))).toBe(true);
  });

  it('a Leader without <Slash> (5000) K.O.s it', () => {
    expect(koed(battle('leader', PLAIN_BLUE))).toBe(true);
  });

  it('an effect K.O. is not stopped, whatever the attribute', () => {
    const g = game({ leader: PLAIN_PURPLE, characters: [ID] }, { leader: SLASH_LEADER });
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', ID), by: 'p2' }).state;
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
