/** OP04-047 Ice Oni. */
import { describe, expect, it } from 'vitest';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, trash, V } from './helpers.ts';

const ID = 'OP04-047'; // cost 8, power 0
type G = ReturnType<typeof game>;
const bottom = (g: G) => g.zone('p2', 'deck').at(-1)?.card;
const onField = (g: G) => g.zone('p2', 'characters').map((c) => c.card);
const mk = (theirs: string, don = 0, blocker?: string) =>
  game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, don }] },
    {
      leader: PLAIN_BLUE,
      characters: [{ card: theirs, rested: true }, ...(blocker ? [blocker] : [])],
    },
  );
const battle = (g: G, target: string) => {
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', ID),
    target: g.find('p2', 'characters', target),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};

describe('OP04-047 Ice Oni', () => {
  it("attacks a cost-5 Character and loses: at the end of the battle it goes to the bottom of its owner's deck", () => {
    const g = mk(V.c5);
    battle(g, V.c5);
    expect(onField(g)).toEqual([]);
    expect(bottom(g)).toBe(V.c5);
    expect(trash(g, 'p2')).toEqual([]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('a cost-6 Character stays', () => {
    const g = mk(V.c6);
    battle(g, V.c6);
    expect(onField(g)).toEqual([V.c6]);
  });

  it("QA-OP04 Q34: a Character K.O.'d in the battle stays in the trash", () => {
    const g = mk(V.c5, 8); // 0 + 8000 beats 7000
    battle(g, V.c5);
    expect(trash(g, 'p2')).toEqual([V.c5]);
    expect(bottom(g)).not.toBe(V.c5);
  });

  it('a blocker battled instead is the one placed (audit R14)', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID] },
      { leader: PLAIN_BLUE, characters: ['OP05-052'] }, // Maynard, [Blocker] only, cost 2
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    g.act({ type: 'block', blocker: g.find('p2', 'characters', 'OP05-052') });
    g.act({ type: 'endCounter' });
    expect(onField(g)).toEqual([]);
    expect(bottom(g)).toBe('OP05-052');
  });

  it("[Your Turn]: attacked on the opponent's turn, nothing happens", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: ID, rested: true }] },
      { leader: PLAIN_BLUE, characters: [V.c5] },
    );
    g.act({ type: 'endTurn' });
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c5),
      target: g.find('p1', 'characters', ID),
    });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expect(onField(g)).toEqual([V.c5]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
