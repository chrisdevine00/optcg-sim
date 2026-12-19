/** P-058 Where the Wind Blows. QA-PROMO Q28. */
import { describe, expect, it } from 'vitest';
import {
  BLUE,
  endCounter,
  expectDecision,
  game,
  passBlock,
  play,
  PLAIN_BLUE,
  V,
} from './helpers.ts';
import { plant } from './helpers-st37.ts';

const ID = 'P-058';
const UTA = 'OP06-001';
const FILM = 'OP02-028'; // {FILM} Usopp
const FILM2 = 'OP02-033'; // {FILM} Jinbe, cost 2
const rested = (card: string) => ({ card, rested: true });
const board = (leader: string = UTA, hand: string[] = [ID]) =>
  game(
    {
      leader,
      hand,
      characters: [rested(FILM), rested(V.c2)],
      costArea: { active: 10, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );
const isRested = (g: ReturnType<typeof board>, c: string) =>
  g.card(g.find('p1', 'characters', c)).rested;

describe('P-058 Where the Wind Blows', () => {
  it('[Main] with an [Uta] Leader: sets all your {FILM} Characters active at the end of this turn, not before', () => {
    const g = board();
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(isRested(g, FILM)).toBe(true); // still rested during the turn
    g.act({ type: 'endTurn' });
    expect(isRested(g, FILM)).toBe(false);
    expect(isRested(g, V.c2)).toBe(true); // not {FILM}
  });

  it('QA-PROMO Q28: a {FILM} Character played and rested later this turn is set active too', () => {
    const g = board(UTA, [ID, FILM2]);
    play(g, ID);
    play(g, FILM2);
    plant(g, 'p1', { rest: { from: 'characters', owner: 'you' } });
    expect(isRested(g, FILM2)).toBe(true);
    g.act({ type: 'endTurn' });
    expect(isRested(g, FILM2)).toBe(false);
    expect(isRested(g, FILM)).toBe(false);
    expect(isRested(g, V.c2)).toBe(true);
  });

  it('with no {FILM} Character the end-of-turn step does nothing', () => {
    const g = game(
      { leader: UTA, hand: [ID], characters: [rested(V.c2)], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, ID);
    g.act({ type: 'endTurn' });
    expect(isRested(g, V.c2)).toBe(true);
  });

  it('must not fire without an [Uta] Leader', () => {
    const g = board(PLAIN_BLUE);
    play(g, ID);
    g.act({ type: 'endTurn' });
    expect(isRested(g, FILM)).toBe(true);
  });

  it('[Trigger] sets all your {FILM} Characters active at once, with any Leader', () => {
    const g = game(
      {
        leader: PLAIN_BLUE,
        life: [ID, BLUE, BLUE],
        characters: [rested(FILM), rested(V.c2)],
      },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(isRested(g, FILM)).toBe(false);
    expect(isRested(g, V.c2)).toBe(true);
  });
});
