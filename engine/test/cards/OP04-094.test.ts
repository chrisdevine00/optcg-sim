/** OP04-094 Trueno Bastardo. QA-OP04 Q54: the Event itself is in the trash and counts. */
import { describe, expect, it } from 'vitest';
import {
  endCounter,
  game,
  none,
  passBlock,
  pick,
  play,
  PLAIN_PURPLE,
  times,
  V,
} from './helpers.ts';
import { canPick, mk, OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-094';
const start = (trashN: number) =>
  mk(
    { leader: OTHER_LEADER, hand: [ID], trash: times(trashN, V.c1) },
    { characters: [V.c4, V.c5, V.c6, V.c7] },
    4,
  );
const ids = (g: ReturnType<typeof start>, c: string) => g.find('p2', 'characters', c);

describe('OP04-094 Trueno Bastardo', () => {
  it('[Main] with fewer than 15 cards in the trash: K.O. a Character with cost 4 or less', () => {
    const g = start(5);
    play(g, ID);
    expect(canPick(g, ids(g, V.c4))).toBe(true);
    expect(canPick(g, ids(g, V.c5))).toBe(false);
    pick(g, [ids(g, V.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c5, V.c6, V.c7]);
  });

  it('QA-OP04 Q54: with 14 in the trash plus this Event (15) cost 6 or less may be chosen', () => {
    const g = start(14);
    play(g, ID);
    expect(canPick(g, ids(g, V.c6))).toBe(true);
    expect(canPick(g, ids(g, V.c7))).toBe(false);
    pick(g, [ids(g, V.c6)]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('boundary: 13 plus this Event is 14, cost 6 is not available', () => {
    const g = start(13);
    play(g, ID);
    expect(canPick(g, ids(g, V.c6))).toBe(false);
    expect(canPick(g, ids(g, V.c4))).toBe(true);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  const triggered = () => {
    const g = game(
      { leader: OTHER_LEADER, life: [ID, V.c1, V.c1] },
      { leader: PLAIN_PURPLE, characters: [V.c7, V.c4, V.c5, V.c6] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    return g;
  };

  it('[Trigger] rest your Leader: K.O. a Character with cost 5 or less', () => {
    const g = triggered();
    expect(canPick(g, ids(g, V.c5))).toBe(true);
    expect(canPick(g, ids(g, V.c6))).toBe(false);
    pick(g, [ids(g, V.c5)]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7, V.c4, V.c6]);
  });

  it('[Trigger] the Leader is rested as the cost, before the K.O. is chosen', () => {
    const g = triggered();
    expect(g.card(g.leader('p1')).rested).toBe(true);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it('[Trigger] cannot be paid with a rested Leader', () => {
    const g = game(
      { leader: { card: OTHER_LEADER, rested: true }, life: [ID, V.c1, V.c1] },
      { leader: PLAIN_PURPLE, characters: [V.c7, V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
