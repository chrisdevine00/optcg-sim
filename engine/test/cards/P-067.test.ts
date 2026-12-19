/** P-067 Eustass"Captain"Kid. QA-OP17 Q17 (with [Captain John]: see engine/test/qa/qa_op17.test.ts). */
import { describe, expect, it } from 'vitest';
import { whyNot } from '@optcg/engine';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'P-067';
const OTHER_KID = 'OP05-074'; // another [Eustass"Captain"Kid]
const rest = (card: string) => ({ card, rested: true });
const turn2 = (chars: (string | { card: string; rested: boolean })[]) =>
  game(
    { leader: PLAIN_BLUE, characters: chars },
    { leader: PLAIN_PURPLE, characters: [V.c6] },
    { turn: 4, activePlayer: 'p2' },
  );
const targets = (g: ReturnType<typeof turn2>) => {
  const a = g.find('p2', 'characters', V.c6);
  return g.legal().flatMap((x) => (x.type === 'attack' && x.attacker === a ? [x.target] : []));
};

describe('P-067 Eustass"Captain"Kid', () => {
  it('rested: the opponent can attack only [Eustass"Captain"Kid] (the Leader and other Characters are protected)', () => {
    const g = turn2([rest(ID), rest(V.c2)]);
    expect(targets(g)).toEqual([g.find('p1', 'characters', ID)]);
    expect(
      whyNot(g.state, 'p2', {
        type: 'attack',
        attacker: g.find('p2', 'characters', V.c6),
        target: g.leader('p1'),
      })?.text,
    ).toMatch(/Kid/);
  });

  it('active: no lock; the Leader and a rested Character can be attacked', () => {
    const g = turn2([ID, rest(V.c2)]);
    expect(targets(g).sort()).toEqual([g.leader('p1'), g.find('p1', 'characters', V.c2)].sort());
  });

  it('the lock ends when it becomes active again', () => {
    const g = turn2([rest(ID)]);
    expect(targets(g)).toHaveLength(1);
    const h = turn2([ID]);
    expect(targets(h)).toContain(h.leader('p1'));
  });

  it('another rested Character named [Eustass"Captain"Kid] may be attacked too (R15)', () => {
    const g = turn2([rest(ID), rest(OTHER_KID), rest(V.c2)]);
    expect(targets(g).sort()).toEqual(
      [g.find('p1', 'characters', ID), g.find('p1', 'characters', OTHER_KID)].sort(),
    );
  });

  it("the lock binds whoever is the Kid's controller's opponent: p1 attacking p2's rested Kid can attack only it", () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: [V.c2] },
      { leader: PLAIN_PURPLE, characters: [rest(ID), V.c6] },
      { turn: 3, activePlayer: 'p1' },
    );
    const a = g.find('p1', 'characters', V.c2);
    const t = g.legal().flatMap((x) => (x.type === 'attack' && x.attacker === a ? [x.target] : []));
    expect(t).toEqual([g.find('p2', 'characters', ID)]);
  });
});
