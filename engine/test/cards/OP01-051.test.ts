/** OP01-051 Eustass"Captain"Kid. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play } from './helpers.ts';
import { activate, canPick, mk, offeredAb, restedCard, V } from './helpers-op01g3.ts';

const ID = 'OP01-051';
const KID = { card: ID, don: 1, rested: true };

/** p2 (turn 4) to attack p1's side. */
const theirTurn = (p1: NonNullable<Parameters<typeof mk>[0]>) =>
  mk(p1, { characters: [V.c3] }, { turn: 4, activePlayer: 'p2' });
const hit = (g: ReturnType<typeof mk>, target: string) =>
  g.isLegal({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c3),
    target,
    player: 'p2',
  });

describe('OP01-051 Eustass"Captain"Kid', () => {
  it('[DON!! x1][Opponent\'s Turn] rested: the opponent can attack only the Character [Eustass"Captain"Kid]', () => {
    const g = theirTurn({ characters: [KID, V.c2] });
    expect(hit(g, g.find('p1', 'characters', ID))).toBe(true);
    expect(hit(g, g.find('p1', 'characters', V.c2))).toBe(false);
    expect(hit(g, g.leader('p1'))).toBe(false);
  });

  it('QA-OP01 Q35: with 2 of them on the field (both rested) the opponent may attack either', () => {
    const g = theirTurn({ characters: [KID, KID, restedCard(V.c2)] });
    expect(hit(g, g.find('p1', 'characters', ID, 0))).toBe(true);
    expect(hit(g, g.find('p1', 'characters', ID, 1))).toBe(true);
    expect(hit(g, g.find('p1', 'characters', V.c2))).toBe(false);
  });

  it('not rested, or without a DON!! card given: no restriction', () => {
    const a = theirTurn({ characters: [{ card: ID, don: 1 }, V.c2] });
    expect(hit(a, a.leader('p1'))).toBe(true);
    const b = theirTurn({ characters: [{ card: ID, don: 0, rested: true }, restedCard(V.c2)] });
    expect(hit(b, b.leader('p1'))).toBe(true);
    expect(hit(b, b.find('p1', 'characters', V.c2))).toBe(true);
  });

  it('[Activate: Main][Once Per Turn] rest this Character: plays a Character with a cost of 3 or less from hand', () => {
    const g = mk({ characters: [ID], hand: [V.c3, V.c4] });
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'activate');
    expect(g.card(me).rested).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(false);
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, V.c3]);
    expect(offeredAb(g, me, 'activate')).toBe(false); // rested, and once per turn
  });

  it('QA-OP01 Q34: can be activated the turn it is played', () => {
    const g = mk({ hand: [ID], costArea: { active: 10, rested: 0 } });
    play(g, ID);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(true);
  });

  it('QA-OP01 Q36: usable with no Character of cost 3 or less in hand: the cost is paid, nothing is played', () => {
    const g = mk({ characters: [ID], hand: [V.c4] });
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'activate');
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.card(me).rested).toBe(true);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });
});
