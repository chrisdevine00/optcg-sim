/** P-057 Fleeting Lullaby. QA-PROMO Q27. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  expectDecision,
  game,
  none,
  passBlock,
  endCounter,
  pick,
  play,
  PLAIN_BLUE,
  V,
} from './helpers.ts';
import { canPick, plant } from './helpers-st37.ts';

const ID = 'P-057';
const UTA = 'OP06-001';
const rested = (card: string) => ({ card, rested: true });
const board = (leader: string = UTA) =>
  game(
    { leader, hand: [ID], costArea: { active: 10, rested: 0 } },
    {
      leader: PLAIN_BLUE,
      characters: [rested(V.c3), rested(V.c4), rested(V.c2), rested(V.c5), V.c1],
    },
  );
const isRested = (g: ReturnType<typeof board>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('P-057 Fleeting Lullaby', () => {
  it('[Main] with an [Uta] Leader: up to 2 rested opposing Characters with cost 4 or less stay rested through their next Refresh Phase', () => {
    const g = board();
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false); // not rested
    pick(g, [g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(true);
    expect(isRested(g, V.c4)).toBe(true);
    expect(isRested(g, V.c2)).toBe(false); // not chosen
    expect(isRested(g, V.c5)).toBe(false);
  });

  it('QA-PROMO Q27: a chosen Character that is set active again that turn is not rested by it', () => {
    const g = board();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    plant(g, 'p1', { setActive: { from: 'characters', owner: 'opponent' } });
    expect(isRested(g, V.c3)).toBe(false);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('"up to 2": may choose one, or nobody', () => {
    const g = board();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(true);
    expect(isRested(g, V.c4)).toBe(false);
    const h = board();
    play(h, ID);
    none(h);
    h.act({ type: 'endTurn' });
    expect(isRested(h, V.c3)).toBe(false);
  });

  it('only the next Refresh Phase', () => {
    const g = board();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('must not fire without an [Uta] Leader', () => {
    const g = board(PLAIN_BLUE);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('[Trigger] activates the [Main] effect (with an [Uta] Leader)', () => {
    const g = game(
      { leader: UTA, life: [ID, BLUE, BLUE] },
      { leader: PLAIN_BLUE, characters: [rested(V.c3), rested(V.c6)] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    pick(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'endTurn' }); // p2 ends; p1's turn
    g.act({ type: 'endTurn' }); // p1 ends; p2's Refresh Phase skips the chosen Character
    expect(isRested(g, V.c3)).toBe(true);
    expect(isRested(g, V.c6)).toBe(false);
  });

  it('[Trigger] with another Leader does nothing (the [Main] checks the Leader)', () => {
    const g = game(
      { leader: PLAIN_BLUE, life: [ID, BLUE, BLUE] },
      { leader: PLAIN_BLUE, characters: [rested(V.c3)] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'main', 'p2');
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c3)).toBe(false);
  });
});
